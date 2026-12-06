// VKDIV050E. X is the pipe axis. Dimensions are in mm from the ball centre.
function buildInletValve(){
  const {surface,vertices,triangles,vertex,strip}=ProbeGeometry.createMesh();
  const materials=[[111,116,124,47,30],[85,89,98,55,38],[56,58,65,32,24],[39,42,47,34,28],
    [184,188,193,80,45],[226,220,200,24,23],[40,43,45,10,18],[255,255,255,33,27]];
  const parts=[
    ['inlet','Ống cấp d50',[-120,0,0],2.4,[-82,0,0]],
    ['socket','Đầu nối dán',[72,0,0],3.1,[58,0,0]],
    ['union','Đai ốc rắc co',[45,0,0],2.8,[35,0,0]],
    ['body','Thân van và khóa DUAL BLOCK',[0,0,25],2.25,[0,0,0]],
    ['seat','Vòng tựa PTFE và gioăng EPDM',[23,0,0],4.1,[37,25,0]],
    ['ball','Bi khoan xuyên',[0,0,0],4.3,[0,75,0]],
    ['stem','Trục van',[0,47,0],4,[0,98,0]],
    ['handle','Tay gạt ¼ vòng',[0,80,0],2.8,[0,124,0]],
    ['outlet','Cút và miệng cấp',[178,-16,0],2.35,[98,0,0]]
  ].map(([id,label,center,zoom,offset])=>({id,label,center,zoom,offset,angle:.82,pitch:.36}));
  const [inlet,socket,union,body,seat,ball,stem,handle,outlet]=parts.map((_,i)=>i);
  // Turn a surface of revolution from the mesh builder's Y axis onto X.
  function axial(rows,mat,part,opts={}){
    const first=vertices.length;surface(rows,mat,part,opts);
    for(let i=first;i<vertices.length;i++)for(const key of ['pos','normal']){
      const [x,y,z]=vertices[i][key];vertices[i][key]=[y,-x,z];
    }
  }
  function tube(a,b,ro,ri,mat,part){
    axial([[a,ri],[a,ro-.7],[a+.7,ro],[b-.7,ro],[b,ro-.7],[b,ri],[a,ri]],mat,part);
  }
  function box(x,y,z,w,h,d,mat,part){
    const pts=Array.from({length:8},(_,i)=>[x+((i&1)-.5)*w,y+(((i>>1)&1)-.5)*h,z+(((i>>2)&1)-.5)*d]);
    for(const [ids,n] of [[[4,5,7,6],[0,0,1]],[[1,0,2,3],[0,0,-1]],[[0,4,6,2],[-1,0,0]],[[5,1,3,7],[1,0,0]],[[6,7,3,2],[0,1,0]],[[0,1,5,4],[0,-1,0]]]){
      const [a,b,c,d]=ids.map(i=>vertex(pts[i],n,mat,part));triangles.push(a,b,c,a,c,d);
    }
  }
  tube(-160,-51,25,20.5,0,inlet);
  for(const side of [-1,1]){
    const mirror=rows=>side===1?rows:rows.map(([x,r])=>[-x,r]).reverse();
    axial(mirror([[38,20],[38,36],[43,36],[47,30],[52,29],[81,29],[82,28],[82,25],[51,25],[51,20],[38,20]]),1,socket);
    axial(mirror([[24,34],[24,43],[27,46],[52,46],[58,41],[58,29.7],[53,29.7],[48,38],[29,38],[24,34]]),1,union);
    for(let i=0;i<14;i++){
      const a=i*2*Math.PI/14;
      const profile=mirror([[26,45],[29,49],[51,49],[55,44]]);
      axial(profile,1,union,{start:a,end:a+.235,n:5});
      for(const [edge,sign] of [[a,-1],[a+.235,1]]){
        const co=Math.cos(edge),si=Math.sin(edge),n=[0,sign*si,sign*co];
        const inside=[],outside=[];
        for(const [x,r] of profile){
          inside.push(vertex([x,-43*co,43*si],n,1,union));outside.push(vertex([x,-r*co,r*si],n,1,union));
        }
        strip(inside,outside);
      }
    }
    axial(mirror([[20,19.5],[20,25],[23,28],[26,28],[26,20],[20,19.5]]),5,seat);
    const torus=Array.from({length:19},(_,i)=>[29+2*Math.sin(i*Math.PI/9),29+2*Math.cos(i*Math.PI/9)]);
    axial(mirror(torus),6,seat);
    box(side*14,-42,0,12,18,44,1,body);
  }
  axial([[-37,26],[-37,37],[-28,38],[-22,40],[22,40],[28,38],[37,37],[37,26],[30,26],[18,33],[-18,33],[-30,26],[-37,26]],1,body);
  for(const side of [-1,1]){
    const z=side*40;
    box(0,2,z,45,10,8,2,body);
    const start=vertices.length;
    surface([[0,13],[2,14],[5,13],[6,7],[7,6],[7,0]],2,body,{n:12,rib:.55});
    for(let i=start;i<vertices.length;i++){
      const v=vertices[i],[x,y,d]=v.pos,[nx,ny,nz]=v.normal;
      v.pos=[x,4+d,z+side*y];v.normal=[nx,nz,side*ny];
    }
    for(const end of [-1,1])box(end*18,-2,z,6,14,10,3,body);
  }
  surface([[30,22],[48,22],[51,20],[52,14],[31,14]],1,body);
  surface([[25,8],[34,10],[49,10],[55,12],[68,12],[70,0]],3,stem);
  for(const y of [38,44])surface([[y,10],[y+1,11],[y+2.5,10]],6,stem);
  const cap=Math.acos(20/31);
  const sphere=Array.from({length:35},(_,i)=>{const a=-cap+2*cap*i/34;return [31*Math.sin(a),31*Math.cos(a)];});
  axial([...sphere,[sphere[0][0],20]],1,ball);
  surface([[53,13],[55,16],[68,17],[74,23],[76,0]],3,handle);
  // The grip tapers towards the hub and curves up on both ends.
  let prev;
  for(const [x,y,rz,ry] of [[-44,81,6,4],[-41,80,14,7],[-28,78,17,9],[0,74,17,9],[25,77,16,9],[59,82,13,7],[64,83,7,5]]){
    const row=[];
    for(let i=0;i<=40;i++){const a=i*Math.PI/20,co=Math.cos(a),si=Math.sin(a);
      row.push(vertex([x,y+ry*Math.sign(co)*Math.abs(co)**.65,rz*Math.sign(si)*Math.abs(si)**.65],[0,co,si],3,handle));}
    if(prev)strip(prev,row);
    if(x===-44||x===64){const k=vertex([x,y,0],[Math.sign(x),0,0],3,handle);for(let j=0;j<40;j++)triangles.push(k,row[j],row[j+1]);}
    prev=row;
  }
  const plate=[[-20,84.5,-8],[22,86.8,-8],[22,86.8,8],[-20,84.5,8]].map((q,i)=>vertex(q,[0,1,0],7,handle,[0,1,1,0][i],[1,1,0,0][i]));
  triangles.push(plate[0],plate[1],plate[2],plate[0],plate[2],plate[3]);
  tube(51,137,25,20.5,0,outlet);tube(113,137,29,24.9,1,outlet);
  // Hollow 90-degree elbow with an annular lip and a visible outlet bore.
  function bend(radius){
    let last;const rows=[];
    for(let j=0;j<=32;j++){
      const a=j*Math.PI/64,co=Math.cos(a),si=Math.sin(a),row=[];
      for(let i=0;i<=64;i++){const b=i*Math.PI/32,n=[si*Math.cos(b),co*Math.cos(b),Math.sin(b)];
        row.push(vertex([137+41*si+radius*n[0],-41+41*co+radius*n[1],radius*n[2]],n.map(v=>radius===20?-v:v),1,outlet));}
      if(last)strip(last,row);rows.push(row);last=row;
    }return rows;
  }
  const outer=bend(27),inner=bend(20);
  strip(outer[0],inner[0]);strip(outer[32],inner[32]);
  surface([[-76,20],[-76,29],[-74,30],[-43,30],[-39,27],[-39,20],[-76,20]],1,outlet,{center:[178,0,0]});
  function texture(){
    const c=document.createElement('canvas');c.width=256;c.height=96;const g=c.getContext('2d');
    g.fillStyle='#7a7e83';g.fillRect(0,0,256,96);g.fillStyle='#272c31';g.font='bold 52px Arial';g.fillText('FIP',12,64);g.font='bold 26px Arial';g.fillText('DN 40',126,58);
    return g.getImageData(0,0,256,96);
  }
  const installedScale=.0095,studioScale=.011;
  const world=([x,y,z],studio)=>studio?[x*studioScale,(y-8)*studioScale,z*studioScale]:[x*installedScale,y*installedScale,z*installedScale];
  function offset(i,x){const [dx,dy,dz]=parts[i].offset;return [i===seat||i===union||i===socket?Math.abs(dx)*Math.sign(x):dx,dy,dz];}
  const rotatingParts=[handle,ball,stem];
  for(const v of vertices){v.spread=offset(v.part,v.pos[0]).map(n=>n*studioScale);v.rotates=rotatingParts.includes(v.part);}
  return {vertices,triangles,parts,materials,world,normal:n=>n,texture,textureMaterial:7,spread:true,serviceParts:['ball','stem','seat'],
    installedScale,bankMount:'inlet',outletPoint:world([178,-76,0],false),focusHeight:.25,focusZoom:3.2,homePitch:.34,centerRise:44*studioScale,
    valveHinge:true,hinge:{angle:Math.PI/2,pivot:[0,0,0]},thumbnailPhase:0,studioFraming:p=>1/(1+.55*p),
    partTarget(id,phase=0){const i=parts.findIndex(p=>p.id===id);if(i<0)return null;const p=parts[i],d=offset(i,p.center[0]);
      return {...p,point:world(p.center.map((n,j)=>n+phase*d[j]),true),zoom:p.zoom*(1+.55*phase)};}};
}
Object.defineProperty(window.AoLabModels,'ong',{configurable:true,enumerable:true,get(){
  const model=buildInletValve();Object.defineProperty(window.AoLabModels,'ong',{value:model,enumerable:true});return model;
}});
