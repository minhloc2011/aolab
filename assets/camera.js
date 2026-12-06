/* The pivot is a point in pond coordinates, shared by orbit, pan and zoom. */
window.createPondCamera = function(canvas, drawing, options) {
  const home=()=>({angle:options.homeAngle??.63,pitch:options.homePitch??Math.atan2(.46,.9),zoom:1,pivot:[0,0,0]});
  let view=home(), goal=home();
  let transition=null, movingUntil=0, hoverTimer;
  const pointers=new Map();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const clampZoom=z=>Math.min(options.maxZoom,Math.max(.6,z));
  const coords=e=>{
    const rect=canvas.getBoundingClientRect();
    return [e.clientX-rect.left,e.clientY-rect.top];
  };
  function update(next,ms=0){
    goal=next;
    movingUntil=performance.now()+100;
    if(!ms||reduced.matches){view=next;transition=null;}
    else transition={from:view,start:performance.now(),duration:ms};
    options.invalidate();
  }
  function tick(now){
    if(!transition)return false;
    const {from,start,duration}=transition;
    const t=Math.max(0,Math.min(1,(now-start)/duration));
    const u=t*t*(3-2*t);
    if(t===1){view=goal;transition=null;return true;}
    // Interpolate the projected translation as well as scale. A selected part
    // travels straight into the frame even when starting near an edge.
    const zoom=from.zoom**(1-u)*goal.zoom**u;
    const shift=u*goal.zoom/((1-u)*from.zoom+u*goal.zoom);
    view={angle:from.angle+(goal.angle-from.angle)*u,pitch:from.pitch+(goal.pitch-from.pitch)*u,zoom,
      pivot:from.pivot.map((v,i)=>v+(goal.pivot[i]-v)*shift)};
    return true;
  }
  function anchoredZoom(factor,anchor,smooth,destination=anchor){
    const from=smooth?goal:view;
    const zoom=clampZoom(from.zoom*factor);
    const next={...from,zoom};
    if(anchor&&!options.locked()){
      const before=drawing.worldAt(...anchor,view), after=drawing.worldAt(...destination,next);
      if(before&&after)next.pivot=next.pivot.map((v,i)=>v+before[i]-after[i]);
    }
    update(next,smooth?135:0);
  }
  function pan(dx,dy){
    const a=drawing.worldAt(0,0,view), b=drawing.worldAt(dx,dy,view);
    if(a&&b)update({...view,pivot:view.pivot.map((v,i)=>v+a[i]-b[i])});
  }
  const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const mid=(a,b)=>a.map((v,i)=>(v+b[i])/2);
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0&&e.button!==2||pointers.size>=2)return;
    clearTimeout(hoverTimer);
    const p=coords(e);
    pointers.set(e.pointerId,{p,start:p,drag:false,pan:e.button===2||e.shiftKey});
    if(pointers.size===2)for(const contact of pointers.values())contact.drag=true;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    const contact=pointers.get(e.pointerId), p=coords(e);
    if(!contact){
      if(e.pointerType==='mouse'){
        const hover=()=>{canvas.style.cursor=drawing.pick(...p)?'zoom-in':'grab';};
        if(drawing.deferHover){clearTimeout(hoverTimer);hoverTimer=setTimeout(hover,65);}
        else hover();
      }
      return;
    }
    const old=contact.p;
    if(pointers.size===2){
      const other=[...pointers.values()].find(q=>q!==contact).p;
      contact.p=p;
      const before=distance(old,other), after=distance(p,other);
      if(before>2&&after>2)anchoredZoom(after/before,mid(old,other),false,mid(p,other));
      return;
    }
    if(!contact.drag&&distance(p,contact.start)<5)return;
    contact.drag=true;contact.p=p;
    canvas.style.cursor='grabbing';
    if(contact.pan)pan(p[0]-old[0],p[1]-old[1]);
    else update({...view,angle:view.angle+(p[0]-old[0])*.009,
      pitch:Math.max(options.freeOrbit?-1.45:.24,Math.min(options.freeOrbit?1.45:1.22,view.pitch+(p[1]-old[1])*.0055))});
  });
  function finish(e){
    const contact=pointers.get(e.pointerId);
    if(!contact)return;
    pointers.delete(e.pointerId);canvas.style.cursor='';
    if(e.type==='pointerup'&&!contact.drag&&!contact.pan){
      const p=coords(e);
      if(distance(p,contact.start)<5){
        const hit=drawing.pick(...p,e.pointerType==='touch');
        if(hit)options.select(hit);
      }
    }
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,finish);
  canvas.addEventListener('pointerleave',()=>clearTimeout(hoverTimer));
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    const pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1);
    clearTimeout(hoverTimer);
    anchoredZoom(Math.exp(-Math.max(-250,Math.min(250,pixels))*.0028),coords(e),false);
  },{passive:false});
  return {
    get view(){return view;},get moving(){return Boolean(transition)||performance.now()<movingUntil;},tick,
    focus(hit){
      const yaw=hit.angle??view.angle;
      const angle=view.angle+Math.atan2(Math.sin(yaw-view.angle),Math.cos(yaw-view.angle));
      update({...view,angle,pitch:hit.pitch??view.pitch,pivot:hit.point.slice(),zoom:clampZoom(hit.zoom)},640);
    },
    followHeight(delta){this.translate([0,delta,0]);},
    translate(offset){
      const shifted=pose=>({...pose,pivot:pose.pivot.map((n,i)=>n+offset[i])});
      view=shifted(view);goal=shifted(goal);
      if(transition)transition.from=shifted(transition.from);
      options.invalidate();
    },
    reset(){const initial=home();initial.angle=view.angle+Math.atan2(Math.sin(initial.angle-view.angle),Math.cos(initial.angle-view.angle));update(initial,520);},
    rotate(direction){update({...goal,angle:goal.angle+direction*.29},180);},
    zoom(factor){anchoredZoom(factor,null,true);}
  };
};
