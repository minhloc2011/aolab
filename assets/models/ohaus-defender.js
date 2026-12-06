// Front-mount i-D33XW150C1X5-EU. The platform centre is the installation origin.
// Brochure outline A–F in mm: 650, 500, 150, 90, 133, 941.
(() => {
  const mm=PondSite.unitsPerMetre/1000,unit=.0035,turn=2*Math.PI;
  const world=([x,y,z],studio)=>studio?[x*unit,(y-85)*unit,(z-145.5)*unit]:[x*mm,y*mm,z*mm];
  const faceY=z=>128-(z-393)*.48;
  const parts=[
    ['deck','Mặt bàn inox',[35,150,40],1.45,.62,.78],
    ['frame','Khung và cảm biến lực',[0,88,0],2.3,2.75,-.87],
    ['feet','Chân chỉnh thăng bằng',[208,19,273],3.3,.89,-.09],
    ['handle','Giá đỡ và tay xách',[108,51,610],2.4,.76,.59],
    ['lcd','Đầu hiển thị i-DT33XW',[0,faceY(433),433],3.2,.04,.98],
    ['tare','Phím Tare',[79,faceY(482),482],4.5,.10,1.01]
  ].map(([id,label,center,zoom,angle,pitch])=>({id,label,center,zoom,angle,pitch}));
  function partTarget(id,phase=0){
    const p=parts.find(part=>part.id===id);if(!p)return null;
    const [x,y,z]=world(p.center,true),a=phase*turn;
    return {...p,angle:p.angle+a,point:[x*Math.cos(a)+z*Math.sin(a),y,z*Math.cos(a)-x*Math.sin(a)]};
  }
  function build(){
    const m=ProbeGeometry.createMesh(),{norm,cross}=ProbeGeometry;
    function face(points,mat,part,uv){
      const [a,b,c]=points,sub=(p,q)=>p.map((v,i)=>v-q[i]);
      const n=norm(cross(sub(b,a),sub(c,a)));
      const ids=points.map((p,i)=>m.vertex(p,n,mat,part,...(uv?.[i]||[])));
      for(let i=1;i<ids.length-1;i++)m.triangles.push(ids[0],ids[i],ids[i+1]);
    }
    // The loops wind clockwise when seen from above, with outward side normals.
    function shell(x,z,rings,part,sideMat,topMat,brushed=false){
      const loops=rings.map(([w,d,r,level])=>{
        const loop=[];
        for(const [sx,sz,rad] of [[1,1,0],[-1,1,90],[-1,-1,180],[1,-1,270]])
          for(let j=0;j<=5;j++){
            const a=(rad+18*j)*Math.PI/180,px=x+sx*(w/2-r)+r*Math.cos(a),pz=z+sz*(d/2-r)+r*Math.sin(a);
            loop.push([px,typeof level==='function'?level(pz):level,pz]);
          }
        return loop;
      });
      face(loops[0],sideMat,part);
      for(let j=1;j<loops.length;j++)for(let i=0;i<loops[j].length;i++){
        const k=(i+1)%loops[j].length;
        face([loops[j-1][i],loops[j][i],loops[j][k],loops[j-1][k]],sideMat,part);
      }
      const top=loops.at(-1).slice().reverse();
      face(top,topMat,part,brushed?top.map(([x,,z])=>[(x+250)/500,(z+325)/650*.46]):null);
    }
    const block=(x,z,w,d,lo,hi,r,part,mat)=>shell(x,z,[[w,d,r,lo],[w,d,r,hi]],part,mat,mat);
    // Folded platform, open on the underside to expose the supporting frame.
    shell(0,0,[[493,643,9,143],[500,650,11,146],[494,644,10,150]],0,0,4,true);
    for(const side of [-1,1]){
      block(side*247,0,6,628,60,146,2,0,0);block(0,side*322,496,6,60,146,2,0,0);
      block(side*201,0,35,570,42,66,3,1,1);block(0,side*269,430,32,41,66,3,1,1);
      for(const end of [-1,1]){
        const center=[side*208,0,end*273];
        m.surface([[0,22],[3,25],[11,24],[14,17],[14,0]],2,2,{center,n:24});
        m.surface([[12,8],[28,8],[28,14],[36,14],[36,8],[52,8]],1,2,{center,n:12});
      }
    }
    block(0,0,376,44,58,77,3,1,1);block(0,-10,58,146,77,106,5,1,0);
    block(0,56,50,34,105,143,2,1,1);
    m.sweep([[25,83,6],[54,74,63],[105,67,199],[95,58,307],[70,48,384],[23,60,409]],3,2,1,8);
    for(const x of [-112,112])block(x,378,15,191,43,56,3,3,1);
    m.sweep([[-117,53,453],[-117,48,583],[-114,48,600],[-103,48,608],[103,48,608],[114,48,600],[117,48,583],[117,53,453]],8,0,3,16);
    shell(0,450,[[213,126,12,29],[220,132,12,41],[219,130,12,z=>faceY(z)-3],[214,126,10,faceY]],4,0,0);
    function printed(x1,x2,z1,z2,part){
      const points=[[x1,faceY(z1)+.6,z1],[x1,faceY(z2)+.6,z2],[x2,faceY(z2)+.6,z2],[x2,faceY(z1)+.6,z1]];
      face(points,4,part,points.map(([x,,z])=>[(x+103)/206,1-(z-389)/122*.5]));
    }
    // One texture split along the Tare key so a click lands on the correct part.
    printed(-103,103,389,464,4);printed(-103,52,464,511,4);printed(52,103,464,511,5);
    for(const side of [-1,1])m.sweep([[side*108,64,451],[side*125,64,451]],13,2,3,20);
    m.vertices.forEach(v=>v.rotates=true);
    const sheet=document.createElement('canvas');sheet.width=800;sheet.height=900;
    const g=sheet.getContext('2d');
    g.fillStyle='#e2e5e4';g.fillRect(0,0,800,450);
    g.fillStyle='#273335';g.fillRect(9,85,782,334);
    g.fillStyle='#cc3540';g.font='bold 45px Arial';g.fillText('OHAUS',15,57);
    g.fillStyle='#374549';g.font='bold 22px Arial';g.fillText('DEFENDER 3000',585,58);
    g.fillStyle='#d8e9db';g.fillRect(47,114,705,143);
    g.fillStyle='#233830';g.font='bold 102px monospace';g.fillText('0.00',395,224);
    g.font='26px Arial';g.fillText('kg',706,231);
    for(const [i,label] of ['Zero','Print','Mode','Tare'].entries()){
      const x=45+i*184;g.fillStyle=i===0?'#a44a46':'#596669';g.beginPath();g.roundRect(x,305,145,73,18);g.fill();
      g.fillStyle='#fff';g.font='bold 32px Arial';g.textAlign='center';g.fillText(label,x+72,354);g.textAlign='start';
    }
    for(let y=455;y<900;y++){const light=Math.round(204+12*Math.sin(y*.017)+4*Math.cos(y*3.43));
      g.fillStyle='rgb('+[light,light+4,light+7].join(',')+')';g.fillRect(0,y,800,1);}
    const texture=g.getImageData(0,0,800,900);
    return {...m,parts,world,normal:n=>n,partTarget,texture:()=>texture,textureMaterial:4,
      materials:[[191,198,201,62,18],[141,151,155,36,22],[51,55,56,10,25],[214,217,215,35,24],[255,255,255,8,32]],
      hinge:{angle:turn,pivot:[0,0,0]},homeAngle:.58,homePitch:.57,floorHeight:-85*unit-.015,
      installedScale:mm,bankMount:'harvest',focusHeight:.06,thumbnailPhase:0};
  }
  Object.defineProperty(AoLabModels,'can-thu',{enumerable:true,configurable:true,get(){
    const model=build();Object.defineProperty(AoLabModels,'can-thu',{enumerable:true,value:model});return model;
  }});
  // Gross includes the drained empty basket; 900 g is an illustrative tare.
  // Record integer 20 g divisions so repeated redraws cannot add a batch twice.
  const tare=900,division=20,zeroAt=2100,firstAt=4300;
  const rounded=g=>Math.round(g/division)*division;
  const lotStart=i=>firstAt+Math.min(i,2)*4300+Math.max(0,i-2)*320;
  function reading(ms,caught,mean){
    const size=AoLabModels.sot.batchSize,lots=Math.ceil(caught/size);
    const i=Math.max(0,Math.min(lots-1,ms<lotStart(2)?Math.floor((ms-firstAt)/4300):2+Math.floor((ms-lotStart(2))/320)));
    const start=lotStart(i),period=lotStart(i+1)-start,loadedAt=start+.43*period,recordAt=start+.78*period;
    const tared=ms>=zeroAt&&lots>0,loaded=ms>=loadedAt&&lots>0,recorded=ms>=recordAt&&lots>0;
    const count=lots?Math.min(size,caught-i*size):0,net=rounded(count*mean);
    const entries=lots?i+Number(recorded):0,total=i*rounded(size*mean)+(recorded?net:0);
    const leaving=tared&&ms>zeroAt+1100&&ms<firstAt;
    const emptyTravel=leaving?Math.min(1,(ms-zeroAt-1100)/(firstAt-zeroAt-1100)):0;
    const done=entries===lots,displayGrams=loaded?net:!lots?0:!tared?tare:leaving||ms>=start?-tare:0;
    return {lots,index:i+1,count,entries,total,net,displayGrams,tared,loaded,done,emptyTravel,
      transfer:lots&&ms>=start?Math.min(1,(ms-start)/(loadedAt-start)):0,
      hasFish:lots>0&&ms>=start,
      next:!tared?zeroAt:!loaded?loadedAt:!recorded?recordAt:lotStart(i+1),
      runMs:lots?lotStart(lots)+1300:3000,step:!lots?'Không có cá thu':!tared?'Sọt rỗng trên bàn':!loaded?'Chờ sọt cá':!recorded?'Đọc khối lượng tịnh':done?'Đã cân hết cá':'Đã ghi mẻ',
      action:!tared?'Trừ bì sọt':!loaded?'Đặt mẻ '+(i+1)+' lên cân':!recorded?'Ghi mẻ '+(i+1):'Lấy sọt ra'};
  }
  window.HarvestScale={reading,rounded,tare,deckHeight:150,faceY};
})();
