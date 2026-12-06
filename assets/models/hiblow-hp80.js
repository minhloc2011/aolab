/* HIBLOW HP-80, 230 V / 50 Hz. Millimetres, Y up, logo on +Z, outlet on +X.
   The outside follows the European dimension sheet. The service view separates
   the two opposed chamber assemblies along their common actuating rod. */
function buildHiblowHP80(){
  const {vertices,triangles,vertex,strip,surface,sweep}=ProbeGeometry.createMesh();
  const materials=[
    [158,199,215,39,25], [62,127,145,36,29], [130,169,184,44,24],
    [49,57,58,15,24], [185,194,193,85,28], [70,80,83,37,30],
    [209,130,65,64,32], [188,152,86,48,20], [234,224,192,20,20],
    [123,144,142,14,16], [255,255,255,26,24], [49,58,83,14,21]
  ];
  const [blue,teal,baseBlue,rubber,steel,iron,copper,brass,bone,foam,print,navy]=materials.map((_,i)=>i);
  const parts=[
    ['lid','Nắp lọc khí',[0,185,0],2,.62,.55],
    ['filter','Tấm lọc khí',[0,162,0],3.1,.43,.72],
    ['body','Vỏ máy',[0,115,69],1.65,.59,.28],
    ['drive','Nam châm điện và thanh truyền',[0,96,0],4.2,.55,.43],
    ['membrane','Màng bơm và vòng kẹp',[53,93,0],4.35,1.08,.29],
    ['chamber','Buồng bơm và van một chiều',[-61,93,0],4.2,1.05,.36],
    ['outlet','Đầu ra khí Ø18 mm',[118,37,-21],3.6,1.14,.25],
    ['base','Đế và chân cao su',[65,16,50],2.9,.67,-.18],
    ['cord','Cáp nguồn và cổ dây',[-106,38,-22],2.35,-1.00,.38]
  ].map(([id,label,center,zoom,angle,pitch])=>({id,label,center,zoom,angle,pitch}));
  const [lid,filter,body,drive,membrane,chamber,outlet,base,cord]=parts.map((_,i)=>i);
  function separation(part,p){
    switch(part){
      case lid:return [0,225,0];
      case filter:return [0,187,0];
      case body:return [0,148,0];
      case drive:return [0,43,0];
      case membrane:return [Math.sign(p[0])*23,43,0];
      case chamber:return [Math.sign(p[0])*66,43,0];
      default:return [0,0,0];
    }
  }
  const installedScale=.0047,studioScale=.0125;
  const world=([x,y,z],studio)=>studio?[x*studioScale,(y-97)*studioScale,z*studioScale]:
    [x*installedScale,y*installedScale,z*installedScale];
  function partTarget(id,phase=0){
    const item=parts.find(p=>p.id===id);
    if(!item)return null;
    const delta=separation(parts.indexOf(item),item.center);
    return {...item,point:world(item.center.map((v,i)=>v+phase*delta[i]),true),
      zoom:item.zoom*(1+.55*phase)};
  }
  function face(points,n,mat,id,uv){
    const [a,b,c,d]=points.map((p,i)=>vertex(p,n,mat,id,...(uv?.[i]??[])));
    triangles.push(a,b,c,a,c,d);
  }
  // Rounded, tapered castings. Repeated heights make crisp ledges and rolled seams.
  function outline(w,d,r){
    const q=[];
    for(let j=0;j<4;j++)for(let k=0;k<=10;k++){
      const a=(j+k/10)*Math.PI/2,nx=Math.cos(a),nz=Math.sin(a);
      q.push([(j===0||j===3?1:-1)*(w/2-r)+r*nx,(j<2?1:-1)*(d/2-r)+r*nz,nx,nz]);
    }
    return q;
  }
  function casting(profile,mat,id,{x=0,z=0,top=true,bottom=true}={}){
    const rings=profile.map(([y,w,d,r])=>outline(w,d,r).map(([px,pz,nx,nz])=>[x+px,y,z+pz,nx,nz]));
    for(let j=1;j<rings.length;j++){
      const a=rings[j-1],b=rings[j];
      const row=(q,i)=>{
        const next=b[i],prev=a[i],h=next[1]-prev[1],normal=ProbeGeometry.norm([h*q[3],(prev[0]-next[0])*q[3]+(prev[2]-next[2])*q[4],h*q[4]]);
        return vertex(q.slice(0,3),normal,mat,id);
      };
      const r0=a.map(row),r1=b.map(row);
      strip([...r0,r0[0]],[...r1,r1[0]]);
    }
    for(const [visible,j,up] of [[bottom,0,-1],[top,rings.length-1,1]]){
      if(!visible)continue;
      const ring=rings[j],n=[0,up,0],center=vertex([x,profile[j][0],z],n,mat,id);
      const ids=ring.map(q=>vertex(q.slice(0,3),n,mat,id));
      ids.forEach((v,i)=>triangles.push(center,v,ids[(i+1)%ids.length]));
    }
  }
  function block(x,y,z,w,h,d,mat,id){
    casting([[y-h/2,w,d,Math.min(1,w/3,d/3)],[y+h/2,w,d,Math.min(1,w/3,d/3)]],mat,id,{x,z});
  }
  function cylinder(profile,center,axis,mat,id,n=32){
    const start=vertices.length;
    surface(profile,mat,id,{n});
    for(let i=start;i<vertices.length;i++){
      const v=vertices[i],turn=([x,y,z])=>axis==='x'?[y,-x,z]:axis==='z'?[x,-z,y]:[x,y,z];
      v.pos=turn(v.pos).map((p,k)=>p+center[k]);v.normal=turn(v.normal);
    }
  }
  function screw(x,y,z,id){
    cylinder([[0,2.9],[.5,3.2],[2.1,2.6],[2.2,0]],[x,y,z],'y',steel,id,20);
    for(const [w,d] of [[3.4,.65],[.65,3.4]])face([[x-w/2,y+2.25,z-d/2],[x+w/2,y+2.25,z-d/2],[x+w/2,y+2.25,z+d/2],[x-w/2,y+2.25,z+d/2]],[0,1,0],iron,id);
  }
  // Printed front mark, silver rating plate and porous filter face share one texture.
  const uv=(x,y,w,h)=>[[x/1024,1-(y+h)/512],[(x+w)/1024,1-(y+h)/512],[(x+w)/1024,1-y/512],[x/1024,1-y/512]];
  function texture(){
    if(texture.map)return texture.map;
    const c=document.createElement('canvas');c.width=1024;c.height=512;
    const g=c.getContext('2d');
    g.fillStyle='#9ec7d7';g.fillRect(0,0,1024,512);
    g.fillStyle='#263c65';
    for(const [col,row] of [[0,0],[2,0],[1,1],[3,1],[2,2]])g.fillRect(12+col*25,24+row*25,24,24);
    g.font='bold 52px Arial';g.fillText('HIBLOW',122,69);
    g.font='bold 28px Arial';g.fillText('HP',185,111);g.font='bold 48px Arial';g.fillText('80',230,112);
    g.fillStyle='#e4e5df';g.fillRect(3,151,500,210);g.fillStyle='#303c41';g.fillRect(9,157,488,45);
    g.fillStyle='#fafaf6';g.font='bold 30px sans-serif';g.fillText('HIBLOW   LINEAR AIR PUMP',19,191);
    g.fillStyle='#303c41';g.font='bold 32px sans-serif';g.fillText('HP-80',20,245);
    g.font='22px sans-serif';g.fillText('AC 230 V    50 Hz    71 W',20,280);
    g.fillRect(20,293,465,2);g.font='20px sans-serif';g.fillText('TECHNO TAKATSUKI CO., LTD.',20,330);
    // Fixed grain keeps the foam texture still while the camera moves.
    let seed=734;
    for(let y=0;y<512;y+=2)for(let x=512;x<1024;x+=2){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const k=92+(seed%62);g.fillStyle='rgb('+k+','+(k+13)+','+(k+10)+')';g.fillRect(x,y,2,2);
    }
    texture.map=g.getImageData(0,0,1024,512);return texture.map;
  }
  // Feet at 130 × 100 mm centres, silencing manifold and detachable upper housing.
  for(const x of [-65,65])for(const z of [-50,50]){
    cylinder([[0,0],[0,9],[2,11],[11,11.8],[17,12],[19,8]],[x,0,z],'y',rubber,base);
    cylinder([[13,12],[19,13],[25,14]],[x,0,z],'y',baseBlue,base);
  }
  casting([[17,177,123,20],[20,192,136,19],[30,211,146,21],[42,213,152,21],[46,222,162,19]],baseBlue,base);
  casting([[44,230,175,20],[46,235,180,19],[54,235,180,19],[56,231,176,20]],baseBlue,base);
  casting([[55,224,170,19],[57,224,170,19]],rubber,base);
  // Visible mouth and hollow bore along +X, centred 37 mm above the feet.
  cylinder([[0,13],[6,13],[8,10],[29,9],[30,8.6],[30,6.5],[18,6.5],[18,0]],[100,37,-21],'x',baseBlue,outlet);
  cylinder([[0,6.6],[.1,0]],[119,37,-21],'x',rubber,outlet);
  cylinder([[-11,6.5],[-8,7.6],[-3,7.6],[0,5.8]],[-106,37,-22],'x',rubber,cord);
  const cable=[[-116,37,-22],[-125,35,-23],[-136,27,-27],[-149,15,-38],[-156,9,-53],[-157,5,-73],
    [-150,4,-91],[-133,4,-102],[-111,4,-105],[-88,4,-102]];
  sweep(cable,3.8,rubber,cord,12);
  casting([[57,224,171,23],[60,224,171,24],[63,217,165,25],[151,197,146,23],[164,192,141,22],[168,185,136,21]],blue,body,{bottom:false});
  // Inward wall visible beneath the casting in the service position.
  casting([[58,213,159,22],[151,187,137,19],[162,181,131,18]],baseBlue,body,{top:true,bottom:false});
  face([[-49,84,80.4],[49,84,80.4],[49,124,76.1],[-49,124,76.1]],ProbeGeometry.norm([0,.106,1]),print,body,uv(1,1,344,126));
  for(const side of [-1,1])for(let i=0;i<6;i++){
    const z=(i-2.5)*11;
    const v=[[side*98.7,163,z-2.9],[side*102.3,128,z-1.4],[side*102.3,128,z+1.4],[side*98.7,163,z+2.9]];
    face(v,[side,0,0],baseBlue,body);
    face([v[0],v[1],[side*100.8,119,z],[side*96.9,164,z-3.5]],ProbeGeometry.norm([side,.12,.55]),blue,body);
  }
  for(const x of [-103,103])for(const z of [-74,74])screw(x,55.2,z,base);
  casting([[167,190,139,20],[169,191,139,21]],rubber,lid);
  casting([[168,193,141,22],[170,195,143,22],[175,194,142,23],[186,188,137,25],
    [191,183,131,26],[194,176,124,25],[196,163,111,24]],teal,lid);
  face([[-45,196.15,24],[45,196.15,24],[45,196.15,-24],[-45,196.15,-24]],[0,1,0],print,lid,uv(4,152,498,208));
  // The installation always uses this assembled exterior. No moving internals are rasterised at pond scale.
  const installedVertexCount=vertices.length,installedIndexCount=triangles.length;
  casting([[162,131,91,9],[168.5,132,92,9],[169,129,89,9]],foam,filter);
  face([[-59,169.1,38],[59,169.1,38],[59,169.1,-38],[-59,169.1,-38]],[0,1,0],print,filter,uv(514,2,508,506));
  cylinder([[0,4],[.2,4],[.2,0]],[0,169.2,0],'y',iron,filter);
  // Grille in the filter seat is exposed when the foam lifts.
  casting([[167.8,140,100,10],[169,140,100,10]],baseBlue,body);
  for(let x=-51;x<=51;x+=8)for(const z of [-17,17])block(x,169.3,z,3,.5,20,iron,body);
  casting([[58,172,116,12],[61,174,118,12]],iron,drive);
  for(const z of [-25,25]){
    block(0,93,z,61,45,32,iron,drive);
    for(const x of [-20,20])block(x,94,z,6,48,35,bone,drive);
    block(0,94,z,34,44,34,copper,drive);
    for(let x=-15;x<=15;x+=2.4)block(x,94,z,.55,45,35,brass,drive);
    block(0,119,z,56,4,38,steel,drive);
    for(const x of [-21,21])screw(x,121,z,drive);
  }
  block(0,96,0,94,16,11,iron,drive);
  for(const side of [-1,1]){
    function axial(x,profile,mat,id){
      const rows=profile.map(([y,r])=>[y*side,r]);
      if(side<0)rows.reverse();
      cylinder(rows,[x*side,93,0],'x',mat,id);
    }
    axial(41,[[0,0],[0,7],[9,7],[10,0]],steel,drive);
    axial(49,[[0,0],[0,24],[1,29],[3,31],[6,30],[7,24],[5.7,19],[4,13],[6,7],[6,0]],rubber,membrane);
    axial(49,[[6.2,0],[6.2,6.3],[7.5,6.3],[8,0]],steel,membrane);
    axial(48,[[0,30],[0,33],[2,34],[4,33],[4,30]],bone,membrane);
    axial(57,[[0,28],[0,32],[4,32],[6,29],[14,27],[18,21],[18,0]],iron,chamber);
    for(const z of [-11,11])axialValve(side,z);
    for(const y of [70,116])for(const z of [-22,22]){
      cylinder([[0,2.4],[4,2.8],[5,0]],[side*66,y,z],'x',steel,chamber,12);
    }
    sweep([[side*71,91,-13],[side*78,87,-18],[side*83,77,-22],[side*83,65,-22]],4,rubber,chamber,12);
  }
  function axialValve(side,z){
    const center=[side*58,93,z];
    cylinder([[-1.1,5.4],[-.8,6.3],[.8,6.3],[1.1,5.4]],center,'x',steel,chamber,28);
    cylinder([[-1.5,0],[-1.4,3.5],[-1,5.2],[1,5.2],[1.4,3.5],[1.5,0]],center,'x',rubber,chamber,28);
  }
  vertices.forEach(v=>{v.spread=separation(v.part,v.pos).map(n=>n*studioScale);});
  return {vertices,triangles,materials,texture,textureMaterial:print,parts,partTarget,world,normal:n=>n,
    installedVertexCount,installedIndexCount,installedScale,bankMount:'plinth',focusHeight:.47,focusZoom:2.8,
    serviceParts:['filter','drive','membrane','chamber'],
    homePitch:.32,spread:true,thumbnailPhase:0,studioFraming:p=>1/(1+1.03*p),centerRise:112*studioScale,
    outletPoint:world([130,37,-21],false)};
}
Object.defineProperty(window.AoLabModels,'suc',{configurable:true,enumerable:true,get(){
  const model=buildHiblowHP80();Object.defineProperty(window.AoLabModels,'suc',{value:model,enumerable:true});return model;
}});
