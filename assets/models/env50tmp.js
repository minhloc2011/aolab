/* Atlas Scientific ENV-50-TMP, Gen 2, four tinned leads.
   Axial profile from pages 3–4 of the manufacturer's Industrial PT-1000 drawing.
   The catalogue folds a shortened cable back to show both ends. In the pond the
   same cable exits vertically and continues to the RTD input on the bank. */
(() => {
  const {createMesh,pose}=window.ProbeGeometry;
  const {vertices,triangles,surface,thread,sweep}=createMesh();
  const parts=[
    {id:'tip',label:'Mũi đo inox 304',center:[0,11,0],zoom:4.4,angle:.42},
    {id:'threads',label:'Ren lắp ¾″ NPT',center:[0,25,0],zoom:3.1},
    {id:'housing',label:'Thân Delrin',center:[0,68,0],zoom:1.85,angle:.63},
    {id:'lead',label:'Cổ cáp và dây dẫn',center:[0,118,0],zoom:2.45},
    {id:'terminals',label:'Bốn đầu dây tráng thiếc',center:[40,52,3],zoom:2.8,angle:.63,pitch:.42}
  ];
  const placement=pose(parts,[18,78,0],.029,.0068,.20);
  // Diffuse RGB, reflected-light intensity and specular exponent.
  const materials=[
    [157,169,172,160,18], [30,31,33,24,24], [40,41,43,45,28],
    [43,44,46,39,27], [32,33,36,30,28], [68,71,73,34,22],
    [18,123,178,39,28], [140,84,52,32,25], [30,32,34,31,28],
    [222,224,218,44,29], [173,180,179,140,30], [43,44,46,39,27]
  ];
  // The sealed 6 mm tube has a rounded, polished end and an integral shoulder.
  surface([[0,0],[.18,1.1],[.56,2.05],[1.1,2.68],[1.8,2.95],[2.4,3],[18,3]],0,0);
  surface([[18,3],[18,11.43],[18.7,11.9]],1,1);
  thread(18.25,33.0,11.65,1.814,1,{taper:.45});
  surface([[32.3,12.1],[33,12.75],[34.2,12.75],[35,13.55],[36,13.85],
           [99,13.85],[101.1,13.55],[103.1,12.65],[104.6,11.10],[105.4,9.4],[105.6,6.7]],3,2);
  surface([[39,13.87],[98,13.87]],11,2,{uv:(a,y)=>[1-a/(2*Math.PI),(y-39)/59]});
  surface([[105.4,6.65],[106.1,6.65],[106.6,6.15],[106.6,4.6],[117.75,3.05],[118,2.95],[118,2.15]],4,3);

  // The short straight section is common to both installations.
  surface([[118,2.15],[132,2.15]],5,3);
  const leadEnd=placement.world([0,132,0],false);
  const installedIndexCount=triangles.length;
  const installedVertexCount=vertices.length;
  const points=[];
  for(let i=0;i<=36;i++){
    const a=i*Math.PI/36;
    points.push([20*(1-Math.cos(a)),132+20*Math.sin(a),3*i/36]);
  }
  points.push([40,92,3],[40,82,3]);
  sweep(points,2.15,5,3);
  surface([[77,1.35],[78,2.35],[81,2.4],[86,2.25],[87,2.15]],4,4,{center:[40,0,3]});
  for(let j=0;j<4;j++){
    const lane=j-1.5, endY=42+Math.abs(lane)*2, endX=40+lane*5.1;
    const nodes=Array.from({length:13},(_,i)=>{
      const t=i/12;
      return [40+lane*(.59+4.51*t**1.2),78+(endY-78)*t,3+lane*.45];
    });
    sweep(nodes,.61,6+j,4,16);
    const end=nodes[nodes.length-1],bare=[endX+lane*.76,endY-5, end[2]];
    sweep([end,bare],.34,10,4,14);
    surface([[bare[1],0],[bare[1],.34]],10,4,{center:[bare[0],0,bare[2]],n:14});
  }
  function texture(){
    const c=document.createElement('canvas');c.width=1024;c.height=768;
    const g=c.getContext('2d');g.fillStyle='#2b2c2e';g.fillRect(0,0,c.width,c.height);
    g.fillStyle='#b8b9b6';
    g.save();g.translate(760,701);g.rotate(-Math.PI/2);
    g.font='42px Arial, sans-serif';g.fillText('Atlas Scientific',0,-64);
    g.font='bold 74px Arial, sans-serif';g.fillText('Industrial Temp',0,13);
    g.font='bold 31px Arial, sans-serif';g.fillText('(PT-1000)',0,61);
    g.restore();
    return g.getImageData(0,0,c.width,c.height);
  }
  window.AoLabModels.nhiet={vertices,triangles,materials,parts,...placement,leadEnd,texture,textureMaterial:11,
    installedVertexCount,installedIndexCount,focusHeight:.27,focusZoom:9.2};
})();
