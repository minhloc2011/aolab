// Metres relative to natural grade. Continue the excavation slopes below design
// grade to reserve space for two illustrative lifts without raising the final bed.
(() => {
  const site=PondSite,opening=site.opening('ao-dat'),bottom=-site.depth;
  const loose=.20,firm=.15,foundation=bottom-2*firm,lanes=6,base=-site.height;
  const sx=(opening.length-site.bedLength)/(2*site.depth),sz=(opening.width-site.bedWidth)/(2*site.depth);
  const clamp=v=>Math.min(1,Math.max(0,v));
  const level=(u,y,v)=>[(opening.length/2+y*sx)*u,y,(opening.width/2+y*sz)*v];
  const world=([x,y,z],studio)=>studio?[x*.22,(y+1.15)*.22,(z+1.4)*.22]:[x*site.unitsPerMetre,site.datum+y*site.unitsPerMetre,z*site.unitsPerMetre];
  const parts=[
    ['base','Nền đất tự nhiên',0,foundation-.16,2.6],
    ['first','Lớp đất đầm thứ nhất',-.22,foundation+firm/2,3.8],
    ['second','Lớp đất đầm thứ hai',.22,bottom-firm/2,3.8],
    ['toe','Đường tiếp giáp chân mái',1,bottom,2.7]
  ].map(([id,label,u,y,zoom])=>({id,label,u,y,zoom}));
  function partTarget(id,studio=true,anchor){
    const p=parts.find(p=>p.id===id);
    return {...p,anchor,point:world(anchor||level(p.u,p.y,0),studio),angle:.22,pitch:.36};
  }
  function state(phase){
    const f=clamp(phase),prepare=clamp(f/.10);
    const cycle=clamp((f-.10)/.90)*2,index=Math.min(1,Math.floor(cycle)),local=cycle-index;
    return {prepare,index,spread:clamp(local/.5),press:clamp((local-.5)/.5),done:f>=1,
      action:f<.10?'Hạ nền để chừa chỗ đắp':f>=1?'Hai lớp đã nối kín chân mái':(local<.5?'Rải đất lớp ':'Đầm chặt lớp ')+(index+1)};
  }
  const surfaceColours={base:'#a68062',first:'#ac7951',second:'#bc8960',loose:'#cf9c6e'};
  let texture;
  function grain(){
    if(texture)return texture;
    texture=document.createElement('canvas');texture.width=texture.height=96;
    const g=texture.getContext('2d');let seed=2045;
    function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
    for(let i=0;i<810;i++){
      g.fillStyle=i%3?'rgba(76,46,31,.19)':'rgba(255,235,196,.45)';
      g.fillRect(random()*96,random()*96,.5+random()*2,.6+random()*1.4);
    }
    return texture;
  }
  function createLayer(){
    let ctx,hits=[],pattern;
    function draw({context:c,project,phase,studio,angle,bedCut}){
      ctx=c;hits=[];pattern??=c.createPattern(grain(),'repeat');
      const cut=studio&&bedCut!==false,vEnd=cut?0:1;
      const p=v=>project(world(v,studio)),s=state(phase),sub=bottom-2*firm*s.prepare;
      const tones=['#ad825c','#b7916c','#c49c74','#ab8562'];
      function polygon(points,col,id,anchor,tex=false){
        const path=new Path2D();
        points.map(p).forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));path.closePath();
        c.fillStyle=col;c.fill(path);
        if(tex){
          const [a,b,d]=[[0,0,0],[1,0,0],[0,0,1]].map(([x,,z])=>p([x,points[0][1],z]));
          c.save();c.clip(path);c.transform((b[0]-a[0])/28,(b[1]-a[1])/28,(d[0]-a[0])/28,(d[1]-a[1])/28,a[0],a[1]);
          c.fillStyle=pattern;c.fillRect(-420,-320,840,640);c.restore();
        }
        if(id)hits.push({shape:path,id,anchor:anchor||points[0]});
      }
      function stroke(points,col,width){
        c.beginPath();points.map(p).forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineWidth=width;c.strokeStyle=col;c.stroke();
      }
      function plane(u0,u1,v0,v1,y){
        return [level(u0,y,v0),level(u1,y,v0),level(u1,y,v1),level(u0,y,v1)];
      }
      const L=opening.length/2+.85,W=opening.width/2+.72;
      const outer=[[-L,0,-W],[L,0,-W],[L,0,cut?0:W],[-L,0,cut?0:W]],rim=plane(-1,1,-1,vEnd,0);
      const foot=plane(-1,1,-1,vEnd,sub);
      c.save();c.lineJoin='round';
      // The exterior faces give the section its true thickness when orbited.
      if(studio){
        for(let i=0;i<4;i++){
          if(cut&&i===2)continue;
          const j=(i+1)%4,a=outer[i],b=outer[j];
          polygon([a,b,[b[0],base,b[2]],[a[0],base,a[2]]],i%2?'#8a694e':'#977658','base');
        }
      }
      for(let i=0;i<4;i++){
        if(cut&&i===2)continue;
        const j=(i+1)%4;
        polygon([outer[i],outer[j],rim[j],rim[i]],'#a1ab7a');
        polygon([rim[i],rim[j],foot[j],foot[i]],tones[i],'toe',foot[i]);
      }
      polygon(foot,surfaceColours.base,'base',level(0,sub,0),true);
      // A lane is laid and compacted in opposite directions on alternate passes.
      const strips=[];
      for(let lane=0;lane<lanes;lane++){
        const v0=-1+lane*2/lanes,v1=Math.min(vEnd,-1+(lane+1)*2/lanes);
        if(v0>=vEnd)continue;
        const reverse=Boolean(lane%2),spread=clamp(s.spread*lanes-lane),press=clamp(s.press*lanes-lane);
        const start=reverse?1:-1,dir=reverse?-2:2;
        const height=sub+s.index*firm,id=s.index?'second':'first';
        if(s.index)strips.push({u0:-1,u1:1,v0,v1,y:height,under:sub,id:'first',col:surfaceColours.first});
        for(const [from,to,thick,col] of [[0,press,firm,surfaceColours[id]],[press,spread,loose,surfaceColours.loose]]){
          if(to<=from)continue;
          const a=start+dir*from,b=start+dir*to;
          strips.push({u0:Math.min(a,b),u1:Math.max(a,b),v0,v1,y:height+thick,under:height,id,col});
        }
      }
      // The completed lower layer is painted before the active lift; order
      // neighbouring patches from the far side towards the camera.
      const ca=Math.cos(angle),sa=Math.sin(angle);
      const depth=t=>(t.u0+t.u1)*site.bedLength*sa+(t.v0+t.v1)*site.bedWidth*ca;
      strips.sort((a,b)=>a.under-b.under||depth(a)-depth(b));
      for(const t of strips){
        const {u0,u1,v0,v1,y,under,id,col}=t,top=plane(u0,u1,v0,v1,y),low=plane(u0,u1,v0,v1,under);
        for(const i of [sa>=0?1:3,ca>=0?2:0]){
          const j=(i+1)%4;polygon([low[i],low[j],top[j],top[i]],id==='first'?'#976a49':'#b5855e',id);
        }
        polygon(top,col,id,level((u0+u1)/2,y,(v0+v1)/2),true);
        if(col!==surfaceColours.loose&&!s.done)stroke([top[0],top[1]],'#9c7657',.85);
      }
      if(s.done){
        const top=plane(-1,1,-1,vEnd,bottom);
        for(let i=0;i<4;i++){
          if(cut&&i===2)continue;
          const j=(i+1)%4,inset=plane(-.973,.973,-.96,cut?0:.96,bottom);
          polygon([top[i],top[j],inset[j],inset[i]],'#a17b58','toe',top[i]);
        }
      }
      // Exposed longitudinal section; the foundation remains continuous into the slopes.
      if(cut&&ca>0){
        const left=level(-1,sub,0),right=level(1,sub,0),edge=L;
        polygon([[-edge,0,0],rim[3],left,right,rim[2],[edge,0,0],[edge,base,0],[-edge,base,0]],'#88684e','base',[0,sub-.2,0]);
        for(const t of strips.filter(t=>Math.abs(t.v1)<1e-8)){
          const {u0,u1,under,y,id}=t;
          polygon([level(u0,under,0),level(u1,under,0),level(u1,y,0),level(u0,y,0)],id==='first'?'#ac7951':'#d4a079',id,level((u0+u1)/2,(under+y)/2,0));
        }
      }
      if(!s.done&&s.prepare===1&&s.press>0){
        const pass=Math.min(lanes-1,Math.floor(s.press*lanes)),advance=s.press*lanes-pass;
        const v=-1+(pass+.5)*2/lanes;
        if(v<vEnd){
          const [x,y,z]=level((pass%2?1:-1)*(1-2*advance),sub+(s.index+1)*firm,v);
          const width=site.bedWidth/lanes*.92;
          // The drum follows the boundary between the loose and consolidated surfaces.
          const ends=[-1,1].map(k=>Array.from({length:19},(_,i)=>{
            const a=i*Math.PI/9;return [x+.21*Math.cos(a),y+.21+.21*Math.sin(a),z+k*width/2];
          }));
          for(let i=0;i<18;i++)polygon([ends[0][i],ends[1][i],ends[1][i+1],ends[0][i+1]],i<9?'#92988a':'#677269');
          polygon(ends[Number(ca>=0)],'#605f50');
          for(const k of [-1,1])stroke([[x,y+.21,z+k*width/2],[x+.20,y+.52,z+k*width*.42],[x+.62,y+.73,z+k*width*.30]],'#846634',2.8);
          stroke([[x+.62,y+.73,z-width*.30],[x+.62,y+.73,z+width*.30]],'#514d3a',3.4);
        }
      }
      c.restore();
    }
    function pick(x,y){
      if(!ctx)return null;
      ctx.save();ctx.resetTransform();const hit=hits.findLast(h=>ctx.isPointInPath(h.shape,x,y));ctx.restore();return hit;
    }
    return {draw,pick};
  }
  window.AoLabModels['day-dam']={world,parts,partTarget,createLayer,state,homeAngle:.42,homePitch:.46,
    runMs:18500,thumbnailPhase:1,floorHeight:world([0,base,0],true)[1]-.015};
})();
