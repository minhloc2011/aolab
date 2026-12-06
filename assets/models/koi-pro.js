// SuperFish 06090191. Relative dimensions follow the installation drawing.
// The printed hopper texture represents the view through its translucent wall.
function buildKoiPro(){
  const {vertices,triangles,vertex,surface,sweep}=ProbeGeometry.createMesh();
  const materials=[[48,51,51,28,32],[79,82,80,33,26],[189,190,179,70,40],[43,48,47,12,22],[245,245,240,20,25],[132,133,125,22,32]];
  const parts=[
    ['lid','Nắp và núm xoay',[0,286,0],1.8,.58,.48,194],
    ['hopper','Phễu chứa 7 lít',[0,180,38],1.48,.53,.28,138],
    ['ring','Vòng thu cửa cấp',[0,87,0],3.3,.36,.84,44],
    ['disc','Đĩa cho viên nhỏ',[0,94,0],4.2,.48,.72,83],
    ['rotor','Rôto và cửa rải',[0,42,0],2.9,.6,-.49,0],
    ['arm','Giá treo và bản bắt vít',[-133,67,0],1.9,.61,.5,0],
    ['timer','Bộ hẹn giờ',[-159,176,2],3.2,.22,.15,0],
    ['lead','Dây và giắc nối',[-94,26,5],2.1,.32,.23,0]
  ].map(([id,label,center,zoom,angle,pitch,lift])=>({id,label,center,zoom,angle,pitch,lift}));
  const [lid,hopper,ring,disc,rotor,arm,timer,lead]=parts.map((_,i)=>i);
  function box(x,y,z,w,h,d,mat,part){
    const corners=Array.from({length:8},(_,i)=>[x+((i&1)-.5)*w,y+(((i>>1)&1)-.5)*h,z+(((i>>2)&1)-.5)*d]);
    for(const [face,n] of [[[4,5,7,6],[0,0,1]],[[1,0,2,3],[0,0,-1]],[[0,4,6,2],[-1,0,0]],[[5,1,3,7],[1,0,0]],[[6,7,3,2],[0,1,0]],[[0,1,5,4],[0,-1,0]]]){
      const ids=face.map(i=>vertex(corners[i],n,mat,part));triangles.push(ids[0],ids[1],ids[2],ids[0],ids[2],ids[3]);
    }
  }
  surface([[259,110],[261,119],[274,119],[278,115],[282,92],[286,82],[288,30],[288,0]],0,lid);
  surface([[287,26],[289,28],[302,27],[304,24],[304,0]],1,lid,{n:120,rib:1.1});
  const tank=window.AoLabModels.phieu;
  surface(tank.outer,4,hopper,{n:96,uv:(a,y)=>[a/(2*Math.PI),.5+(y-86)/178*.498]});
  surface([...tank.inside].reverse(),5,hopper);
  // Underside outlet in the housing and the pockets of the metering rotor.
  surface([[38,41],[38,56],[41,61],[80,62],[86,59],[86,49],[81,48],[39,41]],2,rotor);
  surface([[32,33],[32,40],[35,43],[40,43],[40,36],[32,33]],3,rotor);
  surface([[43,0],[43,36],[72,38],[78,34],[78,0]],1,rotor);
  surface([[76,0],[76,12],[89,10],[90,0]],2,rotor);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    surface([[47,33],[49,40],[79,42],[81,34],[47,33]],0,rotor,{start:a,end:a+.43,n:12});
    sweep([[9*Math.cos(a),82,9*Math.sin(a)],[42*Math.cos(a+.20),80,42*Math.sin(a+.20)]],3.2,1,rotor,10);
  }
  surface([[82,40],[83,56],[90,56],[92,48],[85,37],[82,40]],0,ring);
  surface([[92,6],[93,27],[96,29],[99,15],[99,6],[92,6]],2,disc);
  for(const x of [-15,15])surface([[99,2],[106,2],[106,0]],0,disc,{center:[x,0,0],n:12});
  surface([[61,62],[61,69],[84,69],[87,66],[87,62],[61,62]],0,arm,{start:.14,end:2*Math.PI-.14});
  box(-121,73,0,119,20,24,0,arm);box(-180,71,0,9,48,61,0,arm);
  for(const z of [-23,23])for(const y of [54,86])sweep([[-176,y,z],[-173,y,z]],2.7,2,arm,12);
  box(-161,178,0,70,62,16,0,timer);box(-161,179,9,59,46,2,1,timer);
  const ids=[[-189,157],[-133,157],[-133,201],[-189,201]].map(([x,y],i)=>vertex([x,y,10.4],[0,0,1],4,timer,[0,.32,.32,0][i],[0,0,.49,.49][i]));
  triangles.push(ids[0],ids[1],ids[2],ids[0],ids[2],ids[3]);
  box(-161,212,0,10,8,6,0,timer);
  sweep([[-170,147,0],[-170,113,0],[-176,91,0],[-186,74,0],[-187,54,0],[-179,44,0],[-155,44,0],[-125,46,0],[-100,47,0],[-85,38,0],[-71,20,0],[-55,17,0],[-37,31,0]],2,3,lead,12);
  sweep([[-150,147,0],[-150,129,0],[-149,111,0],[-157,95,-4],[-179,86,-8],[-193,72,-9],[-199,48,-11],[-204,41,-11],[-211,43,-13]],2,3,lead,12);
  sweep([[-126,46,0],[-106,46.7,0]],4,1,lead,16);
  function texture(){
    if(texture.data)return texture.data;
    const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');
    g.fillStyle='#bfbbb2';g.fillRect(0,0,1024,256);
    let seed=681;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(let j=0;j<40;j++)for(let i=-1;i<154;i++){
      const x=i*7+(j%2)*3+rand()*2,y=65+j*5+rand()*3;
      g.fillStyle=['#9f8266','#a6896f','#b09275','#bca389','#927b67'][Math.floor(rand()*5)];
      g.beginPath();g.ellipse(x,y,3.6,2.8,rand()*2,0,Math.PI*2);g.fill();
    }
    for(let x=0;x<1024;x++){g.fillStyle='rgba(255,255,250,'+(.12+.23*Math.pow(Math.max(0,Math.cos(x*.024)),12))+')';g.fillRect(x,0,1,256);}
    g.fillStyle='#59605f';g.fillRect(0,257,1024,255);g.fillStyle='#1d2524';g.fillRect(68,278,192,78);
    g.fillStyle='#c1ceaf';g.font='bold 52px monospace';g.textAlign='center';g.fillText('07:00',164,339);
    g.font='bold 15px sans-serif';for(const [x,s] of [[64,'DOWN'],[164,'SET'],[264,'UP']]){
      g.fillStyle='#282d2c';g.beginPath();g.ellipse(x,406,30,27,0,0,Math.PI*2);g.fill();g.fillStyle='#eeeae1';g.fillText(s,x,411);
    }
    g.font='bold italic 37px sans-serif';g.fillText('SuperFish',164,487);
    return texture.data=g.getImageData(0,0,1024,512);
  }
  const installedScale=.0062,studioScale=.0088;
  const world=([x,y,z],studio)=>studio?[(x+36)*studioScale,(y-155)*studioScale,z*studioScale]:[x*installedScale,y*installedScale,z*installedScale];
  for(const v of vertices)v.spread=[0,parts[v.part].lift*studioScale,0];
  const model={vertices,triangles,parts,materials,texture,textureMaterial:4,world,normal:n=>n,spread:true,serviceParts:['ring','disc','rotor'],
    centerRise:97*studioScale,homePitch:.24,thumbnailPhase:0,installedScale,bankMount:'feeding-post',focusHeight:.89,focusZoom:3.4,
    studioFraming:p=>1/(1+.61*p),partTarget(id,p=0){const part=parts.find(a=>a.id===id);if(!part)return null;
      const point=world(part.center,true);point[1]+=part.lift*p*studioScale;return {...part,point,zoom:part.zoom*(1+.61*p)};}};
  // Use the original mount, metering unit and cover around the live food tank.
  const pieces=new Map();
  model.feedingPiece=function(key){
    if(pieces.has(key))return pieces.get(key);
    const remap=new Map(),points=[],indices=[];
    for(const idx of triangles){
      const part=vertices[idx].part;
      if(key==='lid'?part!==lid:part===hopper||part===lid)continue;
      if(!remap.has(idx)){remap.set(idx,points.length);points.push(vertices[idx]);}
      indices.push(remap.get(idx));
    }
    const piece={...model,vertices:points,triangles:indices};
    pieces.set(key,piece);return piece;
  };
  return model;
}
Object.defineProperty(window.AoLabModels,'may-cho-an',{configurable:true,enumerable:true,get(){
  const model=buildKoiPro();Object.defineProperty(window.AoLabModels,'may-cho-an',{value:model,enumerable:true});return model;
}});
