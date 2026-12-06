// Flat patterns are in surface metres (u across a roll, v in its travel direction).
(() => {
  const banks=window.AoLabModels.bo,{world}=banks;
  const top=banks.section(0),bed=banks.section(1),stockWidth=4,overlap=.20;
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>[x*top.length/2,0,z*top.width/2]);
  const faces=[{id:'floor',label:'Đáy ao',origin:[bed.length/2,-bed.depth,-bed.width/2],axis:[0,0,1],flow:[-1,0,0],normal:[0,1,0],width:bed.width,inset:0,travel:bed.length}];
  for(let i=0;i<4;i++){
    const a=corners[i],b=corners[(i+1)%4],width=Math.hypot(b[0]-a[0],b[2]-a[2]);
    const ux=(b[0]-a[0])/width,uz=(b[2]-a[2])/width;
    const run=(i%2?top.length-bed.length:top.width-bed.width)/2,travel=Math.hypot(run,bed.depth);
    faces.push({id:['ab','bc','cd','da'][i],label:'Mái '+['AB','BC','CD','DA'][i],origin:a,axis:[ux,0,uz],
      flow:[-uz*run/travel,-bed.depth/travel,ux*run/travel],normal:[-uz*bed.depth/travel,run/travel,ux*bed.depth/travel],
      width,inset:(width-(i%2?bed.width:bed.length))/2,travel});
  }
  function xyz(f,u,v,n=0){
    return f.origin.map((a,i)=>a+f.axis[i]*u+f.flow[i]*v+f.normal[i]*n);
  }
  function slice(poly,axis,edge,side){
    const result=[];
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length],da=(a[axis]-edge)*side,db=(b[axis]-edge)*side;
      if(da>=0)result.push(a);
      if((da>0&&db<0)||(da<0&&db>0)){
        const t=da/(da-db);result.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);
      }
    }
    return result;
  }
  const area=poly=>Math.abs(poly.reduce((sum,a,i)=>{const b=poly[(i+1)%poly.length];return sum+a[0]*b[1]-b[0]*a[1];},0))/2;
  const strips=[];let duration=0,net=0;
  for(const f of faces){
    f.outline=[[0,0],[f.width,0],[f.width-f.inset,f.travel],[f.inset,f.travel]];
    const count=Math.ceil((f.width-overlap)/(stockWidth-overlap));
    const width=(f.width+(count-1)*overlap)/count;
    for(let j=0;j<count;j++){
      const lo=j*(width-overlap),hi=Math.min(f.width,lo+width);
      const shape=slice(slice(f.outline,0,lo,1),0,hi,-1);
      const newArea=j?slice(shape,0,lo+overlap,1):shape;
      const ms=f.id==='floor'?3500:1350;
      strips.push({f,lo,hi,shape,newArea,start:duration,ms,prior:net});
      net+=area(newArea);duration+=ms;
    }
  }
  function state(phase){
    const t=Math.max(0,Math.min(1,phase))*duration;
    const index=t===duration?strips.length-1:strips.findIndex(s=>t<s.start+s.ms);
    const s=strips[index],fraction=Math.min(1,(t-s.start)/s.ms);
    return {index,fraction,covered:s.prior+area(slice(s.newArea,1,fraction*s.f.travel,-1))};
  }
  const parts=[{id:'roll',label:'Cuộn đang trải'},...faces.map(({id,label})=>({id,label}))];
  function samplePhase(id){
    const strip=id==='roll'?strips[0]:strips.find(s=>s.f.id===id);
    return (strip.start+strip.ms*.53)/duration;
  }
  function partTarget(id,studio=true,phase=samplePhase(id),anchor){
    const s=state(phase), strip=strips[s.index],f=id==='roll'?strip.f:faces.find(v=>v.id===id);
    const v=strip.f===f&&phase<1?f.travel*s.fraction*.55:f.travel*.5;
    const point=anchor||(id==='roll'?xyz(f,(strip.lo+strip.hi)/2,f.travel*s.fraction,.14):xyz(f,strip.f===f&&phase<1?(strip.lo+strip.hi)/2:f.width/2,v));
    const azimuth={floor:.48,ab:.22,bc:-1.28,cd:2.9,da:1.28};
    return {id,label:parts.find(part=>part.id===id).label,point:world(point,studio),anchor,angle:azimuth[f.id],pitch:.87,zoom:id==='roll'?4.1:2.15};
  }
  let cloth;
  function fibres(){
    if(cloth)return cloth;
    cloth=document.createElement('canvas');cloth.width=cloth.height=96;
    const g=cloth.getContext('2d');let seed=311;
    const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
    for(let i=0;i<1400;i++){
      const x=rand()*96,y=rand()*96,a=rand()*Math.PI;
      g.strokeStyle=i%2?'rgba(87,102,94,.13)':'rgba(255,255,255,.54)';g.lineWidth=.7;g.beginPath();g.moveTo(x,y);
      g.lineTo(x+Math.cos(a)*3,y+Math.sin(a)*3);g.stroke();
    }
    return cloth;
  }
  function createLayer(){
    const terrain=banks.createLayer();let hits=[],ctx,pattern,mouth;
    function draw(opts){
      const {context:c,project,studio,phase,angle}=opts;ctx=c;hits=[];
      if(!opts.fabricOnly)terrain.draw({...opts,phase:1,annotations:false});
      const p=v=>project(world(v,studio)),snapshot=state(phase);
      function path(xy){
        const shape=new Path2D();xy.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();return shape;
      }
      const colours=['#dedfd3','#cfcec1','#d9d9cb','#e5e6db','#c8cbbb'];
      c.save();mouth=path(corners.map(p));c.clip(mouth);
      let roll;
      for(let i=0;i<=snapshot.index;i++){
        const strip=strips[i],f=strip.f,frac=i===snapshot.index?snapshot.fraction:1,v=f.travel*frac;
        const screen=(u,v,n=0)=>p(xyz(f,u,v,n)),at=screen(0,0),ux=screen(1,0),vy=screen(0,1);
        const determinant=(ux[0]-at[0])*(vy[1]-at[1])-(vy[0]-at[0])*(ux[1]-at[1]);
        if(determinant<=0)continue;
        const piece=frac===1?strip.shape:slice(strip.shape,1,v,-1);
        if(frac>0&&piece.length>=3){
          const shape=path(piece.map(([u,v])=>screen(u,v)));c.fillStyle=colours[faces.indexOf(f)];c.fill(shape);
          c.save();c.clip(shape);
          pattern??=c.createPattern(fibres(),'repeat');
          c.transform((ux[0]-at[0])/62,(ux[1]-at[1])/62,(vy[0]-at[0])/62,(vy[1]-at[1])/62,at[0],at[1]);
          c.fillStyle=pattern;c.fillRect(-1,-1,f.width*62+2,f.travel*62+2);c.restore();
          c.strokeStyle='#96a195';c.lineWidth=.8;c.stroke(shape);
          if(strip.lo>0){
            const seam=slice(piece,0,strip.lo+overlap,-1);
            c.fillStyle='rgba(119,140,127,.20)';c.fill(path(seam.map(([u,v])=>screen(u,v))));
          }
          const mid=piece.reduce((s,v)=>[s[0]+v[0]/piece.length,s[1]+v[1]/piece.length],[0,0]);
          hits.push({id:f.id,shape,anchor:xyz(f,...mid),inside:true});
        }
        if(i===snapshot.index&&phase<1)roll={strip,v,frac};
      }
      c.restore();
      function label(text,point,active=false){
        if(!opts.frame||opts.fabricOnly)return;
        const [x,y]=p(point),frame=opts.frame;
        c.save();c.font='600 12px system-ui';c.textAlign='center';c.textBaseline='middle';
        const width=c.measureText(text).width+12,cx=x+(active?width/2+12:0),cy=y-(active?22:12);
        if(cx-width/2>=frame.left&&cx+width/2<=frame.right&&cy-9>=frame.top&&cy+9<=frame.bottom){
          const tag=new Path2D();tag.roundRect(cx-width/2,cy-9,width,18,active?4:9);
          c.strokeStyle=active?'#89612d':'#73846a';c.lineWidth=1;
          c.beginPath();c.moveTo(x,y);c.lineTo(cx,cy);c.stroke();
          c.fillStyle=active?'#fff0d5':'#f7f8ed';c.fill(tag);c.stroke(tag);
          c.fillStyle=active?'#704c23':'#3d5545';c.fillText(text,cx,cy);
          if(active)hits.push({id:'roll',shape:tag,anchor:point,inside:false});
        }
        c.restore();
      }
      if(opts.frame&&!opts.fabricOnly)corners.forEach(([x,y,z],i)=>label('ABCD'[i],[x,y+.78,z]));
      if(!roll)return;
      const {strip,v,frac}=roll,f=strip.f;
      const lo=Math.max(strip.lo,f.inset*frac),hi=Math.min(strip.hi,f.width-f.inset*frac);
      if(hi-lo<=.005)return;
      const radius=.09+.17*Math.sqrt(1-frac);
      const ring=(u,r)=>Array.from({length:20},(_,j)=>{
        const a=j*Math.PI/10;return p(xyz(f,u,v+r*Math.cos(a),radius+r*Math.sin(a)));
      });
      c.save();
      // The roll is above the fabric. Below the crest the rim can hide it at low camera angles.
      if(xyz(f,lo,v)[1]<-2*radius)c.clip(mouth);
      const a=ring(lo,radius),b=ring(hi,radius),anchor=xyz(f,(lo+hi)/2,v,radius);
      function paint(points,colour,pickable=false){
        const shape=path(points);c.fillStyle=colour;c.fill(shape);
        if(pickable)hits.push({id:'roll',shape,anchor,inside:xyz(f,lo,v)[1]<-2*radius});
      }
      const eye=[Math.sin(angle)*Math.cos(opts.pitch),Math.sin(opts.pitch),Math.cos(angle)*Math.cos(opts.pitch)];
      const facing=vec=>vec.reduce((sum,n,i)=>sum+n*eye[i],0);
      const along=facing(f.flow),up=facing(f.normal);
      const depthAt=a=>along*Math.cos(a)+up*Math.sin(a);
      const facets=Array.from({length:20},(_,j)=>j).sort((j,k)=>depthAt((j+.5)*Math.PI/10)-depthAt((k+.5)*Math.PI/10));
      for(const j of facets){
        const k=(j+1)%20,t=Math.round(208+30*Math.sin((j+.5)*Math.PI/10));
        paint([a[j],b[j],b[k],a[k]],'rgb('+t+','+(t+1)+','+(t-6)+')',true);
      }
      const turn=v/(.5*(radius+.26));
      const windingPoint=(u,r)=>p(xyz(f,u,v+r*Math.cos(turn),radius+r*Math.sin(turn)));
      if(depthAt(turn)>0){
        c.beginPath();c.moveTo(...windingPoint(lo,radius));c.lineTo(...windingPoint(hi,radius));c.strokeStyle='#acb4a9';c.lineWidth=1;c.stroke();
      }
      const near=facing(f.axis)>=0?hi:lo;
      paint(ring(near,radius),'#a9b0a2',true);paint(ring(near,radius*.83),'#eeeae0');paint(ring(near,radius*.43),'#a88b67');paint(ring(near,radius*.27),'#584b39');
      c.beginPath();c.moveTo(...windingPoint(near,radius*.43));c.lineTo(...windingPoint(near,radius*.88));c.strokeStyle='#989e90';c.lineWidth=.8;c.stroke();
      c.restore();
      label('Dải '+(snapshot.index+1),anchor,true);
    }
    function pick(x,y){
      if(!ctx)return null;ctx.save();ctx.resetTransform();
      const inMouth=ctx.isPointInPath(mouth,x,y);
      const hit=hits.findLast(h=>(!h.inside||inMouth)&&ctx.isPointInPath(h.shape,x,y));ctx.restore();return hit;
    }
    return {draw,pick};
  }
  window.AoLabModels.lot={parts,world,vertices:banks.vertices,createLayer,partTarget,samplePhase,state,faces,strips,net,overlap,stockWidth,runMs:duration,top,bed,
    homePitch:.85,homeAngle:.45,thumbnailPhase:.46};
})();
