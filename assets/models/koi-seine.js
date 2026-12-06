// Koi Company Schleppnetz, 15 × 2 m. Local coordinates and fabric dimensions are metres.
(() => {
  const length=15,height=2,mesh=.007,unit=PondSite.unitsPerMetre,runMs=23000;
  const clamp=n=>Math.max(0,Math.min(1,n)),smooth=n=>{const t=clamp(n);return t*t*(3-2*t);};
  const mix=(a,b,t)=>a+(b-a)*t;
  const world=(p,studio)=>p.map(n=>n*(studio?.31:unit));
  const parts=[
    ['web','Áo lưới',.50,.49,8],['float','Phao nổi',.35,.025,9],
    ['head','Giềng trên',.62,.035,7],['chain','Giềng đáy và xích',.50,.99,9],
    ['wing','Biên kéo hai đầu',1,.50,3.8]
  ].map(([id,label,u,v,zoom])=>({id,label,u,v,zoom}));
  const stageName=p=>p<.15?'Dàn lưới ngang ao':p<.82?'Kéo hai cánh dọc bờ':'Gom đàn ở đầu ao';
  function curveSpan(bow){
    // Arc length of the parabola is 15 m, including the portions carried on the banks.
    let lo=5,hi=7.5;
    for(let i=0;i<23;i++){
      const b=(lo+hi)/2,k=2*bow/b;
      const arc=b*(Math.hypot(1,k)+Math.asinh(k)/k);
      if(arc>length)hi=b;else lo=b;
    }
    return (lo+hi)/2;
  }
  function layout(phase,pond){
    const travel=smooth((phase-.10)/.87),studio=!pond;
    const bow=studio?mix(.65,3.15,smooth(phase)):mix(.78,2.65,travel);
    const half=curveSpan(bow);
    const start=studio?0:-pond.halfLength+.98,finish=studio?0:pond.halfLength-.23;
    const lead=mix(start,finish,travel);
    const barrier=z=>lead-bow*(1-(z/half)**2);
    function point(u,v){
      const q=2*u-1,z=q*half,curvature=bow*(1-q*q);
      const ripple=Math.sin(u*29+.7)*Math.sin(Math.PI*v)*.065;
      if(studio)return [z,1-height*v-.04*Math.sin(u*Math.PI),curvature-bow*.48+.16*Math.sin(v*Math.PI)+ripple];
      const x=barrier(z),bank=pond.floor(x,z),depth=Math.max(0,pond.water-bank);
      const crown=Math.max(bank+.15,pond.water+.055);
      // Extra drop drapes behind the weighted foot as the sheet runs up each slope.
      const surplus=Math.max(0,height-(crown-bank)),trail=surplus*.45*smooth(v);
      const xx=x-trail+.035*Math.sin(u*28)*Math.sin(Math.PI*v);
      const floor=pond.floor(xx,z),drop=smooth(phase/.10);
      return [xx,mix(crown-.065*v,Math.max(floor+.012,mix(crown,bank+.012,v)),drop),z+ripple*Math.min(1,depth)];
    }
    function fish(i,count,time){
      const f=(i*.61803398875+.26)%1;
      const lateral=(2*(i+.5)/count-1)*mix(.87,.40,travel);
      const z=pond.halfWidth*(lateral+.017*Math.sin(time*.62+i));
      const ahead=barrier(z)+.45,end=pond.halfLength-.52;
      const x=mix(ahead,end,.10+.79*f+.035*Math.sin(time*.7+i*1.2));
      return [x,Math.max(pond.floor(x,z)+.12,pond.water-.16-.035*(i%3)),z];
    }
    return {point,barrier,fish,distance:lead-start,travel,half};
  }
  // A repeating diamond tile replaces individual strands at whole-pond distances.
  function yarnTile(){
    const tile=document.createElement('canvas');tile.width=tile.height=32;
    const c=tile.getContext('2d');
    for(const [color,w] of [['#283936',3.4],['#5b6356',1.15]]){
      c.strokeStyle=color;c.lineWidth=w;c.beginPath();
      for(const x of [-32,0,32]){
        c.moveTo(x-16,0);c.lineTo(x+16,32);
        c.moveTo(x+16,32);c.lineTo(x+48,0);
      }
      c.stroke();
    }return tile;
  }
  function createLayer(){
    let ctx,hits=[],pattern,swatch;
    function draw(opts){
      const {context:c,project,studio,phase,angle,pitch,haul}=opts;
      ctx=c;hits=[];swatch??=yarnTile();pattern??=c.createPattern(swatch,'repeat');
      const frame=haul||layout(phase),at=frame.point,p=(u,v)=>project(world(at(u,v),studio));
      const width=opts.scale*(studio?.31:unit),rows=4,columns=52;
      const step=Math.max(mesh,mesh*Math.ceil(5/Math.max(.01,width*mesh)));
      const path=pts=>{const h=new Path2D();pts.forEach(([x,y],i)=>i?h.lineTo(x,y):h.moveTo(x,y));return h;};
      function stroke(pts,col,lw){
        const h=path(pts);c.strokeStyle=col;c.lineWidth=lw;c.stroke(h);return h;
      }
      function hit(id,shape,u,v,line=0){hits.push({id,shape,u,v,line});}
      const panes=[];
      for(let i=0;i<columns;i++){
        const u=i/columns,m=(i+.5)/columns,a=at(m,.5);
        const depth=a[0]*Math.sin(angle)+a[2]*Math.cos(angle);
        panes.push({u,m,r:(i+1)/columns,depth:depth*Math.cos(pitch)+a[1]*Math.sin(pitch)});
      }
      c.save();c.lineCap='round';c.lineJoin='round';
      for(const {u,m,r} of panes.sort((a,b)=>a.depth-b.depth)){
        for(let j=0;j<rows;j++){
          const v=j/rows,b=(j+1)/rows;
          const a=p(u,v),end=p(r,v),bottom=p(u,b),corner=p(r,b);
          const shape=path([a,end,corner,bottom]);shape.closePath();
          const du=length/columns/step*32,dv=height/rows/step*32;
          const x=(end[0]-a[0])/du,y=(end[1]-a[1])/du,k=(bottom[0]-a[0])/dv,l=(bottom[1]-a[1])/dv;
          const startU=u*length/step*32,startV=v*height/step*32;
          c.fillStyle=studio?'rgba(39,54,51,.17)':'rgba(29,59,55,.23)';c.fill(shape);
          if(Math.abs(x*l-y*k)>1e-6){
            pattern.setTransform(new DOMMatrix([x,y,k,l,a[0]-x*startU-k*startV,a[1]-y*startU-l*startV]));
            c.fillStyle=pattern;c.fill(shape);
          }
          hit('web',shape,m,(v+b)/2);
        }
        for(const [id,v,col,thick] of [['head',.024,'#434d45',.021],['chain',.986,'#333b36',.042]]){
          const a=p(u,v),b=p(r,v),lw=Math.max(id==='chain'?2:1.3,width*thick);
          const shape=stroke([a,b],col,lw);
          stroke([a,b],id==='head'?'#a19c7f':'#797c6d',lw*.31);
          hit(id,shape,m,v,Math.max(lw+4,7));
        }
      }
      // The chain is enclosed in its hem. A short cutaway is shown only in its detail view.
      if(studio&&opts.seineDetail?.id==='chain'){
        const center=Math.max(.022,Math.min(.978,opts.seineDetail.u??.5));
        const start=center-.022,end=center+.022;
        stroke([p(start,.986),p(center,.986),p(end,.986)],'#adb0a2',Math.max(2,width*.041));
        for(let i=0;i<27;i++){
          const u=mix(start,end,(i+.5)/27),a=p(u,.986),b=p(u+.001,.986);
          c.beginPath();c.ellipse(...a,Math.max(1,width*.016),Math.max(.75,width*(i%2?.004:.009)),Math.atan2(b[1]-a[1],b[0]-a[0]),0,2*Math.PI);
          c.strokeStyle=i%2?'#59605d':'#414c49';c.lineWidth=Math.max(.8,width*.003);c.stroke();
        }
      }
      for(const u of [0,1]){
        const coords=Array.from({length:11},(_,i)=>p(u,i/10));
        const shape=stroke(coords,'#485148',Math.max(2,width*.023));
        hit('wing',shape,u,.50,9);
      }
      for(let i=0;i<30;i++){
        const u=(i+.5)/30,a=p(u,.025),b=p(u+.001,.025),direction=Math.atan2(b[1]-a[1],b[0]-a[0]);
        const length=Math.max(2.1,width*.067),radius=Math.max(1.4,width*.036);
        const gradient=c.createLinearGradient(a[0],a[1]-radius,a[0],a[1]+radius);
        gradient.addColorStop(0,'#c28960');gradient.addColorStop(.42,'#9c6247');gradient.addColorStop(1,'#654537');
        const shape=new Path2D();shape.ellipse(...a,length,radius,direction,0,2*Math.PI);
        c.fillStyle=gradient;c.fill(shape);c.lineWidth=.75;c.strokeStyle='#54473a';c.stroke(shape);hit('float',shape,u,.025,3);
      }
      c.restore();
    }
    function pick(x,y,pad=0){
      if(!ctx)return null;ctx.save();ctx.resetTransform();
      const result=hits.findLast(h=>{ctx.lineWidth=h.line+pad;return ctx.isPointInPath(h.shape,x,y)||(h.line&&ctx.isPointInStroke(h.shape,x,y));});
      ctx.restore();return result;
    }
    return {draw,pick};
  }
  function drawMap(canvas,pond,haul,school){
    const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
    const scale=Math.min((w-30)/(2*pond.halfLength),(h-18)/(2*pond.halfWidth));
    const px=x=>w/2+x*scale,py=z=>h/2+z*scale;
    c.fillStyle='#f2eee1';c.fillRect(0,0,w,h);c.beginPath();
    c.roundRect(px(-pond.halfLength),py(-pond.halfWidth),2*pond.halfLength*scale,2*pond.halfWidth*scale,6);
    c.fillStyle='#bed8c9';c.fill();c.save();c.clip();
    c.beginPath();
    for(let i=0;i<=40;i++){
      const z=(i/20-1)*pond.halfWidth,x=haul.barrier(z);
      if(i)c.lineTo(px(x),py(z));else c.moveTo(px(x),py(z));
    }
    c.strokeStyle='#34584a';c.lineWidth=3;c.stroke();
    c.lineTo(px(pond.halfLength),py(pond.halfWidth));c.lineTo(px(pond.halfLength),py(-pond.halfWidth));
    c.closePath();c.fillStyle='rgba(68,133,107,.23)';c.fill();
    for(const [x,,z] of school){
      c.beginPath();c.ellipse(px(x),py(z),4.8,2.3,-.16,0,Math.PI*2);c.fillStyle='#315f51';c.fill();
    }
    for(let i=0;i<30;i++){
      const [x,,z]=haul.point((i+.5)/30,.025);
      c.beginPath();c.arc(px(x),py(z),2.1,0,2*Math.PI);c.fillStyle='#ae7654';c.fill();
    }
    c.restore();
  }
  function partTarget(id,phase=.52,location){
    const item=parts.find(p=>p.id===id);if(!item)return null;
    const {u,v}=location||item;
    return {...item,u,v,point:world(layout(phase).point(u,v),true),angle:.20,pitch:id==='chain'?.12:.27};
  }
  window.AoLabModels['luoi-keo']={parts,world,vertices:[{pos:[0,-1.05,0]}],partTarget,createLayer,layout,drawMap,runMs,stageName,
    homeAngle:.33,homePitch:.48,thumbnailPhase:.55};
})();
