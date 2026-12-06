/* SEN0708. Axial dimensions in millimetres, electrode end at y=0.
   Reference: DFRobot SEN0708_ph-sensor_dimension_V1.0 and product photographs. */
(() => {
  const TAU=2*Math.PI;
  const parts=[
    {id:'tip',label:'Điện cực thủy tinh',center:[0,12,0],zoom:4.8,angle:-.42,pitch:-.07},
    {id:'threads',label:'Ren lắp ¾″ NPT',center:[0,39,0],zoom:4.3},
    {id:'housing',label:'Thân cảm biến',center:[0,132,0],zoom:1.85},
    {id:'socket',label:'Giắc nối 4 chân',center:[9,221,1],zoom:3.1,angle:1.95,pitch:.35},
    {id:'lead',label:'Cáp nguồn và RS485',center:[0,248,0],zoom:3.2}
  ];
  const materials=[
    // diffuse RGB, studio reflection, gloss exponent
    [34,36,38,41,24], [22,23,26,32,27], [31,33,36,54,40],
    [196,85,35,39,25], [35,103,169,147,39], [203,204,194,46,22],
    [167,167,157,114,32], [25,26,28,22,18], [221,222,214,21,18],
    [122,124,123,62,40], [181,151,75,115,33]
  ];
  const {createMesh,pose,norm}=window.ProbeGeometry;
  const placement=pose(parts,[-3,142,0],.0157,.0068,.19);
  // The detachable cable moves away from the socket when inspecting the contacts.
  function offset(p){const s=1-p;return [s*s*33,26*s,5*s];}

  const {vertices,triangles,vertex,strip,surface,thread,sweep}=createMesh();
  // Slotted nose guard. Rounded slot ends expose the blue glass bulb from the side.
  surface([[21,8.3],[29,8.3],[32,12.7],[34,13.1]],0,0);
  for(let j=0;j<4;j++){
    const mid=j*TAU/4+.75, start=mid-.48,end=mid+.48;
    const profile=[[1,10.8],[.55,11.6],[1.4,12.3],[4,12.8],[26,12.9],[29.6,13.1],[34,13.1]];
    surface(profile,0,0,{start,end,n:14});
    surface([[34,10.8],[1,10.8]],1,0,{start,end,n:14});
    for(const a of [start,end]){
      const co=Math.cos(a),si=Math.sin(a),sign=a===end?1:-1;
      const rows=[[],[]];
      for(const [y,r] of profile){
        for(const [i,rr] of [10.8,r].entries())rows[i].push(vertex([co*rr,y,si*rr],[-si*sign,0,co*sign],0,0));
      }
      strip(...rows);
    }
  }
  const glass=Array.from({length:18},(_,i)=>{
    const a=i*Math.PI/34;
    return [9.3-4.25*Math.cos(a),Math.max(.025,4.0*Math.sin(a))];
  });
  surface([...glass,[12.3,4],[14,3.7],[17.2,3.1],[22,3.1]],4,0,{center:[0,0,1]});
  surface([[16,3.1],[16.4,3.5],[23.5,3.5],[24.2,4.1]],5,0,{center:[0,0,1]});
  thread(32,46.4,12.1,1.82,1);
  surface([[45.6,12.6],[46.2,13.7],[47,14.25],[48.4,14.25],[49,13.95]],3,1);
  surface([[48.5,13.15],[49.2,14.0],[65,14],[65.7,14.7],[66.6,15],[190.0,15],[191.3,14.4],[191.8,12.0]],0,2);
  // Flat wrench lands and the narrow identification band wrap the same housing.
  surface([[48.8,13.65],[50,14.6],[63,14.6],[64,14]],0,2,{n:8});
  const printUV=(a,y)=>[1-a/TAU,(y-159)/24];
  surface([[159,15.03],[183,15.03]],8,2,{uv:printUV});
  surface([[87.6,15.04],[88,15.04]],9,2);
  thread(191.5,211.5,12.0,1.81,3);
  surface([[210.6,11.9],[212,11.8],[213,8.1],[219.8,8.1],[220.3,7.7],[220.3,6.6],[211.9,6.6],[211.9,0]],1,3);
  for(const x of [-2.5,2.5])for(const z of [-2.5,2.5])
    surface([[212,.78],[217.9,.78],[218.65,.49],[218.8,.04]],6,3,{center:[x,0,z],n:16});
  // Cross key between the four metal pins. It is visible with the cable unplugged.
  function keyWall(quarterTurn){
    const outline=[[-6.5,-.36],[6.5,-.36],[6.5,.36],[-6.5,.36]];
    for(let i=0;i<4;i++){
      const a=outline[i],b=outline[(i+1)%4];
      const pt=([x,z],y)=>quarterTurn?[z,y,-x]:[x,y,z];
      const n=norm(pt([b[1]-a[1],a[0]-b[0]],0));
      strip([vertex(pt(a,212),n,1,3),vertex(pt(b,212),n,1,3)],[vertex(pt(a,217),n,1,3),vertex(pt(b,217),n,1,3)]);
    }
    const top=outline.map(p=>vertex(quarterTurn?[p[1],217,-p[0]]:[p[0],217,p[1]],[0,1,0],2,3));triangles.push(top[0],top[1],top[2],top[0],top[2],top[3]);
  }
  keyWall(false);keyWall(true);
  surface([[215,0],[215,7.8],[212.6,7.8]],7,4);
  for(const x of [-2.5,2.5])for(const z of [-2.5,2.5])
    surface([[214.8,1.5],[214.7,1.32],[214.7,.95],[215,.92]],1,4,{center:[x,0,z],n:18});
  surface([[212.6,7.8],[212.6,10.3],[214.1,11],[227.1,11],[228.8,9.4],[229,7.7]],1,4,{n:96,rib:.65});
  surface([[228.7,8.2],[229.8,9.0],[241.2,9.0],[242,8.3],[243.6,7.1],[252.8,7.1],[253.2,8],[254.2,8],[255,7.1],[263,7],[265.5,6.15],[266,4.6],[266,2.8]],7,4);
  const cableEnd=306;
  function cable(){
    const points=[];
    for(let i=0;i<=24;i++){const t=i/24;points.push([4*t*t,265+t*(cableEnd-265),-7*t*t]);}
    sweep(points,2.85,7,4);
  }
  cable();
  window.AoLabModels.ph={vertices,triangles,materials,parts,...placement,offset,movingPart:4,textureMaterial:8,focusHeight:.72,focusZoom:6.4,leadEnd:placement.world([4,cableEnd,-7],false),
    texture(){
      const c=document.createElement('canvas');c.width=640;c.height=192;
      const g=c.getContext('2d');g.fillStyle='#dadbd3';g.fillRect(0,0,640,192);
      for(const x of [75,395]){g.save();g.translate(x,20);g.fillStyle='#263136';
        g.font='bold 28px sans-serif';g.fillText('pH  /  RS485',0,31);
        g.font='18px monospace';g.fillText('SEN0708',0,60);
        g.fillRect(0,73,165,2);g.font='15px monospace';
        g.fillText('10–30 V DC',0,99);g.fillText('MODBUS RTU',0,123);g.fillText('IP68',0,147);g.restore();}
      return g.getImageData(0,0,640,192);
    }};
})();
