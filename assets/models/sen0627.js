/* DFRobot SEN0627. Millimetres along the acoustic axis, from the horn lip
   towards the cable. Profiles follow the assembled view in drawing V1.0. */
(() => {
  const {createMesh,pose}=window.ProbeGeometry;
  const {vertices,triangles,surface,thread,sweep,vertex,strip}=createMesh();
  const parts=[
    {id:'face',label:'Mặt phát và thu siêu âm',center:[0,31,0],zoom:2.25,angle:.14,pitch:.15},
    {id:'horn',label:'Loa hướng âm',center:[0,17,0],zoom:1.65,angle:.96,pitch:.36},
    {id:'body',label:'Thân cảm biến',center:[0,47.6,0],zoom:2.05,angle:1.45,pitch:.32},
    {id:'mount',label:'Ren lắp ¾″–14 NPS',center:[0,62,0],zoom:2.7,angle:1.92,pitch:.25},
    {id:'nut',label:'Đai ốc hãm',center:[0,56,0],zoom:2.1,angle:1.54,pitch:.24},
    {id:'seal',label:'Mặt sau bịt kín',center:[0,65,0],zoom:2.65,angle:2.95,pitch:-.18},
    {id:'loom',label:'Bó dây tín hiệu',center:[27,96,2],zoom:1.9,angle:.78,pitch:.35},
    {id:'plug',label:'Giắc bốn chân',center:[46,26,2],zoom:4.7,angle:.25,pitch:.18}
  ];
  const placement=pose(parts,[16,42,0],.038,.0095,0,[-.05,-.10,-.994]);
  const materials=[
    [124,126,127,37,29], [98,100,102,31,26], [119,120,122,47,34],
    [100,101,101,25,24], [27,27,27,26,31], [205,207,203,52,31],
    [36,37,39,112,45], [137,47,48,33,29], [38,38,39,26,24],
    [192,157,58,30,23], [215,211,196,30,23], [39,40,40,37,26],
    [157,157,145,92,40]
  ];
  const TAU=2*Math.PI;
  // The same atlas carries the satin diaphragm and a small identification label.
  const diskRows=[];
  for(const r of [0,11.50,11.92]){
    const row=[];
    for(let j=0;j<=96;j++){
      const a=TAU*j/96,x=r*Math.cos(a),z=r*Math.sin(a);
      row.push(vertex([x,31.15+r*.006,z],[0,-1,0],5,0,(128+x*9.8)/512,(128+z*9.8)/256));
    }
    diskRows.push(row);
  }
  strip(diskRows[0],diskRows[1]);strip(diskRows[1],diskRows[2]);
  surface([[31.25,11.91],[31.52,12.10],[31.55,12.75],[31.23,13.23]],4,0);
  surface([[31.23,13.23],[31.04,13.50],[31.04,13.85]],3,0);
  // Inside and outside of the flared horn meet at its rolled lip.
  surface([[31.04,13.85],[30.65,14.45],[24.6,15.10],[1.05,20.05],
           [.32,20.23],[0,20.75],[.04,21.24],[.47,21.70],[1.02,21.78],[1.59,21.78],
           [2.04,21.55],[22.6,18.62],[24.2,18.35]],0,1,{n:96});
  for(const y of [24.2,27.1,30]){
    const radius=18.35-(y-24.2)*.09;
    surface([[y,radius],[y+.62,radius-.42],[y+1.48,radius-.42],[y+2.18,radius+.12],[y+2.90,radius-.26]],0,1);
  }
  surface([[32.9,17.56],[33.6,17.22],[36.4,17.22],[36.9,16.97]],0,1);
  function octagon(profile,mat,part){
    for(let j=0;j<8;j++){
      const mid=(j+1)*TAU/8,begin=vertices.length;
      surface(profile,mat,part,{n:1,start:mid-Math.PI/8,end:mid+Math.PI/8});
      for(let i=begin;i<vertices.length;i++){
        const n=vertices[i].normal,r=Math.hypot(n[0],n[2]);
        vertices[i].normal=[Math.cos(mid)*r,n[1],Math.sin(mid)*r];
      }
    }
  }
  octagon([[36.8,16.96],[37.1,18.4],[37.6,18.83],[42.4,18.83],[42.9,18.40],[43.7,16.75]],0,1);
  const a0=1.42,a1=2.19;
  surface([[12,20.15],[22.25,18.72]],5,1,{n:24,start:a0,end:a1,
    uv:(a,y)=>[.515+(.477*(a1-a)/(a1-a0)),.03+.94*(y-12)/10.25]});
  octagon([[43.7,15.7],[43.7,18.49],[44.15,18.83],[50.95,18.83],[51.5,18.25],[51.5,11.75]],0,2);
  // The parallel NPS thread and locknut leave a gap for the mounting plate.
  thread(51.5,65.9,11.93,25.4/14,3,{crestRise:0});
  octagon([[53.35,13.05],[53.35,18.22],[53.72,18.83],[57.84,18.83],[58.25,18.22],[58.25,13.05]],2,4);
  surface([[65.3,11.76],[65.9,11.76],[65.9,10.68],[65.44,10.25],[64.85,10.12]],1,3);
  surface([[64.85,10.12],[64.65,9.5],[64.60,7.2],[64.88,3.5],[64.96,0]],6,5);
  // The sensor has a short four-colour pigtail. DFRobot supplies a separate
  // four-pin mating cable; its signal colours are documented in the inspector.
  for(let i=0;i<4;i++){
    const lane=(i-1.5)*1.34,points=[];
    for(let k=0;k<=16;k++){
      const t=k/16;
      points.push([lane+2*t*t,64.65+17.35*t,2]);
    }
    for(let k=1;k<=32;k++){
      const a=Math.PI*k/32;
      points.push([24-(22-lane)*Math.cos(a),82+(22-lane)*Math.sin(a),2]);
    }
    points.push([46-lane,58,2],[46-lane,32,2]);
    sweep(points,.66,7+i,6,12);
  }
  // Plug opens towards the front. Side walls and dividers form four real sockets.
  function block(x0,x1,y0,y1,z0,z1,mat){
    const corners=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],
                   [x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]];
    const faces=[[[0,1,2,3],[0,0,-1]],[[4,7,6,5],[0,0,1]],[[0,3,7,4],[-1,0,0]],
                 [[1,5,6,2],[1,0,0]],[[0,4,5,1],[0,-1,0]],[[3,2,6,7],[0,1,0]]];
    for(const [face,normal] of faces){
      const [a,b,c,d]=face.map(i=>vertex(corners[i],normal,mat,7));
      triangles.push(a,b,c,a,c,d);
    }
  }
  block(41.40,50.60,26.7,32.5,-.30,4.30,11);
  block(41.40,50.60,21.3,26.7,-.30,.32,11);
  block(41.40,50.60,21.3,26.7,3.68,4.30,11);
  for(let i=0;i<=4;i++)block(41.40+i*2.17,41.92+i*2.17,21.3,26.7,.32,3.68,11);
  for(let i=0;i<4;i++)block(42.33+i*2.17,43.13+i*2.17,24.8,26.7,1.5,2.47,12);
  block(43.2,48.8,26.2,30.1,4.28,4.87,11);
  let printMap;
  function texture(){
    if(printMap)return printMap;
    const c=document.createElement('canvas');c.width=512;c.height=256;
    const g=c.getContext('2d'),metal=g.createImageData(256,256);
    for(let y=0;y<256;y++)for(let x=0;x<256;x++){
      const dx=x-128,dy=y-128,r=Math.hypot(dx,dy),a=Math.atan2(dy,dx);
      const tone=181+13*Math.cos(2*a-.7)+4*Math.cos(4.3*r)+2*Math.cos(7*r+Math.sin(a));
      const i=4*(y*256+x);metal.data.set([tone,tone+1,tone,255],i);
    }
    g.putImageData(metal,0,0);g.fillStyle='#deded4';g.fillRect(256,0,256,256);
    g.fillStyle='#33383a';g.font='bold 41px sans-serif';g.fillText('DYP-A07',269,91);
    g.fillRect(270,113,222,3);g.font='29px monospace';g.fillText('SEN0627',270,165);
    printMap=g.getImageData(0,0,512,256);return printMap;
  }
  window.AoLabModels.muc={vertices,triangles,materials,parts,...placement,texture,textureMaterial:5,
    referenceHeightCm:200,beamAngleDeg:15,bracketHeight:52.4*placement.installedScale,
    leadEnd:placement.world([46,21.3,2],false),focusHeight:31*placement.installedScale,focusZoom:8.3};
})();
