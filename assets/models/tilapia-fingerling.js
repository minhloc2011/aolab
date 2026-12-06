// Millimetres, with the snout on +X. The same surfaces are posed in the viewer and in the bag.
(() => {
  const tau=2*Math.PI, {sin,cos}=Math;
  const parts=[
    ['head','Đầu và miệng',[36,0,2],3.1],['eye','Mắt',[29,4,5],3.7],
    ['gill','Nắp mang',[19,-1,6],3.6],['body','Thân và vảy',[1,0,6],2.1],
    ['dorsal','Vây lưng',[-2,15,0],2.5],['paired','Vây ngực và vây bụng',[9,-5,9],3.0],
    ['anal','Vây hậu môn',[-14,-11,0],3.1],['tail','Cuống và vây đuôi',[-32,1,0],2.7]
  ].map(([id,label,center,zoom])=>({id,label,center,zoom}));
  const world=(p,studio)=>p.map(n=>n*(studio?.050:window.PondSite.unitsPerMetre/1000));
  // Distance, dorsal and ventral contour heights, and flank half-width.
  const sections=[[-26,2.4,-2.3,1.5],[-22,4.2,-3.5,2.4],[-17,7.8,-5.8,3.6],[-10,11,-8.7,5.2],
    [-2,13,-11,6.4],[7,13.6,-12,7],[14,12.8,-11.4,6.7],[20,11.3,-10,6.1],[26,9,-8.4,5.5],[32,5.8,-6,4.3],[37,2,-3.3,2.5],[39.5,.7,-1.8,1.4],[40,-.35,-.6,.35]];
  const mix=(a,b,t)=>a+(b-a)*t,clamp=x=>Math.max(0,Math.min(1,x));
  function section(x){
    let k=1;while(k<sections.length-1&&x>sections[k][0])k++;
    const a=sections[k-1],b=sections[k],u=clamp((x-a[0])/(b[0]-a[0]));
    return [mix(a[1],b[1],u),mix(a[2],b[2],u),mix(a[3],b[3],u)];
  }
  function skin(x,y,side,lift=.10){
    const [hi,lo,w]=section(x),v=(2*y-hi-lo)/(hi-lo);
    return [x,y,side*(w*Math.sqrt(Math.max(0,1-v*v))+lift)];
  }
  function geometry(fine){
    const vertices=[],faces=[];
    const pt=p=>{vertices.push(p);return vertices.length-1;};
    const face=(ids,id,color,bias=0,stroke=false)=>faces.push({ids,id,color,bias,stroke});
    const patch=(ps,id,col,bias=.24)=>face(ps.map(pt),id,col,bias);
    function curve(ps,id,col,bias=.35){face(ps.map(pt),id,col,bias,true);}
    const count=fine?44:18,rings=fine?60:21;
    let previous;
    for(let i=0;i<=rings;i++){
      const x=mix(-26,40,i/rings),[hi,lo,w]=section(x);
      const row=Array.from({length:count},(_,j)=>{const a=j*tau/count;return pt([x,(hi+lo)/2+cos(a)*(hi-lo)/2,w*sin(a)]);});
      if(previous)for(let j=0;j<count;j++){
        const next=(j+1)%count,a=(j+.5)*tau/count,v=cos(a),u=(x-2)/6.4;
        const stripe=Math.exp(-4.5*(sin(Math.PI*(u+.13*v+.08*sin(x*.42+v*2))))**2)*clamp((17-x)/7)*clamp((x+27)/9)*clamp((v+.79)*1.2);
        const belly=(1-v)/2,sheen=13*Math.exp(-((v+.09)**2)/.19);
        const rgb=[mix(76,218,belly)-stripe*31+sheen,mix(102,223,belly)-stripe*29+sheen,mix(93,199,belly)-stripe*20+sheen*1.35];
        face([previous[j],row[j],row[next],previous[next]],x>24?'head':x>16?'gill':x<-19?'tail':'body','rgb('+rgb.map(Math.round)+')');
      }previous=row;
    }
    // A membrane between successive rays gives each fin an edge and a ribbed surface.
    function fin(id,rays,col,rayColor){
      const ids=rays.map(([root,tip])=>[pt(root),pt(tip)]);
      for(let i=1;i<ids.length;i++)face([ids[i-1][0],ids[i][0],ids[i][1],ids[i-1][1]],id,col);
      for(const [a,b] of ids)face([a,b],id,rayColor,.12,true);
    }
    const dorsal=[];
    for(let i=0;i<=22;i++){
      const x=16-i*1.64,hi=section(x)[0],h=2.5+4.4*sin(Math.PI*(i+1)/25);
      dorsal.push([[x,hi-.9,0],[x-1.7,hi+h,0]]);
      if(i<22)dorsal.push([[x-.8,hi-.9,0],[x-2.5,hi+h-(i<14?1.35:.45),0]]);
    }
    fin('dorsal',dorsal,'#909d82','#687a68');
    const anal=Array.from({length:12},(_,i)=>{const x=-1-i*1.6,y=section(x)[1];return [[x,y+.6,0],[x-3.4,y-5*sin((i+1)*Math.PI/14),0]];});
    fin('anal',anal,'#9aa286','#72836e');
    const tail=Array.from({length:17},(_,i)=>{const u=i/8-1;return [[-24,u*2.6,0],[-40+2.7*Math.abs(u)**3,u*(10.4-.5*u),0]];});
    // Build the tail markings into the webbing so they wrap without floating above the rays.
    const bands=[0,.15,.205,.31,.365,.48,.535,.65,.705,.81,.865,1];
    for(let i=1;i<tail.length;i++){
      const start=tail[i-1],end=tail[i];
      const along=([a,b],t)=>a.map((v,k)=>mix(v,b[k],t));
      for(let j=1;j<bands.length;j++){
        const a=bands[j-1],b=bands[j];
        patch([along(start,a),along(start,b),along(end,b),along(end,a)],'tail',j%2?'#9eab90':'#647967',0);
      }
      curve(end,'tail','rgba(70,90,71,.45)',.07);
    }
    for(const side of [-1,1]){
      const surf=(x,y,lift)=>skin(x,y,side,lift);
      const operculum=[[22,7.7],[20,6],[19.2,3],[18.2,.8],[15.8,-1.9],[16.2,-4],[18,-6.7],[21.6,-8.1]];
      for(let i=1;i<operculum.length;i++)curve(operculum.slice(i-1,i+1).map(([x,y])=>surf(x,y,.23)),'gill','#617365');
      curve(operculum.slice(2).map(([x,y])=>surf(x+.56,y,.23)),'gill','#bdc6a8');
      curve([[39.6,-.4],[37.7,-.6],[35.9,-.65],[34.0,-.8],[32.8,-.4]].map(([x,y])=>surf(x,y,.18)),'head','#536451');
      if(fine){
        for(let row=-4;row<=4;row++)for(let col=0;col<15;col++){
          const x=-20+col*2.55+(row%2)*1.13,y=row*2.02+.4*sin(x*.16);
          const [hi,lo]=section(x);if(y>hi-1.8||y<lo+1.7)continue;
          curve([[x+.75,y+.82],[x+.22,y+.65],[x-.22,y],[x+.15,y-.62],[x+.76,y-.83]].map(([a,b])=>surf(a,b,.10)),'body','rgba(236,233,194,.35)',.18);
        }
        curve(Array.from({length:16},(_,i)=>surf(-6+i*1.5,4.3+.45*sin(i*.22),.15)),'body','rgba(211,218,180,.83)');
      }
      for(const [rx,ry,lift,col] of [[2.7,2.62,.32,'#64725d'],[2.28,2.21,.52,'#d1bb74'],[1.64,1.67,.68,'#253934'],[.48,.47,.89,'#f2f1da']]){
        patch(Array.from({length:22},(_,i)=>surf(29+(rx<1?.42:0)+rx*cos(i*tau/22),3.35+(rx<1?.62:0)+ry*sin(i*tau/22),lift)),'eye',col,lift+.15);
      }
      const lobe=Array.from({length:9},(_,i)=>{const u=i/8;return [surf(13.5+u*2,-1.0-2.5*u,.25),[3.4-3*sin(Math.PI*u)+2*u,-2.2-5.1*u,side*(9.7+1.7*sin(Math.PI*u))]];});
      fin('paired',lobe,'#afad87','#828c71');
      const pelvic=Array.from({length:5},(_,i)=>[[11+i*.55,-10,side*3],[4+i*.85,-16+i*.32,side*(4+i*.3)]]);
      fin('paired',pelvic,'#a5a98b','#809077');
    }
    return {vertices,faces};
  }
  let detailed,small;
  function createLayer(fine=true){
    const mesh=fine?(detailed??=geometry(true)):(small??=geometry(false));
    let hits=[],ctx;
    function paint({context,project,angle,pitch,phase},map,wantHits=false){
      ctx=context;hits=[];
      const coords=[],depth=[],view=[sin(angle)*cos(pitch),sin(pitch),cos(angle)*cos(pitch)];
      for(const [x,y,z] of mesh.vertices){
        const bend=clamp((14-x)/54);
        const p=map([x,y,z+4.5*bend*bend*sin(tau*phase-2.8*bend)]);
        coords.push(project(p));depth.push(p.reduce((a,v,i)=>a+v*view[i],0));
      }
      // Depth and the tiny skin offset use the same units, including inside the bag.
      const o=map([0,0,0]),v=map([1,0,0]),unit=Math.hypot(...v.map((n,i)=>n-o[i]));
      const ordered=mesh.faces.map(f=>({f,d:f.ids.reduce((n,i)=>n+depth[i],0)/f.ids.length+f.bias*unit})).sort((a,b)=>a.d-b.d);
      const sx=project(o),sy=project(map([0,1,0])),sz=project(map([0,0,1]));
      const px=Math.max(Math.hypot(sy[0]-sx[0],sy[1]-sx[1]),Math.hypot(sz[0]-sx[0],sz[1]-sx[1]));
      for(const {f} of ordered){
        const path=new Path2D();f.ids.forEach((idx,i)=>{const [x,y]=coords[idx];if(i)path.lineTo(x,y);else path.moveTo(x,y);});
        if(f.stroke){ctx.lineWidth=Math.max(.38,px*(f.id==='gill'?.23:.10));ctx.strokeStyle=f.color;ctx.stroke(path);continue;}
        path.closePath();ctx.fillStyle=f.color;ctx.fill(path);
        if(!f.bias){ctx.lineWidth=.44;ctx.strokeStyle=f.color;ctx.stroke(path);}
        if(wantHits)hits.push({path,id:f.id});
      }
    }
    function pick(x,y){
      if(!ctx)return null;ctx.save();ctx.resetTransform();
      const hit=hits.findLast(h=>ctx.isPointInPath(h.path,x,y));ctx.restore();return hit;
    }
    return {paint,pick,draw(opts){paint(opts,p=>world(p,opts.studio),true);}};
  }
  window.AoLabModels['ca-giong']={parts,world,get vertices(){return (detailed??=geometry(true)).vertices.map(pos=>({pos}));},createLayer,
    homeAngle:.15,homePitch:.12,thumbnailPhase:.12,runMs:1850,
    partTarget(id){const p=parts.find(p=>p.id===id);return p&&{...p,point:world(p.center,true),pitch:.13,angle:.14};}};
})();
