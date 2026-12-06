/* Orthographic projection. Coordinates are [east, elevation, south]. */
(() => {
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  const projectionLength=Math.hypot(.46,.9);
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const lerp = (a, b, n) => a + (b-a)*n;
  const rect = (w,d,y=0) => [[-w,y,-d],[w,y,-d],[w,y,d],[-w,y,d]];
  const shade = (hex, factor) => '#' + [1,3,5].map(i => clamp(Math.round(parseInt(hex.slice(i,i+2),16)*factor),0,255).toString(16).padStart(2,'0')).join('');
  const models = new WeakMap();
  const sensors=[['ph',5,0,1.66,-1.56,.46],['nhiet',5,1,2.33,-1.44,.46],
    ['oxy',5,2,2.33,-.80,.48],['muc',5,3,1.05,-1.02,.55]];
  const aerator=['suc',6,2,-1.65,3.02,.85];
  const screenUnit=['luoi-loc',3,1,-3.94,-.91,.90];
  const inletUnit=['ong',3,2,-4.65,1.18,.50];
  const sampleUnit=['may-do',3,4,.88,3.12,1];
  const benchHeight=.35,cupLevel=.76,cupRim=.91;
  const testerTip=dip=>1.02-.44*dip;
  const scaleUnit=['can-mau',4,1,.42,3.31,1];
  const scaleBench=.32;
  const bagUnit=['tui',4,0,-.62,.60,.84];
  const staffUnit=['thuoc',3,3,1.50,.78];
  const elevationAtDepth=(tank,cm)=>(tank?-.48:-.70)+cm*(tank?.99:.73)/170;
  const screenBase=tank=>tank?.73:.20;
  const feeder=['may-cho-an',7,0,-2.9,.77,.98];
  const station=['tram',5,4,2.40,-2.79,.92];
  function createViewerFloor(canvas,model){
    const floor=document.createElement('canvas');
    floor.className='viewer-floor';
    floor.setAttribute('aria-hidden','true');
    canvas.before(floor);
    const ctx=floor.getContext('2d');
    // A single world-space plane sits just underneath the object.
    const y=model?.floorHeight??(model?model.vertices.reduce((low,v)=>Math.min(low,model.world(v.pos,true)[1]),0)-.04:-.04);
    const step=.32,count=30,radius=step*count;
    const paths=[[],[]].map(()=>[new Path2D(),new Path2D()]);
    for(let i=-count;i<=count;i++){
      const [alongX,alongZ]=paths[Number(i%5===0)],p=i*step;
      alongX.moveTo(-radius,p);alongX.lineTo(radius,p);
      alongZ.moveTo(p,-radius);alongZ.lineTo(p,radius);
    }
    let previous='';
    return function drawFloor(project,w,h,dpr){
      const [x,y0]=project([0,y,0]),[xx,yx]=project([1,y,0]),[xz,yz]=project([0,y,1]);
      const a=xx-x,b=yx-y0,c=xz-x,d=yz-y0;
      const key=[x,y0,a,b,c,d,w,h,dpr].join('/');
      if(key===previous)return;
      previous=key;
      // Match the model's projection, including its moving pivot during a close-up.
      if(floor.width!==Math.round(w*dpr)||floor.height!==Math.round(h*dpr)){
        floor.width=Math.round(w*dpr);floor.height=Math.round(h*dpr);
      }
      ctx.resetTransform();ctx.clearRect(0,0,floor.width,floor.height);
      const area=Math.abs(a*d-b*c);
      if(area<.001)return;
      ctx.setTransform(a*dpr,b*dpr,c*dpr,d*dpr,x*dpr,y0*dpr);
      const ink=ctx.createRadialGradient(0,0,0,0,0,radius);
      ink.addColorStop(0,'#64727e');ink.addColorStop(.46,'#64727ed9');ink.addColorStop(1,'#64727e00');
      ctx.strokeStyle=ink;
      const normalScales=[area/Math.hypot(a,b),area/Math.hypot(c,d)];
      paths.forEach((directions,major)=>directions.forEach((path,axis)=>{
        const normalScale=normalScales[axis],gap=normalScale*step*(major?5:1);
        // Fade edge-on lines before they overlap. Stroke widths stay in screen pixels.
        if(gap<2)return;
        ctx.globalAlpha=(major?.30:.19)*clamp((gap-2)/8,0,1);
        ctx.lineWidth=(major?1:.75)/normalScale;ctx.stroke(path);
      }));
    };
  }
  function renderer(canvas) {
    const c = canvas.getContext('2d');
    let w,h,scale,cx,cy,angle,depthScale=.46,heightScale=.9,origin=[0,0,0],unit=1,fishKind='tilapia';
    let hits=[], tracing=null,frameCenter=[],baseScale=0;
    const probeLayers=new Map();
    let gpuStudio,useGpu=false,moving=false,viewerFloor=null;
    let viewFrame=null,measureFrame=null,pondKind=null,layoutLines=false,bankLines=false,modelPhase=1;
    let bedCut=true;
    let bagRelease=0,weighSample=null,seineDetail=null,augerCut=true;
    const seineMap=document.getElementById('seine-map');
    let sampleRow=2,studioProbe=null,pitch=0,probeWaterline=0,tracePart=null,isolatedPart=-1,valveOpening=0,drainOpening=0,showScreenInterior=false;
    function drawProbe(id,phase,fabricOnly=false,haul=null,piece=null,pelletTrack=null){
      if(!probeLayers.has(id)){
        const data=piece??window.AoLabModels[id];probeLayers.set(id,data.createLayer?data.createLayer():window.createObjectLayer(data));
      }
      const layer=probeLayers.get(id);
      layer.draw({context:c,project,bedCut,pelletTrack,fishKind,haul,seineDetail,augerCut,weigh:id==='can-mau'?weighSample:null,drawOtherFish:(point,mm)=>at(point,40*mm,()=>fish(0,-.24,0,1,0)),release:id==='tui'?bagRelease:0,fabricOnly,frame:['lot','bat','neo'].includes(id)&&!fabricOnly?viewFrame:measureFrame,pond:pondKind,annotations:id==='bo'?bankLines:id==='coc'?layoutLines:studioProbe==='dat'&&Boolean(measureFrame),lcdRow:id==='may-do'?sampleRow:2,studio:Boolean(studioProbe),phase,cutaway:id==='luoi-loc'&&!studioProbe&&showScreenInterior,valveOpening:id==='xa'&&!studioProbe?drainOpening:valveOpening,tracePart,isolatedPart,angle,pitch,waterline:probeWaterline,scale:unit*scale,w,h,moving});
      if(tracing){tracing.mask=layer.pick;delete tracing.top;}
    }
    function selectable(id,point,zoom,paint) {
      const hit={id,point,zoom,shapes:[],left:Infinity,right:-Infinity,top:Infinity,bottom:-Infinity};
      tracing=hit;
      paint();
      tracing=null;
      if(hit.shapes.length||hit.mask)hits.push(hit);
    }
    function trace(points,fill,width) {
      if(!tracing)return;
      const path=new Path2D();
      points.forEach(([x,y],i)=>{
        if(i)path.lineTo(x,y);else path.moveTo(x,y);
        tracing.left=Math.min(tracing.left,x-width/2);tracing.right=Math.max(tracing.right,x+width/2);
        tracing.top=Math.min(tracing.top,y-width/2);tracing.bottom=Math.max(tracing.bottom,y+width/2);
      });
      if(fill)path.closePath();
      tracing.shapes.push({path,fill,width});
    }
    function project([x,y,z]) {
      x=x*unit+origin[0]; y=y*unit+origin[1]; z=z*unit+origin[2];
      return [cx+(x*cos(angle)-z*sin(angle))*scale,cy+((x*sin(angle)+z*cos(angle))*depthScale-y*heightScale)*scale];
    }
    function depth(p) { return p[0]*sin(angle)+p[2]*cos(angle); }
    function path(points, fill, stroke, width=1, closed=true) {
      c.beginPath();
      const pixels=points.map(project);
      trace(pixels,Boolean(fill),width);
      pixels.forEach(([x,y],i) => i ? c.lineTo(x,y) : c.moveTo(x,y));
      if(closed)c.closePath();
      if(fill){c.fillStyle=fill;c.fill();}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke();}
    }
    const line=(a,b,col='#425f51',width=1.3)=>path([a,b],null,col,width,false);
    const dot=(p,r,col)=>{
      const [x,y]=project(p),radius=Math.max(.55,r*unit*scale);
      c.beginPath();c.arc(x,y,radius,0,TAU);c.fillStyle=col;c.fill();
      if(tracing){
        const path=new Path2D();path.arc(x,y,radius,0,TAU);tracing.shapes.push({path,fill:true,width:0});
        tracing.left=Math.min(tracing.left,x-radius);tracing.right=Math.max(tracing.right,x+radius);
        tracing.top=Math.min(tracing.top,y-radius);tracing.bottom=Math.max(tracing.bottom,y+radius);
      }
    };
    function solid(lower, upper, col, top=col) {
      const faces = lower.map((v,i)=>{
        const j=(i+1)%lower.length;
        return {pts:[v,lower[j],upper[j],upper[i]],z:(depth(v)+depth(lower[j]))/2,light:.80+.12*sin(i*TAU/lower.length-.6)};
      });
      for(const f of faces.sort((a,b)=>a.z-b.z))path(f.pts,shade(col,f.light),shade(col,f.light*.94),.55);
      path(upper,top,shade(col,.78),.6);
    }
    const box=(x,y,z,sx,sy,sz,col,top=col)=>{
      const points=rect(sx/2,sz/2).map(([a,_,b])=>[x+a,y,z+b]);
      solid(points,points.map(([a,b,d])=>[a,b+sy,d]),col,top);
    };
    const ring=(x,y,z,r,n=14,rz=r)=>Array.from({length:n},(_,i)=>[x+r*cos(TAU*i/n),y,z+rz*sin(TAU*i/n)]);
    const tube=(x,y,z,r,height,col,r2=r,n=14)=>solid(ring(x,y,z,r,n),ring(x,y+height,z,r2,n),col,shade(col,1.07));
    const rod=(a,b,r,col)=>{const width=Math.max(1,scale*unit*r);line(a,b,shade(col,.72),width);line(a,b,col,width*.7);};
    function at(pos,m,fn) {
      const old=origin, u=unit;origin=old.map((n,i)=>n+u*pos[i]);unit*=m;
      fn();origin=old;unit=u;
    }
    function paintTilapia(center,length,yaw,gape=0,swim=0){
      const model=window.AoLabModels['ro-phi-truong-thanh'];
      const [x,y,z]=center,pixels=length*unit*scale,screen=project(center);
      if(screen[0]+pixels<0||screen[0]-pixels>w||screen[1]+pixels<0||screen[1]-pixels>h)return;
      model.drawFish(c,screen,pixels/300,angle+yaw,pitch,gape,swim);
      if(tracing){
        const dx=.5*length*cos(yaw),dz=.5*length*sin(yaw),dy=length*.16;
        trace([[x-dx,y,z-dz],[x,y+dy,z],[x+dx,y,z+dz],[x,y-dy,z]].map(project),true,2);
      }
    }
    function fish(x,y,z,m,t,yaw=0) {
      at([x,y,z],m,()=>{
        const carp=fishKind==='carp', cat=fishKind==='catfish';
        const bodyColor=cat?'#636f70':carp?'#c69b60':'#829f8f';
        const len=cat?1.42:1.06, ht=cat?.72:carp?1.05:1;
        const side=cos(angle+yaw)>=0?1:-1;
        const pp=(x,y,z=0)=>[x*len*cos(yaw)-z*side*sin(yaw),y*ht,x*len*sin(yaw)+z*side*cos(yaw)];
        const fin=(pts,col)=>path(pts.map(q=>pp(...q)),col,shade(col,.77),.65);
        const wag=.14*sin(t*4+x);
        const tailShape=cat?[[-.54,.35,0],[-.89,.49,wag],[-1.02,.37,wag],[-1.04,.18,wag],[-.93,.04,wag],[-.54,.15,0]]:[[-.55,.27,0],[-1.03,.59,wag],[-.88,.25,wag],[-1.0,-.02,wag],[-.55,.16,0]];
        fin(tailShape,shade(bodyColor,.79));
        const dorsal=cat?[[-.66,.32,0],[-.61,.48,0],[-.15,.56,0],[.30,.52,0],[.39,.45,0]]:[[-.53,.40,0],[-.49,carp?.47:.67,0],[-.31,carp?.52:.61,0],[.12,carp?.71:.65,0],[.39,.47,0]];
        fin(dorsal,shade(bodyColor,.79));
        for(let i=0;i<6;i++)line(pp(-.48+i*.13,.44),pp(-.43+i*.13,.55),shade(bodyColor,1.14),.55);
        fin([[-.36,.13],[-.47,-.035],[-.02,.09]],shade(bodyColor,.76));
        const bodyPts=cat?[[-.73,.27],[-.52,.36],[-.09,.43],[.30,.45],[.56,.42],[.72,.33],[.79,.27],[.70,.21],[.32,.16],[-.15,.13],[-.51,.18]]:[[-.69,.26],[-.45,.40],[-.16,.49],[.18,.51],[.43,.45],[.66,.36],[.75,.25],[.61,.20],[.40,.12],[.07,.075],[-.28,.11],[-.49,.18]];
        fin(bodyPts,bodyColor);
        fin([[-.60,.22],[-.26,.21],[.10,.20],[.46,.24],[.69,.26],[.59,.19],[.28,.11],[.03,.08],[-.32,.13]],shade(bodyColor,1.20));
        if(!cat){
          for(let i=0;i<9;i++)for(let j=0;j<3;j++){
            const xx=-.42+i*.081, yy=.23+j*.064+.014*(i%2);
            path([pp(xx,yy+.032,.013),pp(xx+.032,yy,.014),pp(xx+.058,yy+.023,.015)],null,shade(bodyColor,.82),.53,false);
          }
          if(!carp)for(let i=0;i<6;i++)line(pp(-.43+i*.13,.385+.033*sin(i*.52),.017),pp(-.39+i*.13,.24,.018),'#64887c',1.15);
        }
        fin([[.16,.31,.022],[-.10,.16,.07],[.14,.18,.09],[.28,.27,.024]],shade(bodyColor,.80));
        path([pp(.41,.40,.03),pp(.34,.30,.04),pp(.39,.21,.03)],null,shade(bodyColor,.68),.85,false);
        dot(pp(.53,.355,.035),.048,'#eee0aa');dot(pp(.54,.357,.044),.030,'#273c35');
        line(pp(.63,.24,.03),pp(.73,.25,.03),shade(bodyColor,.60),.8);
        if(cat||carp){
          const reach=cat?.46:.18;
          for(let i=0;i<(cat?4:2);i++)
            path([pp(.68,.24,.03),pp(.73+reach*.43,.22,.06+i*.06),pp(.70+reach,.18-i*.048,.06+i*.09)],null,shade(bodyColor,.68),.85,false);
        }
      });
    }
    const model=(id,p,t)=> {
      if(window.AoLabModels?.[id]){drawProbe(id,studioProbe?p:id==='tui'?t/7:1);return;}
      const pulse=.5+.5*sin(t*3);
      switch(id){
        case 'nen-be':{
          box(0,0,0,2.4,.19,1.6,'#9e835e');
          box(0,.19,0,2.28,.14,1.50,'#b2ad9a');
          box(0,.33,0,2.20,.10+.21*p,1.45,'#a6b2a8');
          tube(.45,.43+.21*p,.25,.13,.025,'#536e65');
          break;}
        case 'thanh-be':case 'kin-nuoc':{
          box(0,0,0,2.25,.15,1.52,'#93a198');
          const high=id==='thanh-be'?.15+.74*p:.85;
          const walls=[[0,-.72,2.25,.11],[0,.72,2.25,.11],[-1.07,0,.11,1.43],[1.07,0,.11,1.43]];
          walls.sort((a,b)=>depth([a[0],0,a[1]])-depth([b[0],0,b[1]]));
          walls.forEach(([x,z,sx,sz],i)=>{if(i===2&&id==='kin-nuoc')path(rect(1.0,.64,.19+.55*p),'#80c6bc');box(x,.15,z,sx,high,sz,'#a8b5ac','#ced5bd');});
          break;}
        case 'cong-bo':{
          box(0,0,0,1.22,.62,1.27,'#a48a63','#b5b48a');
          rod([-.99,.27,.38],[1.04,.27,.38],.39,'#9caaa5');
          for(let i=0;i<6*p;i++)dot([.97+.23*((t*.55+i/6)%1),.19-.12*((t*.55+i/6)%1),.38],.045,'#62b2ac');
          break;}
        case 'thuoc':
          box(0,0,0,.28,1.82,.14,'#ebc878');
          for(let i=1;i<12;i++)line([-.14,i*.145,.08],[i%2?-.035:.09,i*.145,.08],'#384f46',1.5);
          path(rect(.80,.47,.25+p*1.17),'rgba(61,168,166,.46)','#3e9f99',1);break;
        case 'ca':fish(.36*sin(t),.45,.03*cos(t),1.18+.34*p,t);break;

      }
    };
    function tree(x,z,m,col){
      at([x,0,z],m,()=>{
        tube(0,0,0,.11,1.03,'#967950',.081,7);
        solid(ring(0,.76,0,.59,7),ring(.03,1.36,0,.48,7),col);
        solid(ring(.03,1.36,0,.48,7),ring(0,1.73,0,.17,7),shade(col,1.07));
      });
    }
    function cabin(){
      box(0,0,0,1.40,.15,.99,'#ab9c78');box(0,.15,0,1.29,.78,.88,'#e0c99d');
      for(let i=0;i<5;i++)line([-.62,.22+i*.135,.447],[.62,.22+i*.135,.447],'#ab956e',.7);
      box(-.23,.15,.454,.34,.58,.03,'#526c62');box(.26,.53,.46,.28,.26,.035,'#779f9b');
      for(let i=0;i<2;i++){
        const z=i===0?-.61:.61;
        path([[-.81,.92,z],[.81,.92,z],[.81,1.34,0],[-.81,1.34,0]],i?'#55786c':'#6f9381','#46685d',1);
        for(let j=0;j<8;j++)line([-.71+j*.2,.93,z],[-.71+j*.2,1.34,0],'#89a38d',.6);
      }
    }
    function draw(opts,t) {
      bedCut=opts.bedCut??true;
      augerCut=opts.augerCut??true;viewFrame=opts.frame;bankLines=Boolean(opts.bankLines);modelPhase=opts.p??opts.phase??1;
      layoutLines=Boolean(opts.layoutLines);pondKind=opts.pond;
      measureFrame=opts.siteLines||layoutLines||bankLines?opts.frame:null;
      hits=[];draw.annotation=null;moving=Boolean(opts.moving);tracePart=opts.tracePart??null;
      isolatedPart=opts.isolatedPart??-1;valveOpening=opts.sieveFlow>0&&opts.step===1?1:(opts.valveOpening??1);drainOpening=opts.drainOpening??0;
      sampleRow=opts.sampleRow??2;bagRelease=opts.release??0;weighSample=opts.weigh??null;seineDetail=opts.seineDetail;
      showScreenInterior=opts.stage===3&&(opts.step===1||opts.step===2);
      const {width,height}=canvas.getBoundingClientRect();if(!width||!height)return;
      const dpr=Math.min(devicePixelRatio||1,2);
      if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr)){canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);}
      c.setTransform(dpr,0,0,dpr,0,0);w=width;h=height;c.clearRect(0,0,w,h);
      const detail=!!opts.object;fishKind=opts.fish||'tilapia';angle=opts.angle;cx=w*.50;cy=h*(opts.specimen?.76:detail?.68:.52);
      studioProbe=window.AoLabModels?.[opts.object]?opts.object:null;pitch=opts.pitch??Math.atan2(.46,.9);
      depthScale=opts.pitch==null ? .46 : projectionLength*sin(opts.pitch);
      heightScale=opts.pitch==null ? .9 : projectionLength*cos(opts.pitch);
      scale=detail?Math.min(w/4.4,h/3.25):Math.min(w/15.5,h/9.5);
      if(opts.frame&&!detail){
        const view=opts.frame;
        cx=view.left+view.width*.50;cy=view.top+view.height*.52;
        // Leave room for the survey dimensions outside the edges of the plot.
        scale=Math.min(view.width/(opts.stage===1?17.3:15.5),view.height/9.5);
      }
      if(studioProbe){scale=Math.min(w/5.15,h/2.9);cx=w*.5;cy=h*.50;}
      if(detail&&opts.frame){
        const view=opts.frame;
        cx=view.left+view.width*.5;cy=view.top+view.height*(studioProbe?.50:.67);
        scale=studioProbe?Math.min(view.width/5.15,view.height/2.9):Math.min(view.width/4.4,view.height/3.25);
      }
      if(studioProbe)scale*=window.AoLabModels[studioProbe].studioFraming?.(opts.p)??1;
      frameCenter=[cx,cy];baseScale=scale;scale*=opts.zoom||1;
      if(opts.pivot){
        const [px,py]=project(opts.pivot);
        cx+=cx-px;cy+=cy-py;
      }
      if(detail&&opts.frame){
        viewerFloor??=createViewerFloor(canvas,window.AoLabModels?.[opts.object]);
        viewerFloor(project,w,h,dpr);
      }
      if(studioProbe&&opts.frame&&window.createProbeStudio&&!window.AoLabModels[studioProbe].createLayer){
        if(gpuStudio===undefined)gpuStudio=window.createProbeStudio(canvas,window.AoLabModels[studioProbe]);
        useGpu=gpuStudio?.draw({angle,pitch,phase:opts.p,valveOpening,tracePart,isolatedPart,scale,x:cx,y:cy,w,h,dpr})??false;
        draw.deferHover=useGpu;
        if(useGpu)return;
      }
      if(detail){
        const span=2.25;
        if(!opts.frame&&!studioProbe&&!opts.icon)for(let i=-4;i<=4;i++){line([i*.48,-.04,-span],[i*.48,-.04,span],'rgba(71,109,87,.14)',.7);line([-span,-.04,i*.48],[span,-.04,i*.48],'rgba(71,109,87,.14)',.7);}
        model(opts.object,opts.p,t);return;
      }
      const {stage:s,step:k,state:v}=opts, done=(a,b=0)=>s>a||(s===a&&k>=b);
      // Reveal the active operation; previously assembled parts stay in place.
      const phase=opts.phase??1;
      const reveal=(chapter,step)=>s===chapter&&k===step?phase:1;
      const site=window.PondSite;
      const adult=fishKind==='tilapia'&&s>=7?window.AoLabModels['ro-phi-truong-thanh']:null;
      const fishLength=adult?adult.lengthCm(opts.fishGrams??v.seed??25)*site.unitsPerMetre/100:0;
      const paintGround=()=>drawProbe('dat',0);
      if(s===1&&k===0)selectable('dat',[0,site.datum,0],1.2,paintGround);else paintGround();
      const tank=opts.pond==='be-xay', earth=opts.pond==='ao-dat';
      const lip=tank&&done(2,1)?lerp(.065,.58,reveal(2,1)):.065;
      const opening=site.opening(opts.pond);
      const outer=rect(4.02,2.50,lip), inner=rect(opening.length*site.unitsPerMetre/2,opening.width*site.unitsPerMetre/2,tank?lip:site.datum), bed=rect(tank?3.8:site.bedLength*site.unitsPerMetre/2,tank?2.28:site.bedWidth*site.unitsPerMetre/2,lerp(.04,site.datum-site.depth*site.unitsPerMetre,reveal(2,0)));
      let paintHarvestBatch=null;
      const structures=[];
      const add=(x,z,fn)=>structures.push({p:[x,0,z],fn});
      function scenery(x,z,r,height,paint){
        add(x,z,()=>{
          const pivot=opts.pivot;
          if(!pivot||opts.zoom<=1.3||depth([x,0,z])<=depth(pivot)){paint();return;}
          const [px,py]=project(pivot),[bx,by]=project([x,0,z]);
          const dx=Math.abs(px-bx)/scale,dy=(by-py)/scale;
          const cover=clamp((r+.3-dx)/.3,0,1)*clamp((dy+r)/.3,0,1)*clamp((height*heightScale+r-dy)/.3,0,1);
          const opacity=1-cover*clamp((opts.zoom-1.3)/1.3,0,1);
          if(opacity>.01){c.save();c.globalAlpha=opacity;paint();c.restore();}
        });
      }
      for(const [x,z,m,col] of [[-4.84,-2.46,1.04,'#74946e'],[-4.55,-3.12,.81,'#8ca875'],[5.34,3.54,.71,'#91aa74'],[-4.95,1.65,.68,'#81a077']])
        scenery(x,z,.60*m,1.73*m,()=>tree(x,z,m,col));
      if(done(3))scenery(3.87,-3.05,1,1.44,()=>at([3.87,.02,-3.05],1.06,cabin));
      const stage2=done(2);
      if(!tank&&s===2&&k===0){
        selectable('bo',[0,site.datum-site.depth*site.unitsPerMetre*phase,0],2,()=>drawProbe('bo',phase));
      }else if(earth&&done(2,1)){
        const active=s===2&&k===1;
        selectable('day-dam',[0,bed[0][1],0],1.8,()=>drawProbe('day-dam',active?phase:1));
      }else if(!tank&&!earth&&s===2&&k===1){
        selectable('lot',[0,bed[0][1],0],2,()=>drawProbe('lot',phase));
      }else if(!tank&&!earth&&s===2&&k===2){
        selectable('bat',[0,bed[0][1],0],2,()=>drawProbe('bat',phase));
      }else if(!tank&&!earth&&s===2&&k===3){
        selectable('neo',[0,site.datum,-opening.width*site.unitsPerMetre/2],2,()=>drawProbe('neo',phase));
      }else if(stage2){
        if(tank)solid(rect(4.02,2.50,.015),outer,'#94a8a0','#bac8bd');
        const mat=tank?'#aab8ae':earth?(done(2,1)?'#b49973':'#c0a783'):done(2,2)?'#3c5552':done(2,1)?'#d9d6b7':'#b29367';
        path(bed,mat);for(let i=0;i<4;i++){const j=(i+1)%4;path([inner[i],inner[j],bed[j],bed[i]],shade(mat,.89+.06*i),'#829180',.6);path([outer[i],outer[j],inner[j],inner[i]],tank?'#d1d4bf':done(2,3)?'#8d9d70':'#b39e73','#89956f',.6);}
        if(!tank&&!earth&&done(2,3))drawProbe('neo',1,true);
        if((tank||earth)&&done(2,3))path(rect(3.94,2.42,.08),null,'#6f795d',1.15);
      }else if(done(1,1)){
        const layout=window.AoLabModels.coc;
        selectable('coc',layout.partTarget('A',pondKind,false).point,2.1,()=>drawProbe('coc',phase));
      }
      const elevationAtLevel=cm=>elevationAtDepth(tank,cm);
      let water=elevationAtLevel(0),span=0;
      if((done(3,2)||opts.inletDepth!=null)&&(opts.inletDepth==null||opts.inletDepth>0)){
        const n=opts.inletDepth!=null?opts.inletDepth/170:clamp(v.level/170,.12,.98)*reveal(3,2);water=elevationAtLevel(n*170);
        span=tank?3.78:2.78+.87*n;
        const dz=tank?2.27:1.31+.85*n;
        let waterInk='#63bab0';
        const fryView=s===4&&fishKind==='tilapia'&&(k===0||k===2)&&opts.zoom>8;
        if(fryView||opts.growthView||opts.seineClose){
          waterInk=c.createLinearGradient(0,0,w*.45,h);
          waterInk.addColorStop(0,'#a3d2c1');waterInk.addColorStop(.45,'#75bcb2');waterInk.addColorStop(1,'#498f91');
        }
        path(rect(span,dz,water),waterInk,'#418f89',1.2);
        if(fryView||opts.growthView){
          const metre=site.unitsPerMetre;
          for(let i=0;i<78;i++){
            const x=(fryView?bagUnit[3]:.10)+metre*(.28+1.14*sin(i*9.47)),z=(fryView?bagUnit[4]:.16)+metre*(1.82*cos(i*3.36));
            const half=metre*(.018+.047*(1+cos(i*2.13))*.5);
            const ps=Array.from({length:9},(_,j)=>{
              const u=j/4-1;
              return [x+u*half,water+.0006,z+metre*.010*cos(u*2.1+i+.5*t)];
            });
            path(ps,null,i%3?'rgba(233,249,217,.30)':'rgba(58,135,132,.27)',1,false);
          }
        }
        for(let i=0;i<25;i++){
          const x=sin(i*12.1)*span*.89,z=sin(i*8.31+.7)*dz*.83,a=.14+.08*sin(i+t);
          path([[x-a,water+.012,z],[x,water+.012,z-.035],[x+a,water+.012,z]],null,i%3?'#90cec2':'#4ca79f',.9,false);
        }
        if(!opts.growthView&&done(6,2)&&(s!==8||opts.harvestEquipment)){
          const [,st,sub,x,z]=aerator;
          const u=opts.inspectId==='suc'?1:reveal(st,sub);
          const disc=[-.42,bed[0][1]+.045,.74], [ax,ay,az]=disc;
          c.save();c.globalAlpha=u;
          // One hose crosses the crest and follows the liner down to a weighted diffuser.
          const crest=[x+.76,lip+.045,2.33];
          path([crest,[x+.78,water+.01,2.0],[x+.88,ay+.035,1.26],[ax-.29,ay+.04,az]],null,'#497c76',Math.max(1.2,scale*.022),false);
          tube(ax,ay,az,.32,.052,'#477873',.30,36);
          tube(ax,ay+.052,az,.26,.018,'#668f85',.245,36);
          for(let i=0;i<30;i++){
            const r=.21*Math.sqrt((i+.5)/30),a=i*2.4;
            dot([ax+r*cos(a),ay+.075,az+r*sin(a)],.008,'#44776d');
          }
          if(v.air){
            const time=opts.bubbleTime??t;
            for(let i=0;i<48;i++){
              const q=(time*(.56+(i%5)*.026)+i*.618)%1,a=i*2.4;
              const r=.23*Math.sqrt((i%17+.5)/17)+q*.15;
              const pos=[ax+r*cos(a)+.033*sin(q*8+a),lerp(ay+.08,water+.012,q),az+r*sin(a)];
              dot(pos,.015+.015*q,'#d3f5e9');
            }
            for(let i=0;i<3;i++){
              const q=(time*.47+i/3)%1;
              path(ring(ax,water+.016,az,.15+.41*q,38),null,'rgba(225,254,239,'+(.68*(1-q)).toFixed(2)+')',1);
            }
          }
          c.restore();
        }
        if(s===8){
          const metre=site.unitsPerMetre,seine=window.AoLabModels['luoi-keo'],sweep=k===0?phase:1;
          const geometry={halfLength:span/metre,halfWidth:dz/metre,water:water/metre,floor(x,z){
            if(tank)return bed[0][1]/metre;
            const slope=clamp(Math.max((Math.abs(x)-site.bedLength/2)/((opening.length-site.bedLength)/2),
              (Math.abs(z)-site.bedWidth/2)/((opening.width-site.bedWidth)/2)),0,1);
            return site.datum/metre-site.depth*(1-slope);
          }};
          const haul=seine.layout(sweep,geometry),target=seine.world(haul.point(.5,.025),false);
          const population=Math.ceil(Math.min(18,5+v.stock/130));
          draw.schoolPointAt=(phase,time)=>{
            const frame=seine.layout(phase,geometry),idx=Math.floor(population/2);
            return seine.world(frame.fish(idx,population,time),false);
          };
          const batch=opts.harvestBatch,crate=window.AoLabModels.sot;
          const layout=batch?crate.route(batch,span,water,opening.length*metre/2):null;
          const reading=opts.scaleReading;
          const remaining=batch?v.stock-batch.previous-(reading?.hasFish?batch.count:0):v.stock;
          const visible=Math.ceil(population*remaining/v.stock);
          const count=batch?Math.min(v.stock,reading?.hasFish?visible+batch.count:Math.max(batch.count,visible)):population;
          const school=Array.from({length:count},(_,i)=>haul.fish(i,population,batch?1.3+4*batch.phase:t));
          const chosen=batch&&(!reading||reading.hasFish)?Array.from({length:Math.min(batch.count,count)},(_,j)=>(Math.floor(count/2)+j)%count):[];
          function specimen(center,yaw,i){
            if(adult)paintTilapia(center,fishLength,yaw,0,4*t+i);
            else fish(...center,.048,t+i,yaw);
          }
          const paintFish=()=>school.forEach((p,i)=>{
            if(chosen.includes(i))return;
            const loc=seine.world(p,false);
            selectable('ca',loc,adult?32:8,()=>adult?paintTilapia(loc,fishLength,.33*sin(i+t*.30),0,4*t+i):fish(...loc,.12+.009*(i%3),t+i,.33*sin(i+t*.30)));
          });
          if(batch){
            paintHarvestBatch=()=>{
              const {basket,pan,start}=layout,mm=crate.installedScale;
              if(reading){
                const away=reading.hasFish?1-reading.transfer:reading.emptyTravel;
                basket[0]-=.22*away;basket[1]+=.11*away;
              }
              const basketCenter=project([basket[0],basket[1]+crate.datum*mm,basket[2]]);
              const panBase=[pan[0],.08,pan[2]];
              selectable('can-thu',pan,18,()=>at(panBase,1,()=>drawProbe('can-thu',0)));
              // Project the changing digits onto the sloping LCD before painting the basket.
              if(reading||batch.weighed){
                const lcd=(x,z)=>project([pan[0]+x*mm,panBase[1]+(HarvestScale.faceY(z)+1)*mm,pan[2]+z*mm]);
                const a=lcd(-91,420),b=lcd(91,420),d=lcd(-91,459);
                const ux=b[0]-a[0],uy=b[1]-a[1],vx=d[0]-a[0],vy=d[1]-a[1];
                if(ux*vy-uy*vx>0){
                  const grams=reading?reading.displayGrams:HarvestScale.rounded(HarvestScale.tare+batch.grams);
                  c.save();c.transform(ux/180,uy/180,vx/40,vy/40,a[0],a[1]);
                  c.fillStyle='#c9dcca';c.fillRect(0,0,180,40);c.fillStyle='#213d31';c.font='bold 28px monospace';
                  c.textAlign='right';c.fillText((grams/1000).toFixed(2),150,31);c.font='14px sans-serif';c.fillText('kg',177,29);c.restore();
                }
              }
              // Carry each fish from its own world position in the closed seine.
              const landed=[],outside=[];
              const scoop=!reading&&batch.count?window.AoLabModels.vot:null;
              const active=Math.min(batch.loaded,batch.count-1);
              let stroke,carried;
              for(let j=0;j<chosen.length;j++){
                const i=chosen[j],src=seine.world(school[i],false);
                const height=Math.max(.012,fishLength*.33);
                const slot=[0,.008+height*(j+.53),(j%2-.5)*.018];
                const q=clamp(batch.loading-j,0,1);
                if(scoop&&j===active)stroke=scoop.stroke(q,src,start,slot);
                if(q>=1){landed.push([basket.map((v,k)=>v+slot[k]),i]);continue;}
                if(q<=0){outside.push([src,i]);continue;}
                if(stroke.inBag)carried=()=>specimen(stroke.fish,.09,i);
                else (stroke.inBasket?landed:outside).push([stroke.fish,i]);
              }
              if(!reading||reading.lots)crate.fieldLayer(c,basketCenter,scale,angle,pitch,false);
              for(const [pos,i] of landed)specimen(pos,.12*(i%3-1),i);
              c.save();
              if(opts.basketCut&&batch.loaded>0)c.globalAlpha=.23;
              if(!reading||reading.lots)crate.fieldLayer(c,basketCenter,scale,angle,pitch,true);
              c.restore();
              if(water>basket[1]&&water<basket[1]+443*mm){
                const radius=mm*(153+.113*(water-basket[1])/mm);
                path(ring(basket[0],water+.001,basket[2],radius+.003,44),null,'rgba(224,249,232,.75)',1.2);
              }
              if(stroke&&batch.phase<.72){
                selectable('vot',stroke.center,15,()=>{
                  scoop.field(c,project,scale,stroke,angle,pitch,carried);
                  const rim=Array.from({length:32},(_,i)=>project(stroke.point([188*cos(TAU*i/32),0,188*sin(TAU*i/32)])));
                  trace(rim,true,4);
                  trace([project(stroke.point([190,0,0])),project(stroke.point([930,0,0],true))],false,9);
                });
              }
              for(const [pos,i] of outside)specimen(pos,.09,i);
              if(batch.count&&batch.phase>.62&&batch.phase<.73){
                for(let i=0;i<9;i++){
                  const f=((batch.phase-.62)*28+i*.37)%1,a=i*2.4;
                  const pos=[basket[0]+cos(a)*.062,basket[1]-.09*f,basket[2]+sin(a)*.058];
                  line(pos,[pos[0],pos[1]-.008,pos[2]],'rgba(110,191,194,.85)',1.5);
                }
              }
              // Keep the inspection pivot at the basket as it moves.
              const pt=[basket[0],basket[1]+.095,basket[2]];
              if(!reading||reading.lots)selectable('sot',pt,23,()=>trace(ring(pt[0],pt[1],pt[2],.089,20).map(project),true,3));
            };
          }
          const paintNet=()=>selectable('luoi-keo',target,2.8,()=>drawProbe('luoi-keo',sweep,false,haul));
          if(sin(angle)<0){paintFish();paintNet();}else{paintNet();paintFish();}
          if(k===0&&seineMap&&!seineMap.closest('section').hidden)seine.drawMap(seineMap,geometry,haul,school);
        }else if(opts.growthView){
          // Observe one representative fish at a fixed camera distance throughout growth.
          const center=[.10,water-.06,.16],yaw=.08*sin(t);
          selectable('ca',center,48,()=>paintTilapia(center,fishLength,yaw,0,4*t));
          const bar=site.unitsPerMetre*.05,left=center[0]-bar/2,y=center[1]-Math.max(.022,fishLength*.31);
          line([left,y,center[2]],[left+bar,y,center[2]],'#315d55',1.5);
          for(const x of [left,left+bar])line([x,y-.0015,center[2]],[x,y+.0015,center[2]],'#315d55',1.5);
          const [tx,ty]=project([center[0],y,center[2]]);
          c.save();c.textAlign='center';c.fillStyle='#254c46';c.font='600 12px system-ui';c.fillText('5 cm',tx,ty+17);c.restore();
        }else if(opts.pelletTime==null&&done(4,2)&&!(s===4&&fishKind==='tilapia')){
          const count=Math.ceil(Math.min(18,5+v.stock/130)*reveal(4,2));
          for(let i=0;i<count;i++){
            const x=span*.72*sin(i*3.15+.4*t+i*.63),z=dz*.77*cos(i*1.32+t*.21);
            const center=[x,water-.035,z];
            selectable('ca',center,adult?32:8,()=>adult?paintTilapia(center,fishLength,.42*cos(t*.4+i),0,4*t+i):fish(x,water-.012,z,.25+(done(7,4)?Math.min(.24,v.days/510):0),t+i));
          }
        }
      }
      // Keep the sensing tip above the bed when the simulated water level drops.
      // The cable, picking pivot and wet/dry boundary follow the same mount.
      function probeMount(equipment,m){
        if(equipment.bankMount==='float')return water-m*equipment.draft+.013*m*sin(t*1.7);
        if(equipment.bankMount==='scale')return scaleBench;
        if(equipment.bankMount==='sample')return testerTip(opts.sampleDip??0);
        if(equipment.bankMount==='staff')return elevationAtLevel(0);
        if(equipment.bankMount==='sieve')return screenBase(tank);
        if(equipment.bankMount==='drain')return elevationAtLevel(equipment.sillCm)+25*m*equipment.installedScale;
        if(equipment.bankMount==='inlet')return (tank?.58:.065)+.69;
        if(equipment.bankMount==='feeding-post')return tank?.85:.52;
        if(equipment.bankMount==='plinth')return tank?.68:.18;
        if(equipment.bankMount)return .05;
        if(equipment.referenceHeightCm!==undefined)return elevationAtLevel(equipment.referenceHeightCm);
        return Math.max(water,bed[0][1]+.06+m*equipment.sinkDepth);
      }
      function drawLevelStation(equipment,x,z,m,u,start,end){
        const face=probeMount(equipment,m),arm=face+m*equipment.bracketHeight;
        const bankZ=-2.67,mm=equipment.installedScale*m;
        add(x,bankZ,()=>{
          c.save();c.globalAlpha=u;
          box(x,.01,bankZ,.23,.055,.23,'#85918c');
          rod([x,.06,bankZ],[x,arm,bankZ],.074,'#9da9a1');
          rod([x,arm,bankZ],[x,arm,z-19*mm],.053,'#9da9a1');
          rod([x,arm*.53,bankZ],[x,arm,bankZ+.41],.035,'#8b9690');
          // The threaded neck passes through the hole in the end plate.
          c.beginPath();
          for(const radius of [19.5,13.3]){
            ring(x,arm,z,radius*mm,32).map(project).forEach(([px,py],i)=>{
              if(i)c.lineTo(px,py);else c.moveTo(px,py);
            });
            c.closePath();
          }
          c.fillStyle='#afb8b1';c.fill('evenodd');
          c.restore();
        });
        // Junction box on the arm protects the four-pin connection.
        const cableX=start[0],boxY=start[1]-.04;
        add(cableX,z+.02,()=>{
          c.save();c.globalAlpha=u;
          rod([x+19*mm,arm,z],[cableX,arm,z],.035,'#9da9a1');
          rod([cableX,arm,z],[cableX,boxY,z],.03,'#9da9a1');
          box(cableX,boxY,start[2],.12,.11,.086,'#758984','#9caca4');
          c.restore();
        });
        c.save();c.globalAlpha=u;
        path([[cableX,boxY,start[2]],[cableX,arm-.04,z-.13],[x+.04,arm-.035,bankZ],
              [end[0]-.08,Math.max(.14,end[1]),end[2]],end],null,'#353a39',Math.max(1,scale*.010),false);
        c.restore();
        if(opts.focus!=='muc'||u<.98)return;
        const gap=face-water,spread=gap*Math.tan(equipment.beamAngleDeg*Math.PI/360);
        const aperture=.035,foot=aperture+spread;
        path(ring(x,water+.005,z,foot,36),'rgba(212,249,240,.23)','#8fdbcf',1);
        for(const side of [-1,1])line([x+side*aperture,face,z],[x+side*foot,water,z],'rgba(224,255,249,.56)',1);
        // Slow outbound pulse and return echo for the installation demonstration.
        const phase=(t%3)/3,travel=1-Math.abs(1-phase*2);
        path(ring(x,face-travel*gap,z,aperture+travel*spread,28),null,phase<.5?'#f4efd0':'#d1f6ef',1.7);
      }
      if(done(5)&&(s!==8||opts.harvestEquipment)){
        sensors.slice(0,s===5?k+1:4).forEach(([id,,i,x,z,m])=>{
          const equipment=window.AoLabModels?.[id];
          if(equipment){
            const u=opts.inspectId===id?1:reveal(5,i), tip=equipment.leadEnd;
            const start=[x+tip[0]*m,probeMount(equipment,m)+(1-u)*.95+tip[1]*m,z+tip[2]*m];
            const joined=opts.inspectId==='tram'?1:done(5,4)?reveal(5,4):0;
            const inlet=window.AoLabModels.tram.inlets[id];
            const end=[station[3]+station[5]*inlet[0],.05+station[5]*inlet[1],station[4]+station[5]*inlet[2]];
            end[1]=lerp(.09,end[1],joined)+(1-joined)*.95*joined;
            if(equipment.referenceHeightCm!==undefined){
              drawLevelStation(equipment,x,z,m,u,start,end);return;
            }
            const controls=[[x+.06,start[1]+.28,z-.19],[2.11+i*.46,.11,-2.68]];
            const wire=Array.from({length:23},(_,j)=>{
              const q=j/22,r=1-q;
              return start.map((v,k)=>r*r*r*v+3*r*r*q*controls[0][k]+3*r*q*q*controls[1][k]+q*q*q*end[k]);
            });
            path(wire,null,'#292d2e',Math.max(1,scale*.014),false);
          }else path([[x,.48,z],[x,.27,-2.30],[2.32+i*.05,.34,-2.56],[2.38,.94,-2.75]],null,'#4e6f62',1.15,false);
        });
      }
      const actualBag=s===4&&fishKind==='tilapia';
      const bagScale=actualBag?site.unitsPerMetre/1000/window.AoLabModels.tui.installedScale:bagUnit[5];
      const features=[['xa',3,0,4.05,.08,.78],screenUnit,inletUnit,[...staffUnit,tank?.99/.73:1],sampleUnit,[...bagUnit.slice(0,5),bagScale],scaleUnit,...sensors,station,aerator,feeder,['sot',8,1,3.86,2.44,.75],['can-thu',8,2,4.62,1.66,.71]];
      if(earth&&done(2,2))add(3.7,1.65,()=>selectable('cong-bo',[3.72,.24,1.65],5,()=>at([3.72,.02,1.65],.5,()=>model('cong-bo',1,t))));
      for(const [id,st,sub,x,z,m] of features){
        if(opts.harvestBatch&&(id==='sot'||id==='can-thu'))continue;
        if(opts.pelletTime!=null||opts.growthView&&opts.zoom>8)continue;
        if(s===8&&st<8&&!opts.harvestEquipment)continue;
        if((!done(st,sub)&&!(id==='ong'&&showScreenInterior))||(id==='tui'&&(s!==4||(k===2&&!actualBag)))||(id==='may-do'&&s>3)||(id==='can-mau'&&s>4))continue;
        const wet=['tui','ph','oxy','nhiet','cam'].includes(id);
        const u=id==='can-mau'||id==='ong'||id==='xa'||id==='luoi-loc'||id==='thuoc'||id==='may-do'||id==='tui'||opts.inspectId===id?1:reveal(st,sub);
        add(x,z,()=>{
          c.save();c.globalAlpha=u;
          const equipment=window.AoLabModels?.[id];
          const base=equipment?probeMount(equipment,m):wet?water:.05;
          const y=base+(1-u)*.95;
          let foreground;
          if(id==='can-mau'){
            const width=.44,depth=.28;
            for(const dx of [-.18,.18])for(const dz of [-.11,.11])box(x+dx,.01,z+dz,.024,scaleBench-.03,.024,'#68736c');
            box(x,scaleBench-.022,z,width,.022,depth,'#a88866','#d0b48b');
            for(let i=-3;i<=3;i++)line([x-width/2,scaleBench+.0001,z+i*.04],[x+width/2,scaleBench+.0001,z+i*.04],'#bea17c',.85);
          }
          if(id==='tui'){
            const ripple=actualBag?bagScale/bagUnit[5]:1;
            for(let i=0;i<2;i++){
              const wave=(t*.30+i*.5)%1;
              path(ring(x,water+.007*ripple,z,(.40+.36*wave)*ripple,52,(.35+.28*wave)*ripple),null,'rgba(229,251,236,'+(.57*(1-wave))+')',1.3);
            }
            if(!bagRelease)foreground=()=>{
              const meniscus=Array.from({length:28},(_,i)=>{
                const a=angle+(i/27-.5)*Math.PI;
                return [x+ripple*.404*sin(a),water+.006*ripple,z+ripple*.345*cos(a)];
              });
              path(meniscus,null,'rgba(228,251,240,.74)',1.3,false);
            };
          }
          if(id==='may-do'){
            // The transparent front of the sample cup is painted after the instrument.
            for(const dx of [-.50,.50])for(const dz of [-.31,.31])box(x+dx,.01,z+dz,.05,benchHeight,.05,'#677776');
            box(x,benchHeight-.05,z,1.21,.05,.82,'#b19a78','#d6c6a7');
            const radius=.225,bottom=benchHeight+.018,hasWater=opts.sampleFilled!==false;
            const circle=(h,r)=>ring(x,h,z,r,52);
            path(circle(bottom,.19),'rgba(197,220,214,.52)','#809b97',1);
            path(circle(cupRim,radius),null,'#748e89',1.4);
            if(hasWater)path(circle(cupLevel,.215),'rgba(102,183,176,.56)','#58a59e',1);
            const arc=(h,r)=>Array.from({length:31},(_,i)=>{
              const a=angle+(i/30-.5)*Math.PI;return [x+Math.sin(a)*r,h,z+Math.cos(a)*r];
            });
            foreground=()=>{
              const lower=arc(bottom,.19),upper=arc(cupRim,radius);
              path([...lower,...upper.slice().reverse()],'rgba(227,240,232,.11)',null);
              if(hasWater)path([...lower,...arc(cupLevel,.215).reverse()],'rgba(71,160,159,.27)',null);
              path(upper,null,'#617e7d',1.5,false);path(lower,null,'#899e98',1,false);
              for(const i of [0,30])line(lower[i],upper[i],'#819b96',1);
              for(let i=1;i<6;i++){
                const h=bottom+i*.082,r=.19+(radius-.19)*(h-bottom)/(cupRim-bottom);
                const a=angle-.55,b=a+(i%2?.22:.42);
                line([x+r*sin(a),h,z+r*cos(a)],[x+r*sin(b),h,z+r*cos(b)],'#6d928f',1);
              }
            };
          }
          if(id==='xa'){
            const mm=m*equipment.installedScale,radius=30.15*mm,edge=site.length*site.unitsPerMetre/2,out=edge+.08;
            // Open inspection trench exposes the dry side of the through-bank fitting.
            const start=x-.35,back=z-.46,front=z+.46;
            path([[start,-.93,back],[edge,-.96,back],[edge,-.96,front],[start,-.93,front]],'#a39b84');
            path([[start,.02,back],[edge,.02,back],[edge,-.96,back],[start,-.93,back]],'#b59c7b');
            path([[start,.02,back],[start,.02,front],[start,-.93,front],[start,-.93,back]],'#c0aa8c');
            const apronEnd=out+1.2,apronY=-1.12;
            path([[edge,-.97,back],[apronEnd,apronY,back],[apronEnd,apronY,front],[edge,-.97,front]],'#aba692','#847e6d',.8);
            for(let i=0;i<21;i++){
              const q=(i*.618)%1,az=z+(.5-(i*.382+i*i*.09)%1)*.72;
              dot([edge+.08+q*1.17,-.99-q*.13,az],.029,i%2?'#c4c2aa':'#92907d');
            }
            const drawOutfall=()=>{
              const inlet=x+44.4*mm;
              const circle=Array.from({length:32},(_,i)=>[radius*cos(i*TAU/32),radius*sin(i*TAU/32)]);
              for(let i=0;i<32;i++){
                const [dy,dz]=circle[i],[ny,nz]=circle[(i+1)%32];
                if((dy+ny)*sin(pitch)+(dz+nz)*cos(angle)*cos(pitch)<0)continue;
                const color=shade('#97a4a4',.88+.12*dy/radius);
                path([[inlet,y+dy,z+dz],[out,y+dy,z+dz],[out,y+ny,z+nz],[inlet,y+ny,z+nz]],color,color,.6);
              }
              if(sin(angle)>0){
                path(circle.map(([dy,dz])=>[out,y+dy,z+dz]),'#a9b2ab');
                path(circle.map(([dy,dz])=>[out,y+.85*dy,z+.85*dz]),'#354846');
              }
              if(drainOpening<=0||opts.inletDepth<=equipment.sillCm)return;
              const head=(opts.inletDepth-equipment.sillCm)/100;
              const reach=.29+.74*Math.sqrt(head),time=opts.bubbleTime??t;
              const startY=y-radius*.5,endY=-.97-(reach+.08)*.15/1.28;
              const stream=q=>[out+q*reach,startY+(endY-startY)*q*q,z];
              path(Array.from({length:16},(_,i)=>stream(i/15)),null,'#75c3c5',Math.max(2,scale*radius*.88*drainOpening),false);
              for(let j=0;j<7;j++)dot(stream((time*.75+j/7)%1),.019,'#d3f4ec');
              path(ring(out+reach+.06,endY+.008,z,.22,24,.135),'#82c4bd');
            };
            if(sin(angle)<=0)drawOutfall();
            else foreground=drawOutfall;
          }
          if(id==='ong'){
            const mm=m*equipment.installedScale;
            const upstream=x-160*mm,outer=upstream-.17;
            rod([outer,.01,z],[outer,y-.14,z],50*mm,'#707884');
            rod([outer,y-.14,z],[outer+.065,y-.044,z],50*mm,'#707884');
            rod([outer+.065,y-.044,z],[upstream,y,z],50*mm,'#707884');
            for(const dx of [-113,-15]){
              const top=y+(dx===-15?-50:-25)*mm;
              box(x+dx*mm,.015,z,.16,top-.015,.39,'#959b8e','#b7bdac');
            }
          }
          if(id==='luoi-loc'){
            const mm=equipment.installedScale*m;
            const scenePoint=([a,b,c])=>[x+a*mm,y+b*mm,z+c*mm];
            const flow=opts.sieveFlow||0,time=opts.sieveTime||0;
            box(x-.10,.01,z,1.23,y-.01,1.5,'#8f9b87','#a3ae99');
            // Flexible reducer connects the pumped d50 line to the stepped hose inlet.
            const valve=window.AoLabModels.ong,end=valve.outletPoint,vm=inletUnit[5];
            const tip=[inletUnit[3]+vm*end[0],probeMount(valve,vm)+end[1]*vm,inletUnit[4]];
            const hoseEnd=scenePoint([0,352,297]),hose=[];
            for(let j=0;j<=24;j++){
              const q=j/24,r=1-q;
              hose.push([lerp(tip[0],hoseEnd[0],q),
                r*r*r*tip[1]+3*r*r*q*(tip[1]-.38)+3*r*q*q* hoseEnd[1]+q*q*q*hoseEnd[1],
                r*r*r*tip[2]+3*r*r*q*tip[2]+3*r*q*q*(hoseEnd[2]+.59)+q*q*q*hoseEnd[2]]);
            }
            path(hose,null,'#394a44',Math.max(1,scale*.128),false);
            path(hose,null,'#65756a',Math.max(1,scale*.092),false);
            const outlet=scenePoint([292,82,-126]),endX=x+1.43;
            rod(outlet,[endX,outlet[1],outlet[2]],.18,'#636f6c');
            foreground=()=>{
              const point=(q,lane,above=0)=>{const p=equipment.screenPoint(q,lane);p[1]+=above;return scenePoint(p);};
              if(showScreenInterior&&(flow>0||time>0)){
                path([[-127,66,-206],[129,66,-206],[129,66,204],[-127,66,204]].map(scenePoint),'rgba(83,166,164,.63)');
              }
              if(flow>0){
                // Sheet over the lip, then discrete streams crossing the slotted steel.
                path([point(0,-112,3),point(0,112,3),point(.67,105,3),point(.67,-105,3)],'rgba(70,178,178,.44)');
                for(let i=0;i<13;i++){
                  const q=.13+.045*i,lane=-98+(i*53)%194,start=point(q,lane,-1);
                  const drop=start[1]-y-66*mm,frac=(time*1.3+i*.618)%1;
                  line(start,[start[0],start[1]-drop,start[2]],'rgba(84,174,177,.64)',Math.max(1,scale*.012));
                  dot([start[0],start[1]-drop*frac,start[2]],.013,'#c6eeee');
                }
                const waterOut=[endX,outlet[1]-.028,outlet[2]],basin=[endX+.33,water+.016,outlet[2]];
                const stream=Array.from({length:16},(_,i)=>{const q=i/15;return [lerp(waterOut[0],basin[0],q),lerp(waterOut[1],basin[1],q*q),basin[2]];});
                path(stream,null,'#76c4c0',Math.max(1.4,scale*.12*Math.sqrt(flow)),false);
                dot(stream[Math.floor(time*18)%16],.016,'#c6eeee');
                const wave=(time*.65)%1;
                path(ring(basin[0],basin[1],basin[2],.08+.18*wave,24),null,'rgba(197,237,222,'+(1-wave)+')',1.2);
              }
              if(!showScreenInterior)return;
              for(const [i,leaf] of equipment.batch.entries()){
                if(time<leaf.start)break;
                const q=leaf.stop*clamp((time-leaf.start)/leaf.travel,0,1),lane=leaf.lane;
                const center=point(q,lane,6),shape=[[0,-25],[12,-9],[14,6],[0,25],[-11,5],[-9,-9]];
                const points=shape.map(([a,b])=>[center[0]+(a+.38*b)*mm,center[1]+b*.57*mm,center[2]+b*mm]);
                path(points,i%2?'#dd9b4c':'#a57035','#704c2e',.7);
                line(points[0],points[3],'#f3c377',.8);
              }
            };
          }
          if(id==='may-cho-an'){
            const mm=m*equipment.installedScale,post=x-187*mm,deck=base-.25;
            // A short deck is anchored on the bank, clear of the pond liner.
            box(-4.25,.01,z,.18,deck,.18,'#7a705a');
            box(-4.12,deck,z,.56,.09,.62,'#897c62','#afa085');
            box(post-.075,deck+.09,z-.10,.13,y+221*mm-deck-.09,.26,'#756f5e','#aaa18c');
            box(post+.04,y+224*mm,z-.06,.48,.035,.40,'#7a8174');
            if(opts.feedPhase>=0&&opts.feedPhase<1){
              const start=y+32*mm,quantity=14+Math.round(opts.feedGrams*.28);
              for(let i=0;i<quantity;i++){
                const travel=(opts.feedPhase-i/quantity*.72)/.28;
                if(travel<0||travel>1.4)continue;
                const q=Math.min(1,travel),a=i*2.4,r=(.055+.29*((i*17)%31)/31)*travel;
                const px=x+cos(a)*r,pz=z+sin(a)*r,py=lerp(start,water+.025,q*q);
                if(travel>1&&i%8===0)path(ring(px,water+.018,pz,.03+(travel-1)*.17,12),null,'#a4dbca',.8);
                const [sx,sy]=project([px,py,pz]);
                window.AoLabModels.cam.stamp(c,sx,sy,Math.max(1,scale*(.022+(i%3)*.004)),i);
              }
            }
          }
          if(equipment?.bankMount==='plinth'){
            box(x,.015,z,1.12,base-.015,.85,'#adb3a2','#cbcfbb');
            const [dx,dy,dz]=equipment.outletPoint;
            const port=[x+m*dx,y+m*dy,z+m*dz];
            path([port,[port[0]+.09,port[1],port[2]],[x+.65,base+.07,z-.18],
              [x+.68,base+.015,z-.39],[x+.70,lip+.035,2.51],[x+.76,lip+.045,2.33]],null,'#3f4946',Math.max(1.4,scale*.025),false);
          }
          if(id==='tram'){
            for(const dx of [-.36,.36]){
              box(x+dx,.01,z-.27,.19,.05,.21,'#85918c');
              rod([x+dx,.05,z-.27],[x+dx,y+1.14*m,z-.27],.067,'#899894');
            }
          }
          if(equipment?.bankMount==='staff'){
            const mm=m*equipment.installedScale;
            probeWaterline=span?(water-base)/mm:0;
            if(span){
              path(ring(x,water+.001,z,.074*m,36),null,'rgba(227,251,236,.68)',1);
              if(cos(angle)>0)foreground=()=>line([x-50.8*mm,water,z+4*mm],[x+50.8*mm,water,z+4*mm],'#137e80',1.5);
            }
          }else if(id==='may-do')probeWaterline=opts.sampleFilled===false?0:Math.max(0,(cupLevel-y)/equipment.installedScale);
          else if(equipment)probeWaterline=equipment.bankMount?0:(equipment.sinkDepth-(y-water)/m)/equipment.installedScale;
          if(id==='may-cho-an'&&s===7){
            const from=opts.hopperTrial,mm=m*equipment.installedScale;
            const mount=[x,y,z],tankTarget=[x,y+177*mm,z];
            selectable(id,[x,y+55*mm,z],3.4,()=>at(mount,m,()=>drawProbe('feeder-base',1,false,null,equipment.feedingPiece('base'))));
            const lidLift=from?.lid??0;
            const cover=()=>selectable(id,[x-132*mm*lidLift,y+(280+72*lidLift)*mm,z],3.4,()=>at([x-132*mm*lidLift,y+72*mm*lidLift,z-52*mm*lidLift],m,()=>drawProbe('feeder-lid',1,false,null,equipment.feedingPiece('lid'))));
            if(lidLift>.25)cover();
            selectable('phieu',tankTarget,3.5,()=>at(mount,m,()=>drawProbe('phieu',from?.fill??1)));
            if(lidLift<=.25)cover();
            if(from?.pour){
              for(let j=0;j<29;j++){
                const q=(from.time*3+j/29)%1,a=j*2.4;
                dot([x+(16*(1-q)+8*cos(a))*mm,y+(333-78*q*q)*mm,z+9*sin(a)*mm],1.8*mm,j%2?'#a2744e':'#775037');
              }
            }
            c.restore();return;
          }
          const paint=()=>at([x,y,z],m,()=>model(id,id==='suc'?Number(v.air):id==='tram'?Number(v.online):u,t));
          if(u>.05)selectable(id,[x,base+m*(equipment?.focusHeight??.58),z],equipment?.focusZoom??clamp(4.2/m,3,9),paint);
          else paint();
          foreground?.();
          c.restore();
        });
      }
      structures.sort((a,b)=>depth(a.p)-depth(b.p)).forEach(o=>o.fn());
      paintHarvestBatch?.();
      if(opts.pelletTime!=null){
        const meal=window.AoLabModels.vit.feedingTrial(opts.pelletTime);
        // Scale up the cutaway and pellets together for this observational view.
        const size=.65,base=[-2.75,water-meal.water*size,-.78];
        at(base,size,()=>{
          box(-1.25,-1.52,0,.19,1.19,.30,'#807866','#ada28a');
          box(-1.25,-.33,0,.92,.10,.56,'#929487','#b4b7ab');
          const upstream=meal.grains.filter(g=>g.state==='auger');
          drawProbe('vit',meal.spin,false,null,null,upstream);
          for(const g of [...meal.grains].sort((a,b)=>depth(a.mouth)-depth(b.mouth))){
            const [x,y,z]=g.mouth,m=.49,cat=fishKind==='catfish',carp=fishKind==='carp';
            if(adult){
              // The mechanism and fish share the magnified cutaway. Its view is independent of pond scale.
              const length=fishLength*10/size;
              const untilBite=g.bite-opts.pelletTime;
              const gape=untilBite>=0?clamp(1-untilBite/.045,0,1):clamp(1+untilBite/.025,0,1);
              paintTilapia([x+length*.5,y,z],length,Math.PI,gape,opts.pelletTime*55+g.i);
            }else fish(x+m*(cat?.79*1.42:.75*1.06),y-m*(cat?.27*.72:.25*(carp?1.05:1)),z,m,opts.pelletTime*15+g.i,Math.PI);
          }
          for(const g of meal.grains){
            if(g.state==='float'){
              const radius=.085+.17*g.drift;
              path(ring(g.p[0],meal.water+.01,g.p[2],radius,30),null,'rgba(223,249,234,.8)',1.4);
            }
            if(g.state==='air'||g.state==='float'){
              const [x,y]=project(g.p);
              window.AoLabModels.cam.stamp(c,x,y,Math.max(2.7,scale*size*.041),g.i);
            }
          }
        });
      }
      if(s===1&&k===0&&measureFrame){
        probeLayers.get('dat').dimensions(v=>project(window.AoLabModels.dat.world(v,false)),angle,measureFrame,w,h,0);
      }
      if(opts.focus && !opts.hideLabel && (!(opts.growthView||opts.harvestBatch)||opts.inspectPoint) && (!['bo','coc','lot','bat','neo','day-dam'].includes(opts.focus)||opts.inspectPoint)) {
        const locations={'nen-be':[0,0,0],'thanh-be':[1.6,lip,2.42],'kin-nuoc':[0,-.42,1.2],'day-dam':[.15,-.64,.56],'cong-bo':[3.78,.24,1.65],dat:[0,.08,0],coc:[3.9,.45,2.42],bo:[.4,-.46,.90],lot:[.4,-.39,.95],bat:[.4,-.38,1.12],neo:[1.87,.08,2.42],ca:[.25,water+.14,.2],'luoi-keo':[-.15,.13,.1]};
        const feature=features.find(f=>f[0]===opts.focus);
        const hit=hits.find(item=>item.id===opts.focus);
        const equipment=window.AoLabModels?.[opts.focus];
        const sensorPoint=equipment&&feature?[feature[3],probeMount(equipment,feature[5])+feature[5]*equipment.focusHeight,feature[4]]:null;
        const pos=hit?.point||locations[opts.focus]||sensorPoint||(feature?[feature[3],.05+.58*feature[5],feature[4]]:null);
        if(opts.focus==='may-do'&&s===3&&k===4){
          callout({id:'may-do',point:[sampleUnit[3]+.18,cupRim,sampleUnit[4]],zoom:5},'Cốc mẫu',opts.frame);
        }else if(opts.focus==='thuoc'&&s===3&&k===3){
          const point=[staffUnit[3]+50.8*feature[5]*equipment.installedScale,water,staffUnit[4]];
          callout({id:'thuoc',point,zoom:equipment.focusZoom},Math.round(opts.inletDepth??v.level)+' cm',opts.frame);
        }else if(pos)callout(opts.inspectPoint?{...hit,id:opts.focus,point:opts.inspectPoint}:hit||{id:opts.focus,point:pos,zoom:equipment?.focusZoom??(feature?clamp(4.2/feature[5],3,9):2.8)},opts.label,opts.frame);
      }
    }
    function callout(hit,label,frame){
      const [x,y]=project(hit.point);
      if(x<0||x>w||y<0||y>h)return;
      c.font='600 12px system-ui';
      const labelWidth=c.measureText(label).width+18;
      const bx=clamp(x+12,6,(frame?.right??w)-labelWidth-6),by=clamp(Math.min(y-52,(hit.top??y)-36),(frame?.top??0)+4,(frame?.bottom??h)-32);
      c.strokeStyle='#355d55';c.lineWidth=1.2;c.beginPath();c.moveTo(x,y);c.lineTo(bx+10,by+28);c.stroke();
      c.fillStyle='#fff';c.beginPath();c.arc(x,y,3.2,0,TAU);c.fill();
      draw.annotation={hit,label,x:bx,y:by};
    }
    draw.worldAt=(x,y,pose)=>{
      if(!baseScale)return null;
      const {angle,pitch,zoom,pivot}=pose, s=baseScale*zoom;
      const across=(x-frameCenter[0])/s;
      if(studioProbe){
        const down=(y-frameCenter[1])/(s*projectionLength);
        return [pivot[0]+across*cos(angle)+down*sin(angle)*sin(pitch),pivot[1]-down*cos(pitch),pivot[2]-across*sin(angle)+down*cos(angle)*sin(pitch)];
      }
      const along=(y-frameCenter[1])/(s*projectionLength*sin(pitch));
      return [pivot[0]+across*cos(angle)+along*sin(angle),pivot[1],pivot[2]+along*cos(angle)-across*sin(angle)];
    };
    draw.pick=(x,y,touch=false)=>{
      const pad=touch?10:4;
      if(studioProbe){
        const part=(useGpu?gpuStudio:probeLayers.get(studioProbe))?.pick(x,y,pad);
        if(!part)return null;
        const model=window.AoLabModels[studioProbe];
        if(studioProbe==='luoi-keo')return model.partTarget(part.id,modelPhase,part);
        if(['lot','bat','neo'].includes(studioProbe))return model.partTarget(part.id,true,modelPhase,part.anchor);
        if(studioProbe==='day-dam')return model.partTarget(part.id,true,part.anchor);
        if(studioProbe==='bo')return model.partTarget(part.id,true,modelPhase,part.side);
        return model.partTarget(part.id);
      }
      c.save();c.setTransform(1,0,0,1,0,0);c.lineCap='round';c.lineJoin='round';
      try{
        // Test actual painted shapes first. The second pass expands thin probes for touch.
        for(const tolerance of [0,pad]){
          for(let i=hits.length-1;i>=0;i--){
            const h=hits[i];
            if(h.mask){
              const part=h.mask(x,y,tolerance);
              if(part&&h.id==='can-mau')return {...h,part:part.id};
              if(part&&['lot','bat','neo'].includes(h.id))return {...h,...window.AoLabModels[h.id].partTarget(part.id,false,modelPhase,part.anchor),id:h.id};
              if(part&&h.id==='day-dam')return {...h,point:window.AoLabModels['day-dam'].partTarget(part.id,false,part.anchor).point};
              if(part&&h.id==='bo')return {...h,point:window.AoLabModels.bo.partTarget(part.id,false,modelPhase,part.side).point};
              if(part&&h.id==='coc')return {...h,point:window.AoLabModels.coc.partTarget(part.id,pondKind,false).point};
              if(part)return h;
              continue;
            }
            if(x<h.left-tolerance||x>h.right+tolerance||y<h.top-tolerance||y>h.bottom+tolerance)continue;
            if(h.shapes.some(s=>{
              c.lineWidth=Math.max(1,s.width)+tolerance*2;
              return (s.fill&&c.isPointInPath(s.path,x,y))||c.isPointInStroke(s.path,x,y);
            }))return h;
          }
        }
        return null;
      }finally{c.restore();}
    };
    return draw;
  }
  window.PondScene={weighView(){
    return {point:[scaleUnit[3],scaleBench+.040,scaleUnit[4]],angle:.36,pitch:.45,zoom:68};
  },bagView(pond,level,fish,release=false){
    if(fish==='tilapia'){
      const u=window.PondSite.unitsPerMetre/1000,y=elevationAtDepth(false,level);
      return {point:[bagUnit[3]+(release?218:0)*u,y+(release?18:50)*u,bagUnit[4]],zoom:release?46:67,angle:.13,pitch:.29};
    }
    return {point:[bagUnit[3],elevationAtDepth(pond==='be-xay',level)+.31,bagUnit[4]],zoom:3.65,angle:.30,pitch:.47};
  },sampleView(){
    return {point:[sampleUnit[3],1.18,sampleUnit[4]],zoom:4.65,angle:.29,pitch:.24};
  },staffView(pond){
    return {point:[staffUnit[3],elevationAtDepth(pond==='be-xay',110),staffUnit[4]],zoom:8,angle:.16,pitch:.21};
  },sieveView(pond){
    return {point:[screenUnit[3]+.30,screenBase(pond==='be-xay')+.73,screenUnit[4]],zoom:3.18,angle:1.37,pitch:.80};
  },mount(canvas){if(!models.has(canvas))models.set(canvas,renderer(canvas));return models.get(canvas);}};
})();
