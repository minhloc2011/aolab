// Hanna Combo HI98129. Local coordinates are millimetres above the probe guard.
function buildHannaCombo(){
  const {vertices,triangles,vertex,surface,strip}=ProbeGeometry.createMesh();
  const parts=[
    ['housing','Thân máy',[0,72,10],2.1],
    ['battery','Nắp khoang pin',[0,154,4],3.8,.48,.62],
    ['lcd','Màn hình LCD',[0,125,13],3.4],
    ['keys','Hai phím điều khiển',[0,103,13],4.4],
    ['ph','Điện cực pH HI73127',[-7,5,3],6.3,-.24,-.39],
    ['ec','Điện cực độ dẫn',[7,8,2],6.3,.40,-.30],
    ['temperature','Đầu đo nhiệt độ',[2,10,-7],6.5,2.87,-.34],
    ['cap','Nắp bảo vệ điện cực',[0,17,9],3.0]
  ].map(([id,label,center,zoom,angle=.13,pitch=.13])=>({id,label,center,zoom,angle,pitch}));
  const shell=0,battery=1,lcd=2,keys=3,ph=4,ec=5,temp=6,cap=7;
  const materials=[[51,52,54,38,25],[40,41,43,36,28],[68,69,72,36,32],[28,30,32,30,22],
    [115,127,122,60,30],[160,193,115,115,30],[171,181,178,110,28],[225,225,213,8,20]];
  // Rounded horizontal sections leave a flat front for the printed face and LCD.
  function section(y,w,d,r,mat,id){
    const row=[];
    for(let side=0;side<4;side++){
      const sx=side===0||side===3?1:-1,sz=side<2?1:-1;
      for(let j=0;j<=5;j++){
        const a=(side+j/5)*Math.PI/2,nx=Math.cos(a),nz=Math.sin(a);
        row.push(vertex([sx*(w-r)+r*nx,y,sz*(d-r)+r*nz],[nx,0,nz],mat,id));
      }
    }
    row.push(row[0]);return row;
  }
  function skin(profile,mat,id){
    let prev;
    for(const [y,w,d,r] of profile){
      const curr=section(y,w,d,r,mat,id);if(prev)strip(prev,curr);prev=curr;
    }
  }
  function end(y,w,d,r,mat,id,up){
    const row=section(y,w,d,r,mat,id),center=vertex([0,y,0],[0,up,0],mat,id);
    for(let j=1;j<row.length;j++)triangles.push(center,row[j-1],row[j]);
  }
  const studioScale=.016,installedScale=.0068;
  const world=([x,y,z],studio)=>studio?[(x-10)*studioScale,(y-78)*studioScale,z*studioScale]:[x*installedScale,y*installedScale,z*installedScale];
  const atlasW=640,atlasH=1024;
  // Printed decals use one atlas. All five LCD states use the same physical glass.
  const rowHeight=108,normalRow=2;
  function print(x,y,z,w,h,id,src){
    const [u,v,sw,sh]=src;
    const face=[[-1,-1,0,1],[1,-1,1,1],[1,1,1,0],[-1,1,0,0]].map(([a,b,s,t])=>
      vertex([x+a*w/2,y+b*h/2,z],[0,0,1],7,id,(u+s*sw)/atlasW,1-(v+t*sh)/atlasH));
    triangles.push(face[0],face[1],face[2],face[0],face[2],face[3]);
  }
  skin([[35,15,9,3],[37,17.3,10.4,4.8],[42,17.5,10.6,5],[95,18.4,10.6,5.2],
    [103,19,11.8,5.2],[144,19,11.8,5.2],[150,18.7,11.8,5.2]],0,shell);
  end(35,15,9,3,1,shell,-1);
  skin([[149.6,18.9,12,4.8],[150,20,13,5],[154.6,20,13,5],[155,18.7,11.7,5],
    [157.2,18.4,11.5,5],[159.7,15,9.3,5],[161,10,6.4,4],[161.6,.5,.5,.3]],1,battery);
  end(161.6,.5,.5,.3,1,battery,1);
  skin([[34.6,14.2,8.6,3.3],[35.5,15.3,9.1,3.4],[37.2,17.2,10.3,4.7]],1,shell);
  // Front-facing raised bezels and the two moulded rubber switches.
  function badge(x,y,z,profile,mat,id){
    const first=vertices.length;
    skin(profile,mat,id);const [a,w,d,r]=profile[profile.length-1];end(a,w,d,r,mat,id,1);
    for(let i=first;i<vertices.length;i++){
      const v=vertices[i],[vx,vy,vz]=v.pos,[nx,ny,nz]=v.normal;
      v.pos=[x+vx,y-vz,z+vy];v.normal=[nx,-nz,ny];
    }
  }
  badge(0,125.8,11.72,[[0,14,11.3,1.6],[.78,13.6,11.1,1.3]],1,lcd);
  print(0,125.8,12.56,25.1,19.9,lcd,[1,normalRow*rowHeight+1,286,105]);
  badge(0,102,11.4,[[0,13,6.5,4],[.85,12.5,6,4]],2,keys);
  for(const x of [-5.75,5.75]){
    badge(x,102,12.27,[[0,4.45,4.45,4.4],[.38,4.3,4.3,4.2]],3,keys);
    badge(x,102,12.65,[[0,3.6,3.6,3.56],[.85,3.45,3.45,3.4],[1.35,2.8,2.8,2.78]],1,keys);
  }
  print(0,111.4,11.9,25.6,4.5,keys,[302,81,323,53]);
  print(0,143.8,11.88,19.5,4.8,shell,[302,2,323,72]);
  print(0,62,10.69,24,40,shell,[302,143,324,460]);
  skin([[16,13.6,8.1,3.6],[33.8,14.3,8.7,4],[35.2,14.4,8.8,4]],1,shell);
  end(16,13.6,8.1,3.6,1,shell,-1);
  // Open guard sectors expose the glass bulb, the conductivity cell and thermistor.
  for(const [id,x,r] of [[ph,-6.9,6.1],[ec,7.0,5.9]]){
    surface([[12.9,r],[16.4,r]],1,id,{center:[x,0,0],n:28});
    for(const a of [.06,2.26,4.25]){
      const shape=[[1,r-.75],[1,r],[13.5,r],[13.5,r-.75],[1,r-.75]];
      surface(shape,1,id,{center:[x,0,0],start:a,end:a+.82,n:8});
    }
  }
  surface([[2.6,0],[2.9,1.45],[3.8,2.38],[5.5,2.75],[8.7,2.56],[10.6,2.1],[14,2.1]],5,ph,{center:[-6.9,0,.3],n:32});
  surface([[10.8,3.1],[12.3,3.4],[16.2,3.4]],4,ph,{center:[-6.9,0,.3],n:24});
  for(const dx of [-1.75,1.75])surface([[3.7,.85],[4.5,1.1],[15,1.1]],3,ec,{center:[7+dx,0,.65],n:16});
  surface([[4.9,0],[5.4,1],[6.3,1.35],[16.3,1.35]],6,temp,{center:[2,0,-6.6],n:20});
  const installedVertexCount=vertices.length,installedIndexCount=triangles.length;
  skin([[-1.4,9,5.5,3],[-.7,14,8.9,4.6],[2.2,16.6,10.6,5.3],[35.7,17.8,11,5.8],[36.9,17.8,11,5.8],
    [36.9,16.6,9.8,4.6],[1.4,15.4,9.3,4.1]],1,cap);
  end(-1.4,9,5.5,3,1,cap,-1);end(1.4,15.4,9.3,4.1,3,cap,1);
  print(0,21,10.97,22,12,cap,[307,610,318,145]);
  const offset=p=>{
    // Pull straight down until clear, then set the cap alongside the instrument.
    const away=Math.min(1,p/.45),side=Math.min(1,Math.max(0,(p-.45)/.55));
    return [49*side,-40*away+40*side,0];
  };
  const readings=[['—','','—'],['···','','···'],['7.20','pH','27.0'],['420','µS/cm','27.0'],['210','ppm','27.0']];
  let image;
  function texture(){
    if(image)return image;
    const canvas=document.createElement('canvas');canvas.width=atlasW;canvas.height=atlasH;
    const g=canvas.getContext('2d');
    function words(s,x,y,font,color,align='center'){
      g.fillStyle=color;g.textAlign=align;g.font=font;g.fillText(s,x,y);
    }
    function digits(s,x,y,size){
      const sx=size*1.58;
      const polys=[[[2,0],[16,0],[14,2],[4,2]],[[16,1],[16,13],[14,12],[14,4]],[[16,15],[16,27],[14,24],[14,16]],
        [[2,28],[4,26],[14,26],[16,28]],[[1,15],[3,16],[3,24],[1,27]],[[1,1],[3,4],[3,12],[1,13]],[[2,14],[4,13],[14,13],[16,14],[14,15],[4,15]]];
      const masks=['012345','12','01643','01623','5612','05623','054623','012','0123456','012356'];
      let cursor=x;
      for(const c of [...s].reverse()){
        if(c==='.'){g.fillRect(cursor-3*sx,y+25*size,2.4*sx,2.5*size);cursor-=5*sx;continue;}
        if(!/\d/.test(c)){words(s,x,y+24*size,'bold '+Math.round(25*size)+'px monospace','#25372b','right');return;}
        cursor-=19*sx;
        for(const segment of masks[Number(c)]){
          g.beginPath();polys[Number(segment)].forEach(([a,b],i)=>g[i?'lineTo':'moveTo'](cursor+a*sx,y+b*size));g.closePath();g.fill();
        }
      }
    }
    readings.forEach(([val,unit,t],i)=>{
      const top=i*rowHeight;
      g.fillStyle='#c5cfb6';g.fillRect(0,top,290,rowHeight);
      words('ATC',9,top+15,'14px Arial','#364738','left');words(unit,280,top+15,'bold 15px Arial','#354737','right');
      g.fillStyle='#1e3026';digits(val,269,top+18,1.65);digits(t,244,top+69,1.1);
      if(i>=2)words('°C',273,top+86,'17px Arial','#26382a');
    });
    const bg='#333436',white='#dcded8';
    g.fillStyle=bg;g.fillRect(300,0,334,605);words('HANNA',464,58,'bold 64px Arial','#626461');
    words('⏻/MODE      SET/HOLD',463,119,'26px Arial',white);
    g.save();g.translate(470,370);g.rotate(-.74);words('Combo',0,0,'italic bold 85px Georgia',white);words('pH & EC',6,42,'31px Arial',white);g.restore();
    g.strokeStyle=white;g.lineWidth=3;g.beginPath();g.moveTo(463,479);g.bezierCurveTo(458,496,439,512,453,520);g.bezierCurveTo(481,536,479,508,463,479);g.stroke();
    words('waterproof',463,565,'italic 40px Arial',white);
    g.fillStyle='#28292b';g.fillRect(300,607,330,151);words('Combo',465,679,'italic bold 61px Georgia',white);words('by HANNA',465,725,'30px Arial',white);
    image=g.getImageData(0,0,atlasW,atlasH);return image;
  }
  return {parts,vertices,triangles,materials,texture,textureMaterial:7,world,normal:n=>n,offset,movingPart:cap,
    installedVertexCount,installedIndexCount,installedScale,bankMount:'sample',focusHeight:.60,focusZoom:5.3,homePitch:.14,homeAngle:.33,thumbnailPhase:1,
    capId:'cap',lcdPart:lcd,lcdOffset:row=>(normalRow-row)*rowHeight/atlasH,readings,
    partTarget(id,phase=1){const p=parts.find(v=>v.id===id);if(!p)return null;
      const d=id==='cap'?offset(phase):[0,0,0];return {...p,point:world(p.center.map((v,i)=>v+d[i]),true)};}
  };
}
Object.defineProperty(window.AoLabModels,'may-do',{enumerable:true,configurable:true,get(){
  const model=buildHannaCombo();Object.defineProperty(window.AoLabModels,'may-do',{value:model,enumerable:true});return model;
}});
