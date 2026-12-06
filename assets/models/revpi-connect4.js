/* RevPi Connect 4 (100378) and AIO on a TH35 rail in a PCJ16148H.
   Millimetres. The front faces +Z, +Y is up, and the door pivots on its left edge. */
function buildRevPiStation(){
  const {vertices,triangles,vertex,sweep,surface}=ProbeGeometry.createMesh();
  const parts=[
    ['cabinet','Vỏ tủ Hammond', [0,395,117],1.7],
    ['door','Cửa và gioăng kín', [0,206,186],1.45],
    ['cpu','RevPi Connect 4', [-26,257,148],4.9],
    ['ph','Kênh pH · SEN0708', [-111,89,94],4.2],
    ['oxy','Kênh DO · SEN0680', [-47,89,94],4.2],
    ['nhiet','Kênh nhiệt · RTD1', [9,250,145],5.7],
    ['muc','Kênh mực · UART', [103,239,107],5.0],
    ['power','Nguồn và cầu đấu chung', [-112,267,75],3.8],
    ['lan','Ethernet về bảng theo dõi', [-34,263,152],6.2]
  ].map(([id,label,center,zoom])=>({id,label,center,zoom,angle:.54,pitch:.10}));
  const [cabinet,door,cpu,ph,oxy,heat,level,power,lan]=parts.map((_,i)=>i);
  const materials=[];
  function paint(hex,gloss=12,exponent=24){
    const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
    return materials.push([...rgb,gloss,exponent])-1;
  }
  const shell=paint('#d9dad4'),edge=paint('#babdb7'),plate=paint('#c9d1ce',35),metal=paint('#b2bbbe',82),
    rubber=paint('#353d3d'),graphite=paint('#474e4e'),dark=paint('#20292c'),orange=paint('#ed8825'),
    white=paint('#f3f0e5'),brass=paint('#b8a15f',56),green=paint('#79cb68',25),usbBlue=paint('#38629a'),
    pcb=paint('#303335'),terminal=paint('#7f8e89'),lever=paint('#df8848'),print=paint('#ffffff',3);
  const insulation={brown:paint('#94532e'),black:paint('#34383c'),yellow:paint('#ead35b'),blue:paint('#4485be'),
    white:paint('#f4f1df'),red:paint('#d75443'),green:paint('#4ba06a'),ethernet:paint('#3a7a82')};
  const normal=(p,studio)=>studio?yaw(p,.46):p;
  function yaw([x,y,z],a){return [Math.cos(a)*x+Math.sin(a)*z,y,-Math.sin(a)*x+Math.cos(a)*z];}
  const installedScale=.0032;
  const world=(p,studio)=>studio?yaw([(p[0]+141)*.00635,(p[1]-188)*.00635,(p[2]-142)*.00635],.46):
    [p[0]*installedScale,p[1]*installedScale+.46,(p[2]-90)*installedScale];
  const hingeLocal=[-177,0,185],hinge={pivot:world(hingeLocal,true),angle:-152*Math.PI/180};
  function partTarget(id,phase=1){
    const item=parts.find(p=>p.id===id);
    if(!item)return null;
    let pos=item.center;
    if(id==='door'){
      const turned=yaw(pos.map((v,i)=>v-hingeLocal[i]),phase*hinge.angle);
      pos=turned.map((v,i)=>v+hingeLocal[i]);
    }
    return {...item,point:world(pos,true)};
  }
  function routeTarget(id){
    const x={ph:-97,oxy:-74,nhiet:12,muc:68}[id];
    return {point:world([x,163,98],true),zoom:1.62,angle:.46,pitch:.025};
  }
  function quad(points,n,mat,part,uv){
    const ids=points.map((p,i)=>vertex(p,n,mat,part,...(uv?.[i]??[])));
    triangles.push(ids[0],ids[1],ids[2],ids[0],ids[2],ids[3]);
  }
  function box(x,y,z,w,h,d,mat,part){
    const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,k=z-d/2,f=z+d/2;
    quad([[l,b,f],[r,b,f],[r,t,f],[l,t,f]],[0,0,1],mat,part);
    quad([[r,b,k],[l,b,k],[l,t,k],[r,t,k]],[0,0,-1],mat,part);
    quad([[l,b,k],[l,b,f],[l,t,f],[l,t,k]],[-1,0,0],mat,part);
    quad([[r,b,f],[r,b,k],[r,t,k],[r,t,f]],[1,0,0],mat,part);
    quad([[l,t,f],[r,t,f],[r,t,k],[l,t,k]],[0,1,0],mat,part);
    quad([[l,b,k],[r,b,k],[r,b,f],[l,b,f]],[0,-1,0],mat,part);
  }
  function outline(w,h,r){
    const result=[];
    for(let side=0;side<4;side++){
      const cx=(side===0||side===3?1:-1)*(w/2-r),cy=(side<2?1:-1)*(h/2-r);
      for(let k=0;k<=4;k++){
        const a=(side+k/4)*Math.PI/2;
        result.push([cx+r*Math.cos(a),203+cy+r*Math.sin(a)]);
      }
    }
    return result;
  }
  function rim(w,h,r,z0,z1,wall,mat,part,solid=false){
    const outer=outline(w,h,r),inner=outline(w-2*wall,h-2*wall,Math.max(1,r-wall));
    const at=(q,z)=>[...q,z];
    for(let i=0;i<outer.length;i++){
      const j=(i+1)%outer.length,a=outer[i],b=outer[j],c=inner[i],d=inner[j];
      const n=ProbeGeometry.norm([b[1]-a[1],a[0]-b[0],0]);
      quad([at(a,z0),at(b,z0),at(b,z1),at(a,z1)],n,mat,part);
      quad([at(c,z1),at(d,z1),at(d,z0),at(c,z0)],n.map(v=>-v),mat,part);
      for(const [z,nz] of [[z0,-1],[z1,1]]){
        quad([at(a,z),at(b,z),at(d,z),at(c,z)],[0,0,nz],mat,part);
        if(solid)quad([[0,203,z],at(c,z),at(d,z),[0,203,z]],[0,0,nz],mat,part);
      }
    }
  }
  // All face printing uses one cached atlas, including the wiring legend inside the door.
  const tiles=[],cols=4,tw=256,th=64,atlasWidth=1024,atlasHeight=2048;
  let printMap;
  function label(x,y,z,w,h,str,part,bg='#e4e9e4',fg='#243332',back=false){
    const col=tiles.length%cols,row=Math.floor(tiles.length/cols);
    tiles.push([str,bg,fg,w/h]);
    const u0=(col*tw+1)/atlasWidth,u1=((col+1)*tw-1)/atlasWidth;
    const v0=1-((row+1)*th-1)/atlasHeight,v1=1-(row*th+1)/atlasHeight;
    const flip=back?-1:1,l=x-flip*w/2,r=x+flip*w/2;
    quad([[l,y-h/2,z],[r,y-h/2,z],[r,y+h/2,z],[l,y+h/2,z]],[0,0,flip],print,part,[[u0,v0],[u1,v0],[u1,v1],[u0,v1]]);
  }
  function texture(){
    if(printMap)return printMap;
    const canvas=document.createElement('canvas');canvas.width=atlasWidth;canvas.height=atlasHeight;
    const g=canvas.getContext('2d');
    tiles.forEach(([str,bg,fg,aspect],i)=>{
      const x=i%cols*tw,y=Math.floor(i/cols)*th;
      g.fillStyle=bg;g.fillRect(x,y,tw,th);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
      const stretch=tw/(th*aspect);
      g.save();g.translate(x+tw/2,y+th/2+1);g.scale(stretch,1);
      g.font='bold 42px sans-serif';g.fillText(str,0,0,(tw-12)/stretch);g.restore();
    });
    printMap=g.getImageData(0,0,atlasWidth,atlasHeight);
    return printMap;
  }
  function screw(x,y,z,r,part){
    const shape=[];
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5;shape.push([x+r*Math.cos(a),y+r*Math.sin(a),z]);
    }
    for(let i=0;i<10;i++)quad([[x,y,z],shape[i],shape[(i+1)%10],[x,y,z]],[0,0,1],metal,part);
    box(x,y,z+.12,r*1.35,r*.23,.2,dark,part);
  }
  function wire(points,r,mat,part){
    // Trim each corner into a quadratic bend instead of routing through a sharp right angle.
    const path=[points[0]],mix=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
    for(let i=1;i<points.length-1;i++){
      const c=points[i],a=points[i-1],b=points[i+1];
      const approach=q=>mix(c,q,Math.min(.42,8/Math.max(1,Math.hypot(...q.map((v,k)=>v-c[k])))));
      const l=approach(a),r=approach(b);path.push(l);
      for(let j=1;j<=3;j++)path.push(mix(mix(l,c,j/3),mix(c,r,j/3),j/3));
    }
    path.push(points[points.length-1]);sweep(path,r,mat,part,8);
  }
  // Outside geometry forms the low-cost, closed version drawn on the pond bank.
  rim(355,406,15,0,10,5,shell,cabinet,true);
  rim(355,406,15,9,182,5,shell,cabinet);
  rim(352,403,13,182,185,5,edge,cabinet);
  rim(354,405,14,185,198,6,shell,door,true);
  rim(337,388,15,182,185,4,rubber,door);
  for(const y of [65,341]){
    surface([[-20,0],[-20,6],[20,6],[20,0]],graphite,cabinet,{center:[-178,y,185],n:18});
    box(-169,y,187,16,19,6,edge,door);
    screw(158,y,198.3,5,door);
    box(147,y,-3,59,23,7,edge,cabinet);
  }
  label(0,265,198.3,176,29,'TRẠM QUAN TRẮC AO',door,'#244b47','#f5f1e3');
  label(0,241,198.3,176,16,'pH   /   °C   /   DO   /   cm',door);
  // Fitted wiring schedule on the INSIDE of the hinged service door.
  box(0,215,181,243,188,2,white,door);
  label(0,278,179.7,214,26,'SƠ ĐỒ ĐẤU DÂY',door,'#254942','#ffffff',true);
  for(const [i,line] of ['pH     →    X2  /  RS485 · 01','DO     →    X2  /  RS485 · 02','Pt1000     →    AIO  /  RTD1','MỨC     →    USB  /  UART','24 V DC       •       ETHERNET'].entries()){
    label(0,245-i*23,179.7,211,i===4?11:15,line,door,i===4?'#e1e7df':'#f5f2e7','#2d4844',true);
  }
  const field=[
    {id:'ph',part:ph,x:-114,tag:'pH',pins:['24V','0V','P','N'],colors:['brown','black','yellow','blue']},
    {id:'oxy',part:oxy,x:-48,tag:'DO',pins:['24V','0V','P','N'],colors:['brown','black','yellow','blue']},
    {id:'nhiet',part:heat,x:16,tag:'Pt1000',pins:['16','14','10','12'],colors:['blue','brown','black','white']},
    {id:'muc',part:level,x:82,tag:'UART',pins:['3V','G','TXD','RXD'],colors:['red','black','blue','green']}
  ];
  const glandZ=77,inlets={};
  function gland(x,part,large=false){
    const base=large?11:9;
    const opts={center:[x,0,glandZ],n:20};
    surface([[-23,4],[-23,base-2],[-19,base],[-12,base],[-10,base-2],[-4,base-2],[1,base],[5,base],[5,4]],graphite,part,opts);
    surface([[-11,base+1],[-3,base+1]],terminal,part,{...opts,n:6});
    surface([[-33,0],[-33,3.7],[-17,3.7]],rubber,part,opts);
  }
  for(const f of field){gland(f.x,f.part);inlets[f.id]=world([f.x,-33,glandZ],false);}
  gland(124,power);gland(152,lan,true);
  const installedVertexCount=vertices.length,installedIndexCount=triangles.length;
  // Backplate, rail flanges, mounting screws and engraved cabinet identification.
  box(0,202,17,322,367,8,plate,cabinet);
  for(const x of [-148,148])for(const y of [34,371])screw(x,y,21.5,4,cabinet);
  for(const y of [92,254]){
    box(0,y,27,290,35,10,metal,cabinet);
    for(const dy of [-15,15])box(0,y+dy,33,290,5,4,metal,cabinet);
    for(let x=-135;x<140;x+=21)box(x,y,32.3,13,4,.6,graphite,cabinet);
  }
  label(0,353,21.4,190,22,'TRẠM QUAN TRẮC AO',cabinet,'#305953','#f4f1e6');
  label(0,332,21.4,190,12,'RevPi Connect 4    /    100378',cabinet);
  // Face dimensions, port placement and upper X2 polarity follow the Connect 4 drawing.
  const cpuX=-23;
  function dinModule(x,w,part){
    box(x,254,83,w,96,99,white,part);
    box(x,254,137,w,94,10,orange,part);
    for(let i=0;i<8;i++)box(x,303,51+9*i,w*.73,1.7,3,graphite,part);
    for(const side of [-1,1])box(x+side*(w/2-.8),254,139,1.6,88,8,lever,part);
  }
  dinModule(cpuX,45,cpu);dinModule(10.8,22.5,heat);
  label(cpuX,287,142.3,33,7,'RevPi Connect 4',cpu,'#ed8825','#272b28');
  for(let i=0;i<3;i++)for(const x of [-42,-4])box(x,289-i*3.4,142.5,1.5,2.4,1,i===0?green:dark,cpu);
  function socket(x,y,w,h,tongue,part){
    box(x,y,143.7,w,h,3.5,metal,part);box(x,y,145.65,w-2,h-2,.6,dark,part);
    box(x,y-h*.28,146,w-3,1.5,.8,tongue,part);
  }
  for(const x of [-33,-18]){
    socket(x,268,15,16,graphite,lan);
    for(let i=0;i<8;i++)box(x-4.3+i*1.2,273.6,146.2,.55,2.1,.4,brass,lan);
  }
  for(const x of [-34,-26])socket(x,242,8,15,usbBlue,cpu);
  socket(-40,221,3.5,7,graphite,cpu);
  function terminals(x,y,count,pitch,part){
    box(x+(count-1)*pitch/2,y,140,count*pitch,7,10,graphite,part);
    for(let i=0;i<count;i++)screw(x+i*pitch,y,145.2,1.45,part);
  }
  terminals(-23,299,4,5.4,cpu);
  label(-15,293.5,142.4,22,3.4,'G   G   N   P',cpu,'#ed8825','#252b27');
  terminals(-42,208,4,5,cpu);terminals(-21,208,4,5,power);
  label(-14,214,142.4,20,3.5,'24V   0V   NC   FE',power,'#ed8825','#252b27');
  // AIO's paired 14-position columns, even pins on the left, with RTD1 on 16/14/12/10.
  label(11,291,142.3,18,6,'RevPi AIO',heat,'#ed8825','#252b27');
  box(11,254,145,18,55,7,graphite,heat);
  const rtdY=n=>231+(n/2-1)*3.5;
  for(let row=0;row<14;row++)for(const x of [6.5,15]){
    const y=231+row*3.5;
    box(x,y,149,4.8,2.8,1,dark,heat);screw(x,y,149.6,.9,heat);
  }
  for(const pin of [10,12,14,16])label(2.6,rtdY(pin),149,2.8,2.1,String(pin),heat,'#454c49','#f1eee0');
  box(-1,303.5,67,25,5,13,graphite,heat);
  terminals(3,208,4,4.5,power);
  // Short USB-A to USB-C cable and strain reliefs. The FTDI header carries data,
  // while 3V is taken from the separate side pad on the CP2102N Friend.
  box(103,248,82,45,54,8,terminal,level);
  box(103,248,90,18,31,1.8,pcb,level);
  box(103,259,93,10,7,4,metal,level);box(103,248,92,5.6,5.6,2,dark,level);
  const padX=i=>96.65+i*2.54;
  const sideY=i=>234+i*2.54;
  function pad(x,y){
    box(x,y,91.2,2.0,2.0,.55,brass,level);
    box(x,y,91.6,.85,.85,.35,dark,level);
  }
  for(let i=0;i<6;i++)pad(padX(i),234);
  for(let i=1;i<=8;i++)for(const x of [padX(0),padX(5)])pad(x,sideY(i));
  // Header viewed with USB at the top: GND, CTS, 5V, TXD, RXD, RTS.
  const uartPads=[[padX(0),sideY(7)],[padX(0),234],[padX(3),234],[padX(4),234]];
  label(99.1,sideY(7),91.1,2.6,1.3,'3V',level,'#303335','#ffffff');
  for(const [i,text] of ['G','C','5V','TX','RX','R'].entries())
    label(padX(i),236.4,91.2,2.2,1.35,text,level,'#303335','#ffffff');
  for(let i=0;i<4;i++){
    box(100,242+i*1.8,91.8,.8,1.2,.7,white,level);
    box(106,242+i*1.8,91.8,.8,1.2,.7,brass,level);
  }
  label(103,248,93.1,4.8,1.2,'CP2102N',level,'#303335','#f3edd4');
  label(103,217,86.5,43,8,'USB–UART  3V3',level);
  box(-34,242,150,6.9,12,10,rubber,level);box(103,265,93,9,10,6,rubber,level);
  wire([[-34,242,155],[-34,239,169],[-11,235,170],[43,235,162],[54,283,116],[102,283,94],[103,268,93]],2.25,rubber,level);
  // The Ethernet patch lead and 24 V DC supply have separate cable glands.
  box(-33,268,153,11,12,15,terminal,lan);
  wire([[-33,268,160],[-43,270,169],[-61,298,165],[-64,314,94],[144,314,49],[152,295,46],[152,16,71],[152,0,glandZ]],2.8,insulation.ethernet,lan);
  // Distribution positions are commoned by column. Keep individual takeoffs visible.
  function markSharedBus(start){
    for(let i=start;i<vertices.length;i++)vertices[i].bus=true;
  }
  const busX=[-132,-121,-110,-99],busY=262,busStart=vertices.length;
  for(let i=0;i<4;i++){
    box(busX[i],busY,57,10,46,46,i<2?terminal:graphite,power);
    for(let k=0;k<5;k++)screw(busX[i],244+k*8,80.3,1.6,power);
    label(busX[i],285,80.5,10,5,['24V','0V','P','N'][i],power);
  }
  markSharedBus(busStart);
  for(const [j,x] of [124,128].entries()){
    const supplyStart=vertices.length;
    const mat=j?insulation.black:insulation.brown;
    wire([[124,0,glandZ],[x,20,72],[x,38+j*4,37],[-147+j*4,38+j*4,37],[-147+j*4,266+j*4,57],[busX[j],268,80]],1.55,mat,power);
    markSharedBus(supplyStart);
    for(const [k,dest] of [[0,-21+5*j],[1,3+j*4.5]]){
      wire([[busX[j],276,80],[-86+j*4,278+k*4,87],[-84+j*4,190-k*6,109],[dest,190-k*6,128],[dest,208,146]],1.3,mat,power);
    }
  }
  const rs485Start=vertices.length;
  for(const [i,idx,pin] of [[0,1,-23],[1,2,-6.8],[2,3,-12.2]]){
    wire([[busX[idx],260,80],[-87+i*4,260+i*4,90],[-85+i*4,311+i*4,103],[pin,311+i*4,128],[pin,299,146]],1.45,[insulation.black,insulation.yellow,insulation.blue][i],power);
  }
  markSharedBus(rs485Start);
  // One feed-through terminal per field conductor. Both sides of every field
  // channel carry its pick ID, so selecting any wire opens the matching pin map.
  for(const f of field){
    label(f.x,128,40,49,11,f.tag,f.part,'#315850','#ffffff');
    wire([[f.x,0,glandZ],[f.x,23,glandZ],[f.x,33,71]],3.5,rubber,f.part);
    for(const [i,color] of f.colors.entries()){
      const pinX=f.x+(i-1.5)*10,mat=insulation[color];
      box(pinX,88,63,9.6,44,40,terminal,f.part);
      box(pinX,88,84,7.4,12,2.2,lever,f.part);
      for(const y of [73,103])screw(pinX,y,83.3,2,f.part);
      label(pinX,87,85.3,8.2,5.1,f.pins[i],f.part);
      wire([[f.x+(i-1.5)*1.45,31,71],[pinX,48+i*1.7,73],[pinX,72,84]],1.45,mat,f.part);
      let route;
      if(f.part===ph||f.part===oxy){
        const a=f.part===ph?0:1,x=-153+a*23+i*4.4;
        route=[[pinX,103,84],[pinX,139+i*4,78],[x,151+i*4+a*14,75],[x,226+a*7,74],[busX[i],244+8*a,80.6]];
      }else if(f.part===heat){
        const dest=rtdY(Number(f.pins[i])),x=35+i*4;
        route=[[pinX,103,84],[pinX,146+i*4,80],[x,164+i*4,103],[x,dest-7,146],[6.5,dest,150]];
      }else{
        const dest=uartPads[i];
        route=[[pinX,103,84],[pinX,153+i*3,76],[dest[0]-4,200+i*3,96],[dest[0],dest[1],93]];
      }
      wire(route,1.45,mat,f.part);
    }
  }
  return {vertices,triangles,materials,parts,world,normal,partTarget,routeTarget,texture,textureMaterial:print,
    sharedBusChannels:['ph','oxy'],movingPart:door,hinge,inlets,installedVertexCount,installedIndexCount,installedScale,bankMount:true,
    sinkDepth:0,focusHeight:1.13,focusZoom:4.4,homePitch:.115};
}
// Other studio pages do not need to allocate the cabinet and its wiring.
Object.defineProperty(window.AoLabModels,'tram',{configurable:true,enumerable:true,get(){
  const model=buildRevPiStation();
  Object.defineProperty(window.AoLabModels,'tram',{value:model,enumerable:true});
  return model;
}});
