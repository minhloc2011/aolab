/* Surfaces of revolution, cable sweeps and viewing coordinates shared by the probes.
   All profiles and cable paths are specified in millimetres from the sensing tip. */
(() => {
  const TAU=2*Math.PI;
  const norm=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n);};
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  function createMesh(){
    const vertices=[],triangles=[];
    function vertex(pos,normal,mat,part,u=0,v=0){
      vertices.push({pos,normal,mat,part,u,v});return vertices.length-1;
    }
    function strip(first,second){
      for(let i=0;i<first.length-1;i++)
        triangles.push(first[i],second[i],second[i+1],first[i],second[i+1],first[i+1]);
    }
    function surface(profile,mat,part,{n=64,start=0,end=TAU,center=[0,0,0],rib=0,uv=null}={}){
      for(let k=1;k<profile.length;k++){
        const [ya,ra]=profile[k-1],[yb,rb]=profile[k];
        const rows=[[],[]],slope=norm([yb-ya,ra-rb,0]);
        for(let i=0;i<=n;i++){
          const a=start+(end-start)*i/n,co=Math.cos(a),si=Math.sin(a);
          const normal=[co*slope[0],slope[1],si*slope[0]];
          for(const [j,[y,r]] of [[ya,ra],[yb,rb]].entries()){
            const rr=r+rib*(.5+.5*Math.cos(24*a));
            rows[j].push(vertex([center[0]+rr*co,center[1]+y,center[2]+rr*si],normal,mat,part,...(uv?uv(a,y):[])));
          }
        }
        strip(...rows);
      }
    }
    function thread(y0,y1,base,pitch,part,{taper=0,crestRise=.28}={}){
      surface([[y0,base],[y1,base+taper]],1,part);
      const steps=Math.floor((y1-y0-pitch)/pitch*48),rows=[[],[],[],[]];
      for(let i=0;i<=steps;i++){
        const a=TAU*i/48,y=y0+pitch*i/48,co=Math.cos(a),si=Math.sin(a);
        const root=base+.02+taper*i/steps,crest=root+1.12+crestRise*i/steps;
        [[0,root,-.72],[.42,crest,-.34],[.54,crest,.48],[.94,root,.8]].forEach(([f,r,ny],k)=>{
          rows[k].push(vertex([co*r,y+f*pitch,si*r],norm([co,ny,si]),2,part));
        });
      }
      for(let k=1;k<rows.length;k++)strip(rows[k-1],rows[k]);
    }

    function sweep(points,radius,mat,part,segments=20){
      let prev;
      points.forEach((p,i)=>{
        const before=points[Math.max(0,i-1)],after=points[Math.min(i+1,points.length-1)];
        const tangent=norm(after.map((v,k)=>v-before[k]));
        const right=norm(cross(tangent,Math.abs(tangent[2])>.9999?[0,1,0]:[0,0,1])),up=cross(right,tangent),row=[];
        for(let j=0;j<=segments;j++){
          const angle=TAU*j/segments;
          const n=right.map((v,k)=>v*Math.cos(angle)+up[k]*Math.sin(angle));
          row.push(vertex(p.map((v,k)=>v+radius*n[k]),n,mat,part));
        }
        if(prev)strip(prev,row);
        prev=row;
      });
    }
    return {vertices,triangles,vertex,strip,surface,thread,sweep};
  }
  function pose(parts,studioOrigin,studioScale,installedScale,sinkDepth,studioAxis=[.57,.31,-.76]){
    const axis=norm(studioAxis), side=norm(cross(axis,[.55,.25,.8])), front=cross(side,axis);
    const world=(p,studio)=>{
      if(!studio)return [p[0]*installedScale,p[1]*installedScale-sinkDepth,p[2]*installedScale];
      const [x,y,z]=p.map((v,i)=>(v-studioOrigin[i])*studioScale);
      return axis.map((v,i)=>side[i]*x+v*y+front[i]*z);
    };
    const partTarget=(id)=>{
      const part=parts.find(p=>p.id===id);
      return part&&{...part,point:world(part.center,true)};
    };
    const normal=(n,studio)=>studio?axis.map((v,i)=>side[i]*n[0]+v*n[1]+front[i]*n[2]):n;
    return {world,normal,partTarget,installedScale,sinkDepth};
  }
  window.AoLabModels=window.AoLabModels||{};
  window.ProbeGeometry={createMesh,pose,norm,cross};
})();
