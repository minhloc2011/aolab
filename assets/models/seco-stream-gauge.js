// Metric SECO stream staff. Dimensions in mm, Y measured from the zero graduation.
function buildStreamStaff(){
  const {vertex,vertices,triangles,surface}=ProbeGeometry.createMesh();
  const section=1220,halfWidth=50.8,height=2*section,thickness=3.175;
  const studioScale=.00106,installedScale=.73/1700;
  const materials=[[166,173,162,16,32],[240,241,230,8,24],[120,135,129,46,54],
    [178,190,185,75,62],[50,61,59,8,30],[125,134,124,12,18],[228,233,221,8,24],[194,98,43,10,32]];
  const parts=Array.from({length:245},(_,cm)=>({
    id:'cm-'+cm,cm,label:'Vạch '+cm+' cm',center:[0,cm*10,thickness],zoom:8,angle:.09,pitch:.09
  }));
  function part(id,label,center,zoom,angle=.32,pitch=.18){
    return parts.push({id,label,center,zoom,angle,pitch})-1;
  }
  const lower=part('lower','Tấm 99051 · 0–122 cm',[0,600,2],2.4);
  const upper=part('upper','Tấm 99052 · 122–244 cm',[0,1820,2],2.4);
  const joint=part('joint','Mối nối tại 122 cm',[0,section,4],8,.17,.11);
  const fixing=part('fixing','Vít và vòng đệm inox',[-15,1060,6],9,.46,.22);
  const post=part('post','Giá đỡ và chân đế',[0,35,-35],4,1.0,.45);
  function quad(q,n,mat,id,uv=[]){
    const p=q.map((v,i)=>vertex(v,n,mat,id,...(uv[i]||[])));
    triangles.push(p[0],p[1],p[2],p[0],p[2],p[3]);
  }
  function box(x,y,z,w,h,d,mat,id){
    const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2,t=y+h;
    quad([[a,y,r],[b,y,r],[b,t,r],[a,t,r]],[0,0,1],mat,id);
    quad([[b,y,l],[a,y,l],[a,t,l],[b,t,l]],[0,0,-1],mat,id);
    quad([[a,y,l],[a,y,r],[a,t,r],[a,t,l]],[-1,0,0],mat,id);
    quad([[b,y,r],[b,y,l],[b,t,l],[b,t,r]],[1,0,0],mat,id);
    quad([[a,t,r],[b,t,r],[b,t,l],[a,t,l]],[0,1,0],mat,id);
    quad([[a,y,l],[b,y,l],[b,y,r],[a,y,r]],[0,-1,0],mat,id);
  }
  // Two texture columns keep all centimetre transitions sharp within a 2048px texture.
  let artwork,ink;
  const column=256,rows=2048;
  function labels(){
    if(artwork)return artwork;
    artwork=document.createElement('canvas');artwork.width=2*column;artwork.height=rows;
    const g=artwork.getContext('2d');
    for(let s=0;s<2;s++){
      g.save();g.beginPath();g.rect(s*column,0,column,rows);g.clip();
      g.translate(s*column,0);g.scale(column/(2*halfWidth),rows/section);
      g.fillStyle='#f5f5e9';g.fillRect(0,0,2*halfWidth,section);
      const py=mm=>(s+1)*section-mm;
      for(let cm=0;cm<=244;cm+=2){
        const y=py(cm*10),major=cm%10===0;
        g.fillStyle='#202723';g.beginPath();
        g.moveTo(major?39:57,y);g.lineTo(100,y);g.lineTo(100,y-10);g.lineTo(major?34:57,y-10);g.closePath();g.fill();
        if(major){
          const metre=cm%100===0;
          g.font='bold '+(metre?42:23)+'px Arial';g.textAlign='center';g.textBaseline='middle';
          g.fillText(String(metre?cm/100:cm%100),17,y-4);
        }
      }
      g.restore();
    }
    ink=g.getImageData(0,0,artwork.width,rows);
    return artwork;
  }
  const front=thickness+.08;
  for(let s=0;s<2;s++){
    const base=s*section,id=s?upper:lower;
    box(0,base+.12,thickness/2,2*halfWidth,section-.24,thickness,1,id);
    for(let cm=base/10;cm<=(base+section)/10;cm++){
      const lo=Math.max(base+.12,cm*10-5),hi=Math.min(base+section-.12,cm*10+5);
      const v1=(lo-base)/section,v2=(hi-base)/section,x1=(s+.001)/2,x2=(s+.999)/2;
      quad([[-halfWidth,lo,front],[halfWidth,lo,front],[halfWidth,hi,front],[-halfWidth,hi,front]],[0,0,1],6,cm,
        [[x1,v1],[x2,v1],[x2,v2],[x1,v2]]);
    }
  }
  // Backing channel and ballasted foot are installation accessories. The liner stays intact.
  box(0,-6,-19,74,2451,6,2,post);
  for(const x of [-34,34])box(x,-6,-35,6,2451,30,2,post);
  for(const mm of [20,610,section-18,section+18,1830,height-20])box(0,mm-9,-8,75,18,16,2,mm===section-18||mm===section+18?joint:post);
  box(0,-28,-32,280,23,210,5,post);box(0,-32,-32,286,5,216,4,post);
  for(const x of [-25,25])box(x,-5,-30,7,75,46,2,post);
  for(const base of [0,section])for(const mm of [30,195,380,560,730,1060,1190]){
    const x=-15,y=base+mm,start=vertices.length;
    surface([[front,5.1],[front+.7,5.2],[front+1,4.8],[front+1,3.7],[front+2.8,3.5],[front+3,2.7],[front+3,0]],3,fixing,{n:20});
    for(let i=start;i<vertices.length;i++){
      const v=vertices[i],[a,b,c]=v.pos,[nx,ny,nz]=v.normal;v.pos=[x+a,y-c,b];v.normal=[nx,-nz,ny];
    }
    box(x,y-.45,front+3.06,4.2,.9,.1,4,fixing);
    box(x,y-2.0,front+3.07,.85,4,.1,4,fixing);
  }
  const installedVertexCount=vertices.length,installedIndexCount=triangles.length;
  const cursor=part('cursor','Vạch quan sát',[63,0,4],8);
  const pointer=[[54,0,4],[78,7,4],[78,-7,4]].map(v=>vertex(v,[0,0,1],7,cursor));
  triangles.push(...pointer);
  const world=([x,y,z],studio)=>studio?[x*studioScale,(y-height/2)*studioScale,z*studioScale]:[x*installedScale,y*installedScale,z*installedScale];
  function markTarget(cm){
    const p=parts[Math.min(244,Math.max(0,Math.round(cm)))];
    return {...p,point:world(p.center,true)};
  }
  // The inset uses the very same print as the mesh. Stitch at the real 1.22 m join.
  function drawDetail(canvas,cm,wet){
    if(!canvas)return;
    const key=cm+'/'+wet;if(canvas.dataset.reading===key)return;canvas.dataset.reading=key;
    const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
    const px=12,markY=h*.50,faceWidth=101.6*px/10,left=(w-faceWidth)/2;
    g.fillStyle='#f2f3eb';g.fillRect(0,0,w,h);
    for(let s=0;s<2;s++){
      const top=markY+(cm-(s+1)*122)*px;
      g.drawImage(labels(),s*column,0,column,rows,left,top,faceWidth,122*px);
    }
    g.strokeStyle='#bbc2b5';g.strokeRect(left,markY+(cm-244)*px,faceWidth,244*px);
    const seam=markY+(cm-122)*px;
    if(seam>=0&&seam<=h){g.fillStyle='#87918a';g.fillRect(left,seam-.5,faceWidth,1);}
    if(wet&&cm>0){g.fillStyle='rgba(66,167,163,.29)';g.fillRect(0,markY,w,h-markY);}
    g.strokeStyle=wet?'#217b7c':'#bb6432';g.lineWidth=1.6;
    g.beginPath();g.moveTo(left+faceWidth+(wet?-faceWidth:2),markY);g.lineTo(w-8,markY);g.stroke();
    if(wet){g.beginPath();g.moveTo(8,markY);g.lineTo(left,markY);g.stroke();}
  }
  return {vertices,triangles,parts,materials,world,normal:n=>n,texture(){labels();return ink;},textureMaterial:6,
    installedVertexCount,installedIndexCount,thumbnailPhase:120/244,movingPart:cursor,offset:p=>[0,height*p,0],
    installedScale,bankMount:'staff',focusHeight:.92,focusZoom:8,homePitch:.13,homeAngle:.26,
    markTarget,drawDetail,partTarget(id){const p=parts.find(p=>p.id===id);return p&&{...p,point:world(p.center,true)};}};
}
Object.defineProperty(window.AoLabModels,'thuoc',{enumerable:true,configurable:true,get(){
  const model=buildStreamStaff();Object.defineProperty(window.AoLabModels,'thuoc',{value:model,enumerable:true});return model;
}});
