// Valterra 6201, slip x slip. X follows the gravity outlet. Dimensions in mm.
function buildDrainGate(){
  const {surface,vertex,strip,vertices,triangles}=ProbeGeometry.createMesh();
  const parts=[
    ['screen','Chụp chắn cá',[-173,0,0],2.9,[-88,0,0]],
    ['liner','Cổ xuyên bạt và gioăng',[-110,0,0],2.1,[-52,0,0]],
    ['socket','Hai đầu dán 2″',[36,0,0],3.0,[48,0,0]],
    ['housing','Thân dẫn hướng',[0,69,0],2.0,[0,0,0]],
    ['bolts','Bốn bu lông ghép thân',[12,31,32],3.0,[76,0,0]],
    ['seals','Cặp vòng làm kín',[7,0,0],3.8,[28,0,0]],
    ['blade','Lá chắn trượt',[0,0,0],3.1,[0,80,63]],
    ['shaft','Trục kéo inox',[0,87,0],2.1,[0,85,63]],
    ['handle','Tay kéo chữ T',[0,143,0],2.9,[0,105,63]]
  ].map(([id,label,center,zoom,offset])=>({id,label,center,zoom,offset,angle:1.02,pitch:.25}));
  const [screen,liner,socket,housing,bolts,seals,blade,shaft,handle]=parts.map((_,i)=>i);
  const materials=[[231,231,221,26,38],[211,214,207,25,32],[161,174,177,108,74],[40,45,48,32,33],
    [38,41,40,8,24],[95,108,109,33,30],[58,69,69,11,21],[228,228,218,22,34]];
  function axial(rows,mat,part,y=0,z=0,n=48){
    const first=vertices.length;surface(rows,mat,part,{n});
    for(let i=first;i<vertices.length;i++){
      const v=vertices[i],[a,b,c]=v.pos,[na,nb,nc]=v.normal;
      v.pos=[b,y-a,z+c];v.normal=[nb,-na,nc];
    }
  }
  function tube(a,b,outer,inner,mat,part,y=0,z=0,n=48){
    axial([[a,inner],[a,outer-.5],[a+.5,outer],[b-.5,outer],[b,outer-.5],[b,inner],[a,inner]],mat,part,y,z,n);
  }
  // Extrude a closed outline in the YZ plane with either a clear bore or solid faces.
  function plate(a,b,outline,mat,part,hole=0){
    const axis=[1,0,0],back=[-1,0,0],front=[],rear=[],inside=[],behind=[];
    for(let i=0;i<=outline.length;i++){
      const [y,z]=outline[i%outline.length];
      rear.push(vertex([a,y,z],back,mat,part));front.push(vertex([b,y,z],axis,mat,part));
      const angle=Math.atan2(z,y);
      behind.push(vertex([a,hole*Math.cos(angle),hole*Math.sin(angle)],back,mat,part));
      inside.push(vertex([b,hole*Math.cos(angle),hole*Math.sin(angle)],axis,mat,part));
      if(i===outline.length)break;
      const [yn,zn]=outline[(i+1)%outline.length],n=ProbeGeometry.norm([0,zn-z,y-yn]);
      const wall=[[a,y,z],[b,y,z],[b,yn,zn],[a,yn,zn]].map(p=>vertex(p,n,mat,part));
      triangles.push(wall[0],wall[1],wall[2],wall[0],wall[2],wall[3]);
    }
    if(hole){
      strip(front,inside);strip(rear,behind);
      axial([[b,hole],[a,hole]],mat,part);
    }else{
      // Fan from an interior outline vertex, including for off-centre profiles.
      for(const face of [rear,front])for(let i=1;i<outline.length-1;i++)triangles.push(face[0],face[i],face[i+1]);
    }
  }
  function rounded(y,z,hy,hz,r){
    const result=[];
    for(let j=0;j<4;j++){
      const a=j*Math.PI/2,cy=y+Math.sign(Math.cos(a+.7))*(hy-r),cz=z+Math.sign(Math.sin(a+.7))*(hz-r);
      for(let i=0;i<=5;i++){const t=a+i*Math.PI/10;result.push([cy+r*Math.cos(t),cz+r*Math.sin(t)]);}
    }
    return result;
  }
  function flange(a,b,size,r,bore,mat,part){
    // Radial samples keep the socket hole circular along the flat sides.
    const outline=Array.from({length:96},(_,i)=>{
      const t=i*Math.PI/48,c=Math.cos(t),s=Math.sin(t);
      let radius=size/Math.max(Math.abs(c),Math.abs(s));
      const dy=Math.abs(radius*c)-size+r,dz=Math.abs(radius*s)-size+r;
      if(dy>0&&dz>0){const k=(size-r)*(Math.abs(c)+Math.abs(s));radius=k+Math.sqrt(Math.max(0,k*k-2*(size-r)**2+r*r));}
      return [radius*c,radius*s];
    });
    plate(a,b,outline,mat,part,bore);
  }
  flange(-5,5,42.7,6,26,1,housing);
  plate(-6,6,rounded(73,0,38,34,2.5),0,housing);
  plate(-9,9,rounded(110,0,4.5,38,2.4),0,housing);
  surface([[114,9],[116,9],[118,8],[124,8],[125,7],[125,3]],0,housing);
  // Slightly raised lettering on the two broad faces of the guide.
  for(const side of [-1,1]){
    const pts=[[90,26],[90,-26],[69,-26],[69,26]];
    const q=pts.map(([y,z],i)=>vertex([side*6.08,y,z*side],[side,0,0],7,housing,[0,1,1,0][i],[1,1,0,0][i]));
    triangles.push(q[0],q[1],q[2],q[0],q[2],q[3]);
    const mirror=rows=>side===1?rows:rows.map(([x,r])=>[-x,r]).reverse();
    flange(side===1?5:-15,side===1?15:-5,42,5,26,0,socket);
    axial(mirror([[15,26],[15,37],[18,35],[42.5,34],[44.5,33],[44.5,30.2],[20,30.2],[20,26],[15,26]]),0,socket);
    for(let k=0;k<8;k++){
      const t=k*Math.PI/4;
      const q=[[15,38,t],[15,35,t-.055],[42,34,t-.04],[42,35,t],[42,34,t+.04],[15,35,t+.055]].map(([x,r,a])=>vertex([side*x,r*Math.cos(a),r*Math.sin(a)],[0,Math.cos(a),Math.sin(a)],1,socket));
      triangles.push(q[0],q[1],q[2],q[0],q[2],q[3],q[0],q[3],q[4],q[0],q[4],q[5]);
    }
    axial(mirror([[2.8,25],[2.8,30],[4.8,32],[6,31.5],[6,25.4],[4,24.8],[2.8,25]]),4,seals);
  }
  for(const y of [-32,32])for(const z of [-32,32]){
    axial([[-19,0],[-19,2.6],[19,2.6],[19,0]],2,bolts,y,z,12);
    for(const side of [-1,1]){
      const x=side*16;
      tube(x-1,x+1,5.3,2.8,2,bolts,y,z,20);
      const n=side*18.5;axial([[n-1.5,0],[n-1.5,4.6],[n+1.5,4.6],[n+1.5,0]],2,bolts,y,z,6);
    }
  }
  const paddle=[...Array.from({length:33},(_,i)=>{const t=Math.PI/2+i*Math.PI/32;return [29*Math.cos(t),29*Math.sin(t)];}),[31,-29],[36,-22],[36,22],[31,29]];
  plate(-2.7,2.7,paddle,3,blade);
  surface([[29,4],[37,5],[40,3.2],[135,3.2],[137,0]],2,shaft,{n:28});
  surface([[125,7.5],[127,8],[139,8],[142,5]],0,handle);
  const grip=[];
  for(const sign of [1,-1]){
    for(let i=0;i<=24;i++){const z=(i/24*2-1)*39*sign;grip.push([143-6*(z/39)**2+sign*(3.1-.9*Math.abs(z/39)),z]);}
  }
  plate(-5.7,5.7,grip,0,handle);
  // Installation accessories on the wet side, kept distinct from the bought valve.
  tube(-147,-21,30.15,25.5,5,liner);
  flange(-111,-109,49,4,31,6,liner);
  for(const x of [-116,-108]){
    tube(x,x+1.5,43,30.3,4,liner);tube(x+1.5,x+4,43.5,30.3,5,liner);
    for(let k=0;k<8;k++){const a=k*Math.PI/4;axial([[x+4,3],[x+5,3],[x+5,0]],2,liner,37*Math.cos(a),37*Math.sin(a),8);}
  }
  for(const x of [-191,-168,-148])tube(x,x+3,32,27,5,screen);
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12,y=30*Math.cos(a),z=30*Math.sin(a);
    axial([[-190,1.8],[-145,1.8]],5,screen,y,z,8);
  }
  for(let z=-24;z<=24;z+=8){const half=Math.sqrt(29**2-z*z);plate(-191,-188,rounded(0,z,half,1.5,.7),5,screen);}
  function texture(){
    const c=document.createElement('canvas');c.width=384;c.height=144;const g=c.getContext('2d');
    g.fillStyle='#e7e7dd';g.fillRect(0,0,384,144);g.strokeStyle='#bcc0b6';g.lineWidth=3;g.strokeRect(8,8,368,74);
    g.textAlign='center';g.fillStyle='#a6ada6';g.font='bold 45px Arial';g.fillText('VALTERRA',192,61);g.font='22px Arial';g.fillText('2″   GATE VALVE',192,123);
    return g.getImageData(0,0,384,144);
  }
  const studioScale=.013,installedScale=.009,travel=69.85;
  const world=([x,y,z],studio)=>studio?[(x+48)*studioScale,(y-55)*studioScale,z*studioScale]:[x*installedScale,y*installedScale,z*installedScale];
  function explode(part,x){
    const [dx,dy,dz]=parts[part].offset;
    const split=[socket,seals].includes(part);
    return [split?Math.sign(x)*dx:dx,dy,dz];
  }
  for(const v of vertices){
    v.slides=[blade,shaft,handle].includes(v.part);
    v.spread=explode(v.part,v.pos[0]).map(n=>n*studioScale);
  }
  return {parts,vertices,triangles,materials,world,normal:n=>n,texture,textureMaterial:7,
    installedScale,bankMount:'drain',sillCm:12,focusHeight:.45,focusZoom:2.65,homeAngle:.94,homePitch:.23,
    spread:true,slideGate:true,offset:opening=>[0,travel*opening,0],centerRise:45*studioScale,
    studioFraming:p=>1/(1+.65*p),serviceParts:['blade','seals','shaft'],thumbnailPhase:0,
    partTarget(id,phase=0,opening=0){const i=parts.findIndex(p=>p.id===id);if(i<0)return null;
      const p=parts[i],d=explode(i,p.center[0]),lift=[blade,shaft,handle].includes(i)?travel*opening:0;
      return {...p,point:world(p.center.map((n,k)=>n+d[k]*phase+(k===1?lift:0)),true),zoom:p.zoom*(1+.65*phase)};}
  };
}
Object.defineProperty(window.AoLabModels,'xa',{configurable:true,enumerable:true,get(){
  const model=buildDrainGate();Object.defineProperty(window.AoLabModels,'xa',{value:model,enumerable:true});return model;
}});
