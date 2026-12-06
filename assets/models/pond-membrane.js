// The four cross-pond sheets bend at both toes. The two end panels lap onto them.
(() => {
  const cloth=window.AoLabModels.lot,{top,bed,faces,world}=cloth;
  const lap=.12,half=top.length/2,run=(top.length-bed.length)/2;
  const width=(top.length+3*lap)/4,breaks=[-top.width/2,-bed.width/2,bed.width/2,top.width/2];
  const ys=[0,-bed.depth,-bed.depth,0],surfaceIds=['ab','floor','cd'];
  const limit=p=>half+p[1]*run/bed.depth;
  const dot=(a,b)=>a.reduce((v,n,i)=>v+n*b[i],0);
  const sub=(a,b)=>a.map((v,i)=>v-b[i]);
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  const distance=(a,b)=>Math.hypot(...sub(a,b));
  const center=ps=>ps[0].map((_,i)=>ps.reduce((n,p)=>n+p[i],0)/ps.length);
  const clamp=v=>Math.min(1,Math.max(0,v));
  function clip(poly,value){
    const out=[];
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length],da=value(a),db=value(b);
      if(da>=0)out.push(a);
      if(da*db<0)out.push(mix(a,b,da/(da-db)));
    }
    return out;
  }
  const surfaces=faces.map(f=>({id:f.id,normal:f.normal,poly:f.outline.map(([u,v])=>f.origin.map((n,i)=>n+u*f.axis[i]+v*f.flow[i]))}));
  const body=surfaces.filter(s=>surfaceIds.includes(s.id));
  const pieces=[],seams=[];
  function section(xAt){
    return breaks.map((z,i)=>[xAt(ys[i]),ys[i],z]);
  }
  function seam(points,label){
    const seg=points.slice(1).map((b,i)=>({a:points[i],b,length:distance(points[i],b),surface:surfaceIds[i]}));
    seams.push({label,seg,length:seg.reduce((s,line)=>s+line.length,0)});
  }
  for(let i=0;i<4;i++){
    const lo=-half+i*(width-lap),hi=lo+width;
    pieces.push({label:'Tấm '+(i+1)+' · AB → đáy → CD',patches:body.map(f=>({...f,poly:clip(clip(f.poly,p=>p[0]-lo),p=>hi-p[0])}))});
    if(i)seam(section(()=>lo+lap/2),'Tấm '+i+' – '+(i+1));
  }
  for(const [side,id,title,adjacent] of [[1,'bc','BC',4],[-1,'da','DA',1]]){
    const patches=[surfaces.find(s=>s.id===id)];
    for(const f of body)patches.push({...f,poly:clip(f.poly,p=>side*p[0]-limit(p)+lap)});
    pieces.push({label:'Tấm '+(pieces.length+1)+' · Mái '+title,patches});
    seam(section(y=>side*(limit([0,y])-lap/2)),'Tấm '+adjacent+' – '+pieces.length);
  }
  const sheetTime=3200,weldTime=2500,change=pieces.length*sheetTime,runMs=change+seams.length*weldTime;
  const weldStart=change/runMs,totalLength=seams.reduce((n,s)=>n+s.length,0);
  function state(phase){
    const time=clamp(phase)*runMs,welding=time>=change;
    const laid=Math.min(pieces.length,Math.floor(time/sheetTime));
    const complete=Math.floor(Math.min(seams.length,Math.max(0,(time-change)/weldTime))+1e-10);
    const index=welding?Math.min(complete,seams.length-1):laid;
    const step=welding?clamp((time-change-index*weldTime)/weldTime):clamp((time-index*sheetTime)/sheetTime);
    return {welding,laid,complete,index,step,metres:welding?seams.slice(0,index).reduce((n,s)=>n+s.length,0)+seams[index].length*step:0};
  }
  function seamAt(seam,t){
    let metres=seam.length*t;
    for(const line of seam.seg){
      if(metres<=line.length||line===seam.seg.at(-1))return {line,point:mix(line.a,line.b,clamp(metres/line.length))};
      metres-=line.length;
    }
  }
  const parts=[{id:'body',label:'Tấm qua đáy và hai mái dài'},{id:'cap',label:'Tấm hai đầu ao'},{id:'seam',label:'Mép chồng và đường hàn'},{id:'welder',label:'Máy hàn đang chạy'}];
  const samples={body:2.6*sheetTime/runMs,cap:4.55*sheetTime/runMs,seam:(change+weldTime*.48)/runMs,welder:(change+weldTime*.48)/runMs};
  function partTarget(id,studio=true,phase=samples[id],anchor){
    const s=state(phase),se=seams[s.welding?s.index:0];
    const at=anchor||(id==='body'?[0,-bed.depth,0]:id==='cap'?[half-run/2,-bed.depth/2,0]:seamAt(se,s.welding?s.step:.5).point);
    return {id,label:parts.find(p=>p.id===id).label,anchor,point:world(at,studio),angle:id==='cap'?(at[0]>0?-1.2:1.2):.44,pitch:.93,zoom:id==='welder'?6.8:id==='seam'?3:2.2};
  }
  const palette={floor:['#3b4748','#202c30','#384446'],ab:['#444f50','#253237','#455153'],cd:['#364345','#1d282a','#344244'],bc:['#4a5251','#303a3c','#485354'],da:['#354043','#20292d','#394548']};
  function createLayer(){
    const under=cloth.createLayer();
    let ctx,hits=[],mouth;
    function draw(opts){
      const {context:c,project,studio,phase}=opts;ctx=c;hits=[];
      if(!opts.fabricOnly)under.draw({...opts,phase:1});
      const p=v=>project(world(v,studio)),s=state(phase);
      const eye=[Math.sin(opts.angle)*Math.cos(opts.pitch),Math.sin(opts.pitch),Math.cos(opts.angle)*Math.cos(opts.pitch)];
      const visible=id=>dot(surfaces.find(f=>f.id===id).normal,eye)>0;
      function path(points){
        const shape=new Path2D();points.map(p).forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();return shape;
      }
      function stroke(a,b,color,width,dash=[]){
        const shape=new Path2D();shape.moveTo(...p(a));shape.lineTo(...p(b));c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.stroke(shape);c.setLineDash([]);return shape;
      }
      mouth=path([[-half,0,breaks[0]],[half,0,breaks[0]],[half,0,breaks[3]],[-half,0,breaks[3]]]);
      c.save();c.clip(mouth);c.lineJoin='round';
      for(let i=0;i<pieces.length;i++){
        const frac=i<s.laid?1:i===s.laid?s.step:0;if(frac<=0)break;
        const front=breaks[0]+frac*top.width;
        for(const f of pieces[i].patches){
          if(!visible(f.id))continue;
          const poly=frac===1?f.poly:clip(f.poly,v=>front-v[2]);
          if(poly.length<3)continue;
          const sh=path(poly),colour=palette[f.id];
          const a=p(f.poly[0]),b=p(f.poly[2]);
          const grad=c.createLinearGradient(...a,...b);
          grad.addColorStop(0,colour[0]);grad.addColorStop(.62,colour[1]);grad.addColorStop(1,colour[2]);
          c.fillStyle=grad;c.fill(sh);c.strokeStyle='#536064';c.lineWidth=.8;c.stroke(sh);
          if(i>=4&&surfaceIds.includes(f.id)){c.fillStyle='rgba(163,180,179,.28)';c.fill(sh);}
          hits.push({shape:sh,id:i<4?'body':'cap',anchor:center(poly)});
          if(frac<1){
            const edge=poly.filter(v=>Math.abs(v[2]-front)<1e-7);
            if(edge.length>1){
              // A loose leading edge lifts slightly and settles as the panel is laid down.
              const len=Math.hypot(f.normal[1],f.normal[2]),forward=[0,-f.normal[2]/len,f.normal[1]/len];
              const lift=.13*Math.min(1,frac*12,(1-frac)*12);
              const fold=(point,offset,rise)=>point.map((n,k)=>n+forward[k]*offset+f.normal[k]*rise);
              const a=edge[0],b=edge.at(-1),crown=[fold(a,-.055,lift),fold(b,-.055,lift)];
              c.fillStyle='#56656a';c.fill(path([fold(a,-.18,0),fold(b,-.18,0),crown[1],crown[0]]));
              c.fillStyle='#29353b';c.fill(path([crown[0],crown[1],b,a]));
              stroke(...crown,'#afbbb9',1.25);
            }
          }
        }
      }
      for(let i=0;i<seams.length;i++){
        const joint=seams[i];
        // A pending line appears once both sheets sharing it are in place.
        if(s.laid<[2,3,4,5,6][i])continue;
        let left=joint.length*(i<s.complete?1:s.welding&&i===s.index?s.step:0);
        for(const seg of joint.seg){
          const amount=clamp(left/seg.length);left-=seg.length;
          if(!visible(seg.surface))continue;
          const sh=stroke(seg.a,seg.b,'#d0ae72',1.25,[5,4]);
          if(amount>0){
            const to=mix(seg.a,seg.b,amount);
            stroke(seg.a,to,'#192827',3.6);stroke(seg.a,to,'#8ab9a6',1.55);
          }
          hits.push({shape:sh,id:'seam',line:true,anchor:mix(seg.a,seg.b,.5)});
        }
      }
      if(s.welding&&phase<1){
        const {line,point}=seamAt(seams[s.index],s.step);
        if(visible(line.surface)){
          const f=surfaces.find(f=>f.id===line.surface),d=sub(line.b,line.a).map(v=>v/line.length),n=f.normal;
          const lateral=[n[1]*d[2]-n[2]*d[1],n[2]*d[0]-n[0]*d[2],n[0]*d[1]-n[1]*d[0]];
          const pos=(u,v,h)=>point.map((a,i)=>a+lateral[i]*u+d[i]*v+n[i]*h);
          function block(w,l,bottom,height,colors,along=0,across=0){
            const quad=h=>[pos(across-w,along-l,h),pos(across+w,along-l,h),pos(across+w,along+l,h),pos(across-w,along+l,h)],lower=quad(bottom),upper=quad(height);
            const sides=lower.map((a,i)=>[a,lower[(i+1)%4],upper[(i+1)%4],upper[i]]);
            sides.sort((a,b)=>dot(center(a),eye)-dot(center(b),eye));
            for(const [i,face] of [...sides,upper].entries()){
              const shape=path(face);c.fillStyle=colors[i===4?2:i%2];c.fill(shape);hits.push({shape,id:'welder',anchor:point});
            }
          }
          // The shoe leads the carriage; rollers press the warmed lap behind it.
          const metallic=['#65736f','#81908c','#abb5ad'];
          block(.11,.16,.015,.045,metallic,.34);
          block(.19,.29,.065,.12,['#263032','#344041','#5c6967']);
          block(.16,.185,.12,.29,['#bd6b2e','#915029','#e3a24e'],.04);
          block(.092,.08,.289,.301,['#404b4d','#506063','#263c3e'],.085);
          block(.045,.04,.300,.307,['#45706c','#476963','#8ab7a3'],.105);
          function wheel(along,across){
            const ring=u=>Array.from({length:14},(_,i)=>{const a=2*Math.PI*i/14;return pos(u,along+.082*Math.cos(a),.083+.082*Math.sin(a));});
            const l=ring(across-.026),r=ring(across+.026);
            for(let i=0;i<14;i++){const j=(i+1)%14;c.fillStyle=i%3?'#263132':'#46504d';c.fill(path([l[i],l[j],r[j],r[i]]));}
            const sign=dot(lateral,eye)>0?1:-1;
            const cap=sign>0?r:l;c.fillStyle='#485351';c.fill(path(cap));
            const hub=pos(across+sign*.027,along,.083);c.fillStyle='#a9ada1';c.fill(path(cap.map(v=>mix(hub,v,.42))));
          }
          const near=dot(lateral,eye)>0?1:-1;
          wheel(-.21,near*.203);wheel(.19,near*.203);
          block(.09,.075,.12,.23,metallic,-.23);
          stroke(pos(0,-.18,.285),pos(0,-.18,.40),'#283432',3.2);
          stroke(pos(0,-.18,.40),pos(0,.05,.40),'#27302d',4);
          stroke(pos(0,.05,.40),pos(0,.05,.29),'#283432',3.2);
        }
      }
      c.restore();
    }
    function pick(x,y,pad=4){
      if(!ctx)return null;ctx.save();ctx.resetTransform();ctx.lineWidth=Math.max(6,pad*2);ctx.setLineDash([]);
      const hit=ctx.isPointInPath(mouth,x,y)&&hits.findLast(h=>h.line?ctx.isPointInStroke(h.shape,x,y):ctx.isPointInPath(h.shape,x,y));
      ctx.restore();return hit||null;
    }
    return {draw,pick};
  }
  window.AoLabModels.bat={parts,vertices:cloth.vertices,world,createLayer,partTarget,state,samples,pieces,seams,runMs,weldStart,totalLength,
    lap,top,bed,net:cloth.net,homeAngle:.45,homePitch:.92,thumbnailPhase:.54};
})();
