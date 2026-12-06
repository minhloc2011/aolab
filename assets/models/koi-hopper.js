// SuperFish Koi Pro food tank, spare C. Profile shares the feeder's mounting coordinates.
(() => {
  const outer=[[86,51],[88,53],[118,54],[125,57],[141,68],[177,83],[212,96],[245,106],[250,108],[251,115],[261,115],[264,111]];
  const inside=outer.slice(0,9).map(([y,r])=>[y,r-3]).concat([[260,106],[264,106]]);
  const studioScale=.011, installedScale=.0062;
  const parts=[
    ['rim','Vành miệng',[0,258,88],1.8,.28,.74],
    ['wall','Thành phễu',[0,207,90],1.65,.4,.27],
    ['cone','Vai thu cám',[0,137,62],2.3,.36,.14],
    ['outlet','Cổ và cửa xả',[0,88,0],1.95,.45,-1.13]
  ].map(([id,label,center,zoom,angle,pitch])=>({id,label,center,zoom,angle,pitch}));
  function world([x,y,z],studio){
    return studio?[x*studioScale,(y-175)*studioScale,z*studioScale]:[x*installedScale,y*installedScale,z*installedScale];
  }
  function radius(y){
    for(let i=1;i<inside.length;i++){
      const [b,rb]=inside[i],[a,ra]=inside[i-1];
      if(y<=b)return ra+(rb-ra)*(y-a)/(b-a);
    }
    return inside.at(-1)[1];
  }
  // Integrate the inner section so the slider denotes volume, including the narrow neck.
  const bottom=87,limit=253,volume=[0];
  for(let y=bottom+1;y<=limit;y++)volume.push(volume.at(-1)+radius(y-.5)**2);
  function surfaceHeight(fraction){
    if(fraction<=0)return bottom;
    const target=Math.min(1,fraction)*volume.at(-1);
    const i=volume.findIndex(n=>n>=target);
    return bottom+i-1+(target-volume[i-1])/(volume[i]-volume[i-1]);
  }
  function createLayer(){
    let surfaces=[];
    const hitContext=document.createElement("canvas").getContext("2d");
    let seed=1729;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const grains=Array.from({length:2800},()=>[random()*2*Math.PI,bottom+random()*(limit-bottom),random()]);
    const mound=Array.from({length:650},()=>[random()*2*Math.PI,Math.sqrt(random()),random()]);
    const browns=['#91623c','#ad794d','#63462e','#bb8654','#7f5737'];
    function draw({context,project,studio,phase=.65,angle,pitch,scale,moving}){
      surfaces=[];
      const mm=studio?studioScale:installedScale,px=scale*mm;
      const origin=project(world([0,0,0],studio));
      const co=Math.cos(angle),si=Math.sin(angle);
      const down=Math.sin(pitch)*Math.hypot(.46,.9),up=Math.cos(pitch)*Math.hypot(.46,.9);
      const point=(x,y,z)=>[origin[0]+px*(x*co-z*si),origin[1]+px*((x*si+z*co)*down-y*up)];
      // Current screen-relative azimuth of the nearest point on a horizontal ring.
      const front=Math.PI/2-angle,TAU=2*Math.PI;
      const count=px>.65?48:20;
      const arc=(y,r,start,end)=>Array.from({length:count+1},(_,i)=>{
        const a=front+start+(end-start)*i/count;return point(Math.cos(a)*r,y,Math.sin(a)*r);
      });
      const path=points=>{const p=new Path2D();points.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return p;};
      function paint(p,color,id){
        context.fillStyle=color;context.fill(p);
        if(id)surfaces.push({p,id});
      }
      const gradient=(stops,r)=>{
        const g=context.createLinearGradient(origin[0]-px*r,0,origin[0]+px*r,0);
        stops.forEach(([at,color])=>g.addColorStop(at,color));return g;
      };
      const milk=gradient([[0,'rgba(171,186,179,.80)'],[.19,'rgba(236,240,231,.61)'],[.32,'rgba(255,255,246,.71)'],[.52,'rgba(222,229,216,.47)'],[.83,'rgba(189,204,196,.54)'],[1,'rgba(148,167,160,.77)']],110);
      const lip=gradient([[0,'#98a9a2'],[.19,'#d9dfd6'],[.48,'#eef0e8'],[.84,'#c2cfc6'],[1,'#95a69e']],115);
      const back=gradient([[0,'#afbeb5'],[.42,'#edf0e7'],[1,'#becac1']],110);
      const bandPath=(profile,start,end)=>{
        const top=profile.at(-1),low=profile[0];
        const points=[...arc(...top,start,end),...profile.slice(1,-1).reverse().map(([y,r])=>point(Math.cos(front+end)*r,y,Math.sin(front+end)*r)),...arc(...low,end,start),...profile.slice(1,-1).map(([y,r])=>point(Math.cos(front+start)*r,y,Math.sin(front+start)*r))];
        return path(points);
      };
      const band=(profile,start,end,color,id)=>paint(bandPath(profile,start,end),color,id);
      const annulus=(y,ro,ri,id)=>{
        const outlet=id==='outlet';
        const p=path(arc(y,ro,0,TAU));p.addPath(path(arc(y,ri,TAU,0)));
        paint(p,outlet?'#b1bfb7':lip,id);
        context.strokeStyle=outlet?'rgba(66,83,76,.50)':'rgba(112,129,120,.32)';
        context.lineWidth=Math.max(.5,Math.min(1.8,px*.52));context.stroke(p);
      };
      const sections=[[outer.slice(0,4),'outlet'],[outer.slice(3,6),'cone'],[outer.slice(5,9),'wall'],[outer.slice(8),'rim']];
      const backHalf=[Math.PI/2,1.5*Math.PI],frontHalf=[-Math.PI/2,Math.PI/2];
      const order=pitch>=0?sections:[...sections].reverse();
      if(pitch<0)annulus(264,111,106,'rim');else annulus(86,51,48,'outlet');
      for(const [profile,id] of order)band(profile,...backHalf,id==='rim'?lip:back,id);
      if(pitch<0){
        // Looking up the bore reveals the inner face opposite the eye.
        const aperture=path(arc(86,48,0,TAU));
        context.save();context.clip(aperture);
        band([[86,48],[118,51],[125,54]],...backHalf,'#a2b1a9','outlet');
        context.restore();
      }
      const y=surfaceHeight(phase),r=radius(y)-.8;
      if(phase>0){
        const content=[[bottom,48],...inside.filter(p=>p[0]>bottom&&p[0]<y),[y,r]];
        band(content,...frontHalf,'#956d48');
        const top=path(arc(y,r,0,TAU));
        if(pitch>=0)paint(top,'#a27347');
        const stride=px<.35?12:(moving?3:1);
        const grain=(x,y,z,t)=>{
          const [sx,sy]=point(x,y,z);context.fillStyle=browns[Math.floor(t*browns.length)];
          context.beginPath();context.ellipse(sx,sy,Math.max(.4,2.1*px),Math.max(.31,1.16*px),(t-.5)*2,0,TAU);context.fill();
        };
        context.save();
        context.clip(bandPath(content,...frontHalf));
        for(let i=0;i<grains.length;i+=stride){
          const [a,h,t]=grains[i];if(h>=y||Math.cos(a-front)<0)continue;
          const ri=radius(h)-1.1;grain(ri*Math.cos(a),h,ri*Math.sin(a),t);
        }
        context.restore();
        if(pitch>=0){
          context.save();context.clip(top);
          for(let i=0;i<mound.length;i+=stride){const [a,d,t]=mound[i];grain(r*d*Math.cos(a),y,r*d*Math.sin(a),t);}
          context.restore();
        }
      }
      for(const [profile,id] of order){
        if(id==='rim'){
          for(let i=1;i<profile.length;i++)band(profile.slice(i-1,i+1),...frontHalf,lip,id);
        }else band(profile,...frontHalf,milk,id);
      }
      if(pitch>=0)annulus(264,111,106,'rim');else annulus(86,51,48,'outlet');
    }
    function pick(x,y,pad=0){
      if(!surfaces.length)return null;
      for(const radius of [0,pad])for(const [dx,dy] of [[0,0],[radius,0],[-radius,0],[0,radius],[0,-radius]]){
        const hit=surfaces.findLast(({p})=>hitContext.isPointInPath(p,x+dx,y+dy));if(hit)return parts.find(p=>p.id===hit.id);
      }
      return null;
    }
    return {draw,pick};
  }
  window.AoLabModels.phieu={outer,inside,installedScale,thumbnailPhase:.5,floorHeight:world([0,86,0],true)[1]-.04,homePitch:.46,parts,world,createLayer,partTarget(id){
    const part=parts.find(p=>p.id===id);
    return part&&{...part,point:world(part.center,true)};
  }};
})();
