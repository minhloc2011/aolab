/* DFRobot SEN0680 freshwater DO probe. Millimetres from the sensing face,
   following DFRobot dimension drawing V1.1 and photographs of the supplied cable. */
(() => {
  const {createMesh,pose}=window.ProbeGeometry;
  const {vertices,triangles,surface,thread,sweep}=createMesh();
  const parts=[
    {id:'film',label:'Màng huỳnh quang',center:[0,1,0],zoom:4.5,angle:-.34,pitch:-.14},
    {id:'nose',label:'Đầu đo inox',center:[0,24,0],zoom:2.9,angle:.15,pitch:.18},
    {id:'housing',label:'Thân đầu dò',center:[0,95,0],zoom:1.64,angle:.63},
    {id:'threads',label:'Ren lắp ¾″ NPT',center:[0,162.5,0],zoom:3.5,angle:.63},
    {id:'plug',label:'Giắc nối cáp',center:[0,187,0],zoom:3.2,angle:.83,pitch:.31},
    {id:'lead',label:'Cổ cáp và dây dẫn',center:[0,222,0],zoom:2.5,angle:.49},
    {id:'wires',label:'Bốn đầu dây về trạm',center:[48,124,2],zoom:2.95,angle:.53,pitch:.32},
    {id:'cover',label:'Chụp cao su bảo quản',center:[40,12,2],zoom:3.0,angle:1.94,pitch:.53}
  ];
  const placement=pose(parts,[15,116,0],.0174,.0068,.98);
  const materials=[
    [43,44,45,38,25], [28,29,30,36,33], [46,47,48,55,32],
    [159,168,170,145,20], [48,45,50,27,20], [86,92,93,91,31],
    [30,32,33,23,21], [39,40,42,64,18], [203,202,192,24,21],
    [160,100,59,34,23], [34,35,37,30,25], [208,172,65,28,21],
    [51,106,157,33,25], [165,170,166,106,27], [184,182,167,19,17]
  ];
  // Exposed optical window, recessed from the machined lip at the Ø22 mm end.
  surface([[.62,0],[.62,6.75],[.40,7.08]],4,0);
  surface([[.40,7.08],[.28,7.45],[.18,8.0]],6,0);
  surface([[.18,8.0],[0,8.45],[0,10.30],[.70,11],[10.80,11]],3,0);
  surface([[10.80,11],[11,11],[11,13.70],[11.55,14.62],[12.4,15],
           [37.75,15],[38.12,14.87]],3,1);
  surface([[38.12,14.87],[38.40,14.68],[38.75,14.88]],5,1);
  // The white identification band replaces this section of barrel surface.
  surface([[38.75,14.88],[39.08,15],[125,15]],0,2);
  surface([[125,15],[147,15]],8,2,{uv:(a,y)=>[1-a/(2*Math.PI),(y-125)/22]});
  surface([[147,15],[154.42,15],[155,14.55],[155,12.40]],0,2);
  thread(155,170,12.45,1.814,3,{taper:-.45});
  surface([[169.4,12.02],[170,12.02],[170,7.95],[173.6,7.95]],1,3);
  // Assembled four-pole connector with grip flats, locking ring and strain relief.
  surface([[172.2,7.8],[172.2,8.7],[173.0,9.0],[177,9],[177.3,8.5]],2,4,{n:12});
  surface([[176.5,8.45],[177.2,9.65],[178.3,10.40],[189.8,10.40],
           [191.1,9.65],[191.3,8.1]],1,4,{n:96,rib:.74});
  surface([[191.1,8.15],[192.2,8.35],[199.7,8.35],[200.4,7.40]],2,4,{n:12});
  surface([[199.8,7.4],[200.6,7.9],[201.4,7.9],[201.8,7.40],[207.8,7.40],
           [208.1,7.9],[209.2,7.9],[209.7,7.25],[218.0,7.25],[220.0,6.8],
           [221.4,5.6],[222.0,4.1],[222.0,2.8]],6,5);
  surface([[222,2.8],[235,2.8]],6,5);
  const leadEnd=placement.world([0,235,0],false);
  const installedIndexCount=triangles.length,installedVertexCount=vertices.length;

  // The course continues the cable to its station. Only the catalogue folds the
  // short display section back and lays the removed shipping cover alongside it.
  const bend=[];
  for(let i=0;i<=32;i++){
    const t=i/32,a=t*Math.PI;
    bend.push([24*(1-Math.cos(a)),235+24*Math.sin(a),2*t]);
  }
  bend.push([48,182,2],[48,153,2]);
  sweep(bend,2.8,6,5);
  surface([[149.8,1.85],[150,2.6],[151,3.05],[156,3.05],[157,2.80]],14,6,{center:[48,0,2]});
  for(let i=0;i<4;i++){
    const lane=i-1.5,endY=109+2*Math.abs(lane);
    const wire=Array.from({length:13},(_,j)=>{
      const t=j/12;
      return [48+lane*(.68+5.35*t*t),150+(endY-150)*t,2+lane*.60];
    });
    sweep(wire,.73,9+i,6,16);
    const end=wire[wire.length-1];
    sweep([end,[end[0]+lane*.73,endY-4.2,end[2]]],.39,13,6,14);
  }
  const coverCenter=[40,0,2];
  surface([[-8,0],[-7.8,6.5],[-6.6,10.6],[-4.2,13.5],[-.8,15.1],
           [3.4,15.55],[26.5,15.55],[28,15.8],[29.3,15.6],[29.7,14.9],
           [29.7,14.45],[28.9,14.2],[3.1,14.2],[.3,13.0],[-2,11.8],[-2,0]],7,7,{center:coverCenter});
  surface([[-1.9,12],[-.65,12],[-.65,0]],6,7,{center:coverCenter});

  function texture(){
    const c=document.createElement('canvas');c.width=768;c.height=192;
    const g=c.getContext('2d');g.fillStyle='#e1e1d8';g.fillRect(0,0,c.width,c.height);
    g.fillStyle='#25292a';
    for(const x of [28,412]){
      g.font='bold 30px sans-serif';g.fillText('Dissolved Oxygen',x,43);
      g.font='23px monospace';g.fillText('SEN0680   RS485',x,82);
      g.fillRect(x,94,260,2);
      g.font='17px monospace';g.fillText('Freshwater   0–20 mg/L',x,128);
      g.fillText('10–30 V DC   Modbus RTU',x,157);
    }
    return g.getImageData(0,0,c.width,c.height);
  }
  window.AoLabModels.oxy={vertices,triangles,materials,parts,...placement,leadEnd,texture,textureMaterial:8,
    installedIndexCount,installedVertexCount,focusHeight:-.37,focusZoom:8.1};
})();
