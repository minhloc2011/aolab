// Site and excavation dimensions in metres, referred to natural grade (0.00 m).
// The existing pond scene spans 0.73 drawing units over a 1.70 m vertical gauge.
(() => {
  const site=Object.freeze({length:30,width:20,height:2.50,depth:1.70,
    openingLength:17,openingWidth:10.2,bedLength:13,bedWidth:6.1,datum:.01,unitsPerMetre:.73/1.70,
    opening(pond){
      return pond==='be-xay'?{length:7.64/this.unitsPerMetre,width:4.60/this.unitsPerMetre}:{length:this.openingLength,width:this.openingWidth};
    },
    excavation(phase,pond){
      const opening=this.opening(pond);
      return {depth:this.depth*phase,length:opening.length-(opening.length-this.bedLength)*phase,
        width:opening.width-(opening.width-this.bedWidth)*phase};
    }});
  window.PondSite=site;
  const metres=(n,d=0)=>n.toLocaleString('vi-VN',{minimumFractionDigits:d,maximumFractionDigits:d})+' m';
  const L=site.length/2,W=site.width/2,H=site.height,D=site.depth;
  const rectangular=(x,z,y)=>[[-x,y,-z],[x,y,-z],[x,y,z],[-x,y,z]];
  const corners=rectangular(L,W,0);
  const bands=[
    {bottom:-.22,top:0,colors:['#758151','#647347']},
    {bottom:-.69,top:-.22,colors:['#b28b65','#a37a56']},
    {bottom:-1.54,top:-.69,colors:['#c49b73','#b58b66']},
    {bottom:-H,top:-1.54,colors:['#9c775b','#89664f']}
  ];
  const parts=[
    {id:'surface',label:'Mặt đất tự nhiên',center:[-10.5,0,4],zoom:1.7,pitch:.66},
    {id:'strata',label:'Mặt cắt các lớp đất',center:[0,-H/2,W],zoom:2.35,pitch:.26},
    {id:'bed',label:'Đáy đào dự kiến',center:[0,-D,0],zoom:1.85,pitch:.84}
  ];
  const studioUnit=.127;
  const world=([x,y,z],studio)=>studio?[x*studioUnit,(y+H/2)*studioUnit,z*studioUnit]:[x*site.unitsPerMetre,site.datum+y*site.unitsPerMetre,z*site.unitsPerMetre];
  let maps;
  function makeMaps(){
    if(maps)return maps;
    let state=92873;
    function rnd(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;}
    function texture(w,h,base,side){
      const img=document.createElement('canvas');img.width=w;img.height=h;
      const g=img.getContext('2d');g.fillStyle=base;g.fillRect(0,0,w,h);
      if(!side){
        for(let i=0;i<180;i++){
          const x=rnd()*w,y=rnd()*h,r=9+rnd()*85;
          const tone=i%3?'117,139,74':'226,208,143';
          const grad=g.createRadialGradient(x,y,1,x,y,r);grad.addColorStop(0,'rgba('+tone+',.17)');grad.addColorStop(1,'rgba('+tone+',0)');
          g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);
        }
      }
      for(let i=0;i<(side?1450:3800);i++){
        const x=rnd()*w,y=rnd()*h,r=.4+rnd()*(side?2.9:1.8);
        g.fillStyle=i%3?'rgba(70,60,36,.15)':'rgba(255,246,193,.38)';
        g.beginPath();g.ellipse(x,y,r,Math.max(.4,r*(side?.37:.57)),rnd()*.6,0,2*Math.PI);g.fill();
        if(!side&&i%7===0){
          g.strokeStyle='rgba(83,105,49,.28)';g.lineWidth=.9;
          g.beginPath();g.moveTo(x-2,y-1);g.lineTo(x,y+1);g.lineTo(x+1.2,y-2.4);g.stroke();
        }
      }
      return img;
    }
    maps={grass:texture(900,600,'#b4c38c',false),strata:bands.map(b=>b.colors.map(k=>texture(680,72,k,true)))};
    return maps;
  }
  function createLayer(){
    let hits=[],ctx;
    function draw({context,project,studio,phase,angle,pitch,annotations=false,frame,w,h,pond,showPlan=true}){
      ctx=context;hits=[];
      const p=v=>project(world(v,studio)),depth=v=>Math.sin(angle)*v[0]+Math.cos(angle)*v[2];
      const textures=makeMaps();
      function face(points,fill,id,img){
        const xy=points.map(p),path=new Path2D();
        xy.forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));path.closePath();
        if(img){
          // Affine texture mapping is exact for orthographic quadrilaterals.
          const [a,b,,d]=xy;ctx.save();ctx.clip(path);
          ctx.transform((b[0]-a[0])/img.width,(b[1]-a[1])/img.width,(d[0]-a[0])/img.height,(d[1]-a[1])/img.height,a[0],a[1]);
          ctx.drawImage(img,0,0);ctx.restore();
        }else{ctx.fillStyle=fill;ctx.fill(path);}
        if(id)hits.push({path,id});
      }
      function line(points,color,width=1,dash=[]){
        ctx.save();ctx.beginPath();ctx.setLineDash(dash);ctx.lineWidth=width;ctx.strokeStyle=color;
        points.map(p).forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.restore();
      }
      // Only the two near walls of the solid block are visible above grade.
      for(let i=0;i<4;i++){
        const a=corners[i],b=corners[(i+1)%4];
        const front=(b[2]-a[2])*Math.sin(angle)-(b[0]-a[0])*Math.cos(angle);
        if(front<=0)continue;
        bands.forEach((band,k)=>{
          const at=(v,y)=>[v[0],y,v[2]];
          face([at(a,band.top),at(b,band.top),at(b,band.bottom),at(a,band.bottom)],null,'strata',textures.strata[k][i%2]);
        });
      }
      if(pitch>=0)face(corners,null,'surface',textures.grass);
      else face(rectangular(L,W,-H),'#88694f','strata');
      if(studio&&showPlan&&pitch>=0){
        const opening=site.opening(pond);
        const lip=rectangular(opening.length/2,opening.width/2,.002);
        const rim=new Path2D();lip.map(p).forEach(([x,y],i)=>i?rim.lineTo(x,y):rim.moveTo(x,y));rim.closePath();
        if(phase>.001){
          const cut=site.excavation(phase,pond);
          const bed=rectangular(cut.length/2,cut.width/2,-cut.depth);
          // Clip the excavation to its mouth so the rim occludes the far side at low angles.
          ctx.save();ctx.clip(rim);
          face(lip,'#bc9975','bed');
          const order=[0,1,2,3].sort((i,j)=>depth(lip[i])+depth(lip[(i+1)%4])-depth(lip[j])-depth(lip[(j+1)%4]));
          const near=i=>depth(lip[i])+depth(lip[(i+1)%4])>0;
          const wall=i=>{const j=(i+1)%4;face([lip[i],lip[j],bed[j],bed[i]],['#c8a784','#b38c67','#aa815e','#bd9570'][i],'bed');};
          order.filter(i=>!near(i)).forEach(wall);
          face(bed,'#d7b993','bed');order.filter(near).forEach(wall);ctx.restore();
          // Interior polygons share a single visible picking boundary.
          hits=hits.filter(v=>v.id!=='bed');
        }
        hits.push({path:rim,id:'bed'});
        line([...lip,lip[0]],'#826549',1.3,phase>.001?[]:[7,5]);
      }
      if(annotations&&frame)dimensions(p,angle,frame,w,h,studio?phase:0);
    }
    function pick(x,y){
      if(!ctx)return null;
      ctx.save();ctx.setTransform(1,0,0,1,0,0);
      const hit=hits.findLast(v=>ctx.isPointInPath(v.path,x,y));ctx.restore();
      return hit&&parts.find(part=>part.id===hit.id);
    }
    function dimensions(p,a,frame,w,h,phase){
      const box={left:Math.max(2,frame.left+3),right:Math.min(w-2,frame.right-3),top:Math.max(2,frame.top+3),bottom:Math.min(h-2,frame.bottom-3)};
      const sx=Math.sin(a)>=0?1:-1,sz=Math.cos(a)>=0?1:-1;
      const near=[sx*L,-H,sz*W],origin=p([0,-H,0]);
      ctx.save();ctx.font='600 13px system-ui';ctx.textBaseline='middle';ctx.textAlign='center';ctx.lineWidth=1.25;
      function stroke(a,b){ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();}
      function dimension(v1,v2,label,color,dist,side){
        const q=p(v1),r=p(v2),dx=r[0]-q[0],dy=r[1]-q[1],len=Math.hypot(dx,dy);
        if(len<2)return;
        const mx=(q[0]+r[0])/2,my=(q[1]+r[1])/2;
        let nx=-dy/len,ny=dx/len;
        const sign=side?Math.sign(nx*side):Math.sign(nx*(mx-origin[0])+ny*(my-origin[1]));
        nx*=sign||1;ny*=sign||1;
        const offset=(v,d)=>[v[0]+nx*d,v[1]+ny*d];
        const a=offset(q,dist),b=offset(r,dist);
        ctx.strokeStyle=color;stroke(offset(q,2),offset(q,dist+4));stroke(offset(r,2),offset(r,dist+4));stroke(a,b);
        for(const [v,dir] of [[a,1],[b,-1]]){
          const tip=4.5;stroke(v,[v[0]+dir*dx/len*tip+nx*2.4,v[1]+dir*dy/len*tip+ny*2.4]);
          stroke(v,[v[0]+dir*dx/len*tip-nx*2.4,v[1]+dir*dy/len*tip-ny*2.4]);
        }
        const tw=ctx.measureText(label).width+15;
        let x=mx+nx*(dist+(side?tw/2+4:10)),y=my+ny*(dist+(side?0:10));
        // Skip annotations for offscreen geometry when examining a single layer.
        if(mx<box.left-35||mx>box.right+35||my<box.top-32||my>box.bottom+32)return;
        x=Math.max(box.left+tw/2,Math.min(box.right-tw/2,x));y=Math.max(box.top+12,Math.min(box.bottom-12,y));
        ctx.fillStyle='#fffdf5';ctx.beginPath();ctx.roundRect(x-tw/2,y-11,tw,22,5);ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=.8;ctx.stroke();
        ctx.fillStyle=color;ctx.fillText(label,x,y+.4);ctx.lineWidth=1.25;
      }
      dimension([-sx*L,-H,sz*W],near,'Dài '+metres(site.length),'#315c4d',17);
      dimension(near,[sx*L,-H,-sz*W],'Rộng '+metres(site.width),'#315c4d',17);
      const sorted=corners.slice().sort((u,v)=>p(u)[0]-p(v)[0]);
      const vertical=(c,depth,text,color,side)=>dimension(c,[c[0],-depth,c[2]],text,color,12,side);
      vertical(sorted[0],H,'Cao '+metres(H,2),'#765235',-1);
      const d=phase>.001?phase*D:D;
      vertical(phase>.001?[0,0,0]:sorted[3],d,(phase>.001?'Sâu ':'Sâu dự kiến ')+metres(d,2),'#874f37',1);
      // A ground direction parallel to the screen gives the unforeshortened scale.
      const metresToPixels=p([Math.cos(a),0,-Math.sin(a)])[0]-p([0,0,0])[0];
      const tick=[5,2,1,.5,.2,.1].find(m=>m*metresToPixels<=110)??.1;
      const start=box.left+12,end=start+metresToPixels*tick,y=box.bottom-13;
      ctx.strokeStyle='#365847';ctx.fillStyle='#365847';ctx.lineWidth=2;
      stroke([start,y],[end,y]);stroke([start,y-5],[start,y+2]);stroke([end,y-5],[end,y+2]);
      ctx.textAlign='left';ctx.fillText(metres(tick,tick<1?1:0),end+6,y-2);
      ctx.restore();
    }
    return {draw,pick,dimensions};
  }
  window.AoLabModels.dat={parts,world,createLayer,site,homeAngle:.54,homePitch:.50,thumbnailPhase:0,
    vertices:rectangular(L,W,-H).map(pos=>({pos})),
    partTarget(id){const part=parts.find(p=>p.id===id);return part&&{...part,angle:.50,point:world(part.center,true)};}};
})();
