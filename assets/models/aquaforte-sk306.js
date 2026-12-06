// AquaForte SK306. Millimetres, Y up. Feed is on +Z, return and overflow on +X.
function buildCompactSieve(){
  const {vertices,triangles,vertex,surface,sweep}=ProbeGeometry.createMesh();
  const {norm,cross}=ProbeGeometry;
  const parts=[
    ['shell','Thùng PE và khoang thu',[132,192,65],1.55,[0,0,0]],
    ['lid','Nắp tháo rời',[0,543,0],1.9,[-180,126,412]],
    ['feed','Đuôi nối ống và co cấp',[0,350,260],3.1,[0,50,94]],
    ['weir','Hộp phân phối nước',[0,448,159],2.3,[0,334,0]],
    ['sieve','Mặt sàng inox 300 µm',[0,316,-13],2.3,[0,402,0]],
    ['edge','Nẹp cao su chữ U',[0,450,108],3.1,[0,469,0]],
    ['return','Cửa nước sau lọc',[238,82,-123],2.6,[140,0,0]],
    ['overflow','Co chống tràn',[217,224,-123],2.8,[140,68,0]]
  ].map(([id,label,center,zoom,offset])=>({id,label,center,zoom,offset,angle:id==='sieve'?2.34:1.06,pitch:id==='sieve'?.68:.52}));
  const [shell,lid,feed,weir,sieve,edge,outlet,overflow]=parts.map((_,i)=>i);
  const mats=[[66,106,64,35,34],[51,80,50,29,22],[77,118,72,35,34],[51,55,54,53,43],
    [166,184,181,80,51],[199,208,202,87,54],[65,67,62,10,19],[37,54,45,25,28]];
  function face(points,mat,part,normal){
    const n=normal||norm(cross(points[1].map((v,i)=>v-points[0][i]),points[2].map((v,i)=>v-points[0][i])));
    const ids=points.map(p=>vertex(p,n,mat,part));for(let i=1;i<ids.length-1;i++)triangles.push(ids[0],ids[i],ids[i+1]);
  }
  function beam(a,b,width,depth,mat,part){
    const along=norm(b.map((v,i)=>v-a[i])),side=norm(cross(along,Math.abs(along[1])>.95?[1,0,0]:[0,1,0])),up=cross(side,along);
    const row=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([w,h])=>p.map((v,i)=>v+side[i]*w*width/2+up[i]*h*depth/2));
    const A=row(a),B=row(b);face(A,mat,part);face(B,mat,part);
    for(let i=0;i<4;i++){const j=(i+1)%4;face([A[i],B[i],B[j],A[j]],mat,part);}
  }
  // Hollow revolved fittings, with their socket lips and tapered hose barbs.
  function fitting(profile,origin,axis,mat,part){
    const start=vertices.length;surface(profile,mat,part,{n:32});
    for(let i=start;i<vertices.length;i++){
      const v=vertices[i],orient=([x,y,z])=>axis==='x'?[y,-x,z]:axis==='z'?[x,-z,y]:[x,y,z];
      v.pos=orient(v.pos).map((p,i)=>p+origin[i]);v.normal=orient(v.normal);
    }
  }
  function collar(axis,org,a,b,r,inner,mat,part){
    fitting([[a,inner],[a,r-1],[a+1,r],[b-1,r],[b,r-1],[b,inner],[a,inner]],org,axis,mat,part);
  }
  const screenPoint=(t,x=0)=>[x,446-244*t+40*t*t,107-329*t];
  // Each wedge wire has a broad face and a tapered underside. Spacing is enlarged for legibility.
  for(let i=0;i<94;i++){
    const [,y,z]=screenPoint(i/93),yy=y-1.9;
    const section=[[y,z+1.35],[y-1.4,z-1.12],[yy-2.2,z+.52]];
    for(let k=0;k<3;k++){
      const [a,b]=section[k],[c,d]=section[(k+1)%3];
      face([[-120,a,b],[120,a,b],[120,c,d],[-120,c,d]],k===0?5:4,sieve,k===0?[0,.84,-.54]:[0,-.54,.84]);
    }
  }
  for(const x of [-121,-65,0,65,121]){
    for(let i=0;i<9;i++){
      const a=screenPoint(i/9,x),b=screenPoint((i+1)/9,x);
      a[1]-=4;b[1]-=4;beam(a,b,Math.abs(x)===121?7:4,8,4,sieve);
    }
  }
  const capY=447,capZ=107;
  beam([-124,capY,capZ],[124,capY,capZ],9,4,6,edge);
  for(const z of [capZ-4,capZ+4])beam([-124,capY-4,z],[124,capY-4,z],2.2,8,6,edge);
  // Open receiving box and removable lifting handle behind the upper edge.
  for(const x of [-125,125])beam([x,294,158],[x,460,158],104,5,1,weir);
  face([[-125,294,107],[125,294,107],[125,294,210],[-125,294,210]],1,weir,[0,1,0]);
  for(const [z,top] of [[107,446],[210,464]])face([[-125,294,z],[125,294,z],[125,top,z],[-125,top,z]],2,weir,[0,0,1]);
  sweep([[-41,443,178],[-41,476,178],[-36,482,178],[36,482,178],[41,476,178],[41,443,178]],4,3,weir,10);
  const feedOrg=[0,352,0];
  fitting([[213,15],[213,23],[226,24],[234,33],[247,33],[251,23],[259,20],[274,21],[277,17],[289,17],[294,18],[296,13],[311,13],[316,14],[318,10],[213,10]],feedOrg,'z',2,feed);
  // Internal elbow faces down into the feed chamber. The weir lip spills onto the screen.
  sweep([[0,352,219],[0,352,202],[0,349,195],[0,342,191],[0,324,191]],17,3,feed,20);
  const pipeZ=-126;
  collar('x',[0,82,pipeZ],144,290,37.5,31.6,3,outlet);
  for(const [a,b,r] of [[150,163,44],[165,178,42],[208,258,42],[278,293,42]])
    collar('x',[0,82,pipeZ],a,b,r,35,3,outlet);
  collar('y',[228,0,pipeZ],82,155,37.5,32,3,outlet);
  collar('x',[0,255,pipeZ],146,190,38,31,3,overflow);
  collar('x',[0,255,pipeZ],148,164,44,34,3,overflow);
  const bend=Array.from({length:17},(_,i)=>{const t=i*Math.PI/32;return [188+40*Math.sin(t),215+40*Math.cos(t),pipeZ];});
  sweep(bend,37.5,3,overflow,32);
  collar('y',[228,0,pipeZ],146,216,37.5,32,3,overflow);
  collar('y',[228,0,pipeZ],150,169,41,36,3,overflow);
  // Moulded shell with radiused corners and a raised underside in the long sides.
  function ring(y,hx,hz,r){
    const pts=[];
    for(let j=0;j<4;j++){const a=j*Math.PI/2;
      const cx=Math.sign(Math.cos(a+.5))*(hx-r),cz=Math.sign(Math.sin(a+.5))*(hz-r);
      for(let i=0;i<=6;i++){const t=a+i*Math.PI/12;pts.push([cx+r*Math.cos(t),y,cz+r*Math.sin(t)]);}
    }
    return pts;
  }
  function walls(A,B,mat,part,keep=()=>true){
    for(let i=0;i<A.length;i++){const j=(i+1)%A.length;
      if(keep(A[i],A[j]))face([A[i],B[i],B[j],A[j]],mat,part);
    }
  }
  const foot=ring(5,145,224,16),lip=ring(528,154,234,18),inner=ring(528,146,226,15);
  function body(near){
    const section=(a,b)=>((a[0]+b[0]>276)||(a[2]+b[2]>422))===near;
    walls(foot,lip,0,shell,section);walls(inner,ring(18,137,216,14),1,shell,section);
    walls(lip,inner,2,shell,section);
  }
  body(false);face(ring(18,138,216,14),1,shell,[0,1,0]);
  // Preserve the rear wall, internals and a low front sill in the teaching section.
  walls(foot,ring(44,146,225,16),0,shell);
  const cutVertexCount=vertices.length,cutIndexCount=triangles.length;
  body(true);
  // Recessed oblong boss around the hose connection, visible on the short face.
  const boss=[];
  for(const top of [true,false]){
    for(let i=0;i<=16;i++){
      const a=(i/16+(top?0:1))*Math.PI;
      boss.push([31*Math.cos(a),(top?396:339)+31*Math.sin(a),234]);
    }
  }
  face(boss,7,shell,[0,0,1]);sweep([...boss,boss[0]],3,2,shell,10);
  for(const h of [82,255])collar('x',[0,h,pipeZ],145,154,49,38,2,shell);
  
  for(const sign of [-1,1]){
    const rib=Array.from({length:18},(_,i)=>{const q=i/17;return [sign*(147+3*q),152+245*q*q,-213+339*q];});
    sweep(rib,3,2,shell,8);
  }
  const bottom=ring(527,160,245,17),rim=ring(546,160,245,17),top=ring(550,156,241,15);
  walls(bottom,rim,0,lid);walls(rim,top,2,lid);face(top,0,lid,[0,1,0]);
  walls(bottom,ring(527,154,238,15),1,lid);
  const studioScale=.00405,installedScale=.0032;
  const world=([x,y,z],studio)=>studio?[(x-26)*studioScale,(y-262)*studioScale,z*studioScale]:[x*installedScale,y*installedScale,z*installedScale];
  for(const v of vertices)v.spread=parts[v.part].offset.map(n=>studioScale*n);
  // Eight pieces in one test batch. The end of each path is fixed on the wet face.
  const batch=Array.from({length:8},(_,i)=>({
    start:.35+i*.56,travel:1.35+(i%3)*.13,lane:-88+(i*53)%171,stop:.69+(i*13%29)/100
  }));
  const retained=time=>batch.filter(leaf=>time>=leaf.start+leaf.travel).length;
  const texture=()=>new ImageData(1,1);
  return {parts,vertices,triangles,materials:mats,world,normal:n=>n,texture,textureMaterial:-1,spread:true,
    serviceParts:['sieve','edge','weir'],cutVertexCount,cutIndexCount,screenPoint,batch,retained,installedScale,bankMount:'sieve',focusHeight:1.65,focusZoom:3.35,
    homePitch:.68,homeAngle:1.25,centerRise:.26,thumbnailPhase:.65,studioFraming:p=>1/(1+.47*p),
    partTarget(id,phase=0){const part=parts.find(p=>p.id===id);if(!part)return null;
      return {...part,point:world(part.center.map((v,i)=>v+part.offset[i]*phase),true),zoom:part.zoom*(1+.47*phase)};}
  };
}
Object.defineProperty(window.AoLabModels,'luoi-loc',{enumerable:true,configurable:true,get(){
  const model=buildCompactSieve();Object.defineProperty(window.AoLabModels,'luoi-loc',{value:model,enumerable:true});return model;
}});
