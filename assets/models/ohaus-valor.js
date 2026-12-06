// OHAUS Valor 2000 V22PWE3T. Coordinates in mm, +Z faces the two-key panel.
(() => {
  const installedScale=window.PondSite.unitsPerMetre/1000;
  const world=([x,y,z],studio)=>studio?[x*.012,(y-68)*.012,z*.012]:[x*installedScale,y*installedScale,z*installedScale];
  const parts=[
    ['pan','Bàn cân inox',[0,121,-33],2,.35,.69],['case','Vỏ cân ABS',[-119,65,5],2.45,-1.1,.27],
    ['display','Màn hình LED trước',[0,72,93],2.9,.08,.40],['tare','Phím TARE',[41,55,118],4.1,.07,.53],
    ['rear','Màn hình LED sau',[0,63,-135],2.8,3.10,.16],['feet','Chân chỉnh thăng bằng',[98,9,109],3.6,.67,.05],
    ['tray','Khay nước lấy mẫu',[0,157,-31],1.75,.47,.65]
  ].map(([id,label,center,zoom,angle,pitch])=>({id,label,center,zoom,angle,pitch}));
  const tareMass=1400,loadAt=n=>6500+(n-1)*1800,runMs=n=>loadAt(n)+2200;
  const weights={tilapia:[23,26.5,24,27.5,24],carp:[28,31.5,29,32.5,29],catfish:[18,21.5,19,22.5,19]};
  function reading(ms,target=4,kind='tilapia'){
    const tray=ms>=1500,tared=ms>=4100;
    const count=Math.max(0,Math.min(target,Math.floor((ms-loadAt(1))/1800)+1));
    const net=(weights[kind]||weights.tilapia).slice(0,count).reduce((a,b)=>a+b,0);
    const gross=(tray?tareMass:0)+net;
    return {tray,tared,count,net,gross,display:gross-(tared?tareMass:0),mean:count?net/count:null};
  }
  function loop(w,d,r,level,z0=0,x0=0){
    const result=[];
    for(const [cx,cz,a] of [[1,1,0],[-1,1,90],[-1,-1,180],[1,-1,270]]){
      for(let j=0;j<=6;j++){
        const rad=(a+90*j/6)*Math.PI/180,x=x0+cx*(w/2-r)+r*Math.cos(rad),z=z0+cz*(d/2-r)+r*Math.sin(rad);
        result.push([x,typeof level==='function'?level(z):level,z]);
      }
    }
    return result;
  }
  function shell(rings,id,tones){
    const faces=[];
    for(let j=1;j<rings.length;j++)for(let i=0;i<rings[j].length;i++){
      const k=(i+1)%rings[j].length,a=rings[j-1],b=rings[j];
      faces.push({vs:[a[i],a[k],b[k],b[i]],id,col:tones[j-1]});
    }
    faces.push({vs:rings[0].slice().reverse(),id,col:tones[0]},{vs:rings.at(-1),id,col:tones.at(-1)});
    return faces;
  }
  const slope=z=>106-Math.max(0,z-40)*.69;
  // Insert the break in the fascia slope into both side walls and the top.
  function shoulder(ring,level){
    const outline=[];
    for(let i=0;i<ring.length;i++){
      const a=ring[i],b=ring[(i+1)%ring.length];outline.push(a);
      if((a[2]-40)*(b[2]-40)<0)outline.push([a[0],level,40]);
    }
    return outline;
  }
  const housing=shell([loop(245,270,19,13),loop(255,278,22,24),loop(256,280,22,32),loop(253,277,22,z=>slope(z)-5),loop(246,271,20,slope)].map((ring,i)=>shoulder(ring,[13,24,32,101,106][i])),'case',['#62676d','#747980','#dfe2e5','#eff0f1']);
  // Two coplanar facets meet at the shoulder above the control panel.
  housing.pop();
  housing.push({vs:loop(246,271,20,slope).filter(p=>p[2]<40).concat([[123,106,40],[-123,106,40]]),id:'case',col:'#eceef0'});
  const topFront=loop(246,271,20,slope).filter(p=>p[2]>40);
  housing.push({vs:[[123,106,40],...topFront,[-123,106,40]],id:'case',col:'#e8ebee'});
  const platform=shell([loop(218,168,19,105,-39),loop(225,177,19,111,-39),loop(241,189,17,114,-39),loop(242,190,17,120,-39),loop(237,185,16,121,-39)],'pan',['#60666c','#6e747a','#aab0b7','#d0d6da']);
  const shoes=[];
  for(const x of [-99,99])for(const z of [-110,110]){
    const rings=[[29,0],[34,2],[34,11],[30,15],[19,17]].map(([d,y])=>loop(d,d,d/2,y,z,x));
    shoes.push(...shell(rings,'feet',['#932735','#d43848','#c32839','#575958']));
  }
  const trayBase=loop(178,132,16,122,-37),trayRim=loop(201,153,17,193,-37),water=loop(196,148,16,174,-37);
  const places=[[-44,-65,.16],[44,-22,2.93],[-44,1,-.09],[44,-66,-2.86],[0,-36,1.21]];
  const segments=['abcedf','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
  function digits(c,value){
    const str=value.toFixed(1),segs={a:[1,0,8,0],b:[9,1,9,8],c:[9,10,9,17],d:[1,18,8,18],e:[0,10,0,17],f:[0,1,0,8],g:[1,9,8,9]};
    let x=87-str.length*12;
    for(const ch of str){
      if(ch==='.'){c.fillStyle='#ff7565';c.fillRect(x+.2,20.4,2.4,2.4);x+=5;continue;}
      for(const [id,[a,b,d,e]] of Object.entries(segs)){
        c.beginPath();c.moveTo(x+a,5+b);c.lineTo(x+d,5+e);c.lineWidth=1.6;c.strokeStyle=segments[Number(ch)].includes(id)?'#ff655d':'#39191f';c.stroke();
      }x+=12;
    }
  }
  function createLayer(){
    let hits=[],ctx,juvenile;
    function draw(opts){
      const {context:c,project,angle,pitch,studio,fishKind}=opts;ctx=c;hits=[];
      const load=opts.weigh||reading((opts.phase||0)*runMs(4),4,fishKind);
      const map=p=>world(p,studio),p=v=>project(map(v));
      const view=[Math.sin(angle)*Math.cos(pitch),Math.sin(pitch),Math.cos(angle)*Math.cos(pitch)];
      const depth=v=>v[0]*view[0]+v[1]*view[1]+v[2]*view[2];
      function face(vs,col,id){
        const shape=new Path2D();vs.forEach((v,i)=>i?shape.lineTo(...p(v)):shape.moveTo(...p(v)));shape.closePath();c.fillStyle=col;c.fill(shape);
        if(id)hits.push({id,shape});return shape;
      }
      function group(faces){
        const visible=[];
        for(const f of faces){
          const a=f.vs[0],b=f.vs[1],v=f.vs.at(-1);
          const normal=ProbeGeometry.norm(ProbeGeometry.cross(v.map((n,i)=>n-a[i]),b.map((n,i)=>n-a[i])));
          if(depth(normal)<-.002)continue;
          const order=f.vs.reduce((s,v)=>s+depth(v),0)/f.vs.length;
          visible.push({f,order,normal});
        }
        for(const {f,normal} of visible.sort((a,b)=>a.order-b.order)){
          const light=.92+.08*normal[1]-.09*normal[0]-.015*normal[2];
          const rgb=[1,3,5].map(k=>Math.min(255,Math.round(parseInt(f.col.slice(k,k+2),16)*light)));
          const col='rgb('+rgb+')',shape=face(f.vs,col,f.id);c.lineWidth=.45;c.strokeStyle=col;c.stroke(shape);
        }
      }
      function printPanel(rear){
        const pos=(u,v)=>rear?[-u,87-v,-138]:[u,slope(52+v)+.45,52+v];
        if(rear?view[2]>=0:view[1]+.69*view[2]<=0)return;
        const quad=(x,y,w,h)=>[pos(x,y),pos(x+w,y),pos(x+w,y+h),pos(x,y+h)];
        const origin=p(pos(0,0)),a=p(pos(1,0)),b=p(pos(0,1));
        c.save();c.transform(a[0]-origin[0],a[1]-origin[1],b[0]-origin[0],b[1]-origin[1],...origin);
        c.fillStyle='#f2f1ed';c.beginPath();c.roundRect(-88,1,176,rear?46:76,7);c.fill();c.strokeStyle='#c1c5c8';c.lineWidth=.8;c.stroke();
        c.fillStyle='#c8273e';c.font='bold italic 7px Arial';c.fillText('OHAUS',-83,24);
        c.save();c.translate(-54,4);c.scale(1.15,1.15);c.fillStyle='#ac2435';c.fillRect(0,0,97,32);c.fillStyle='#21171c';c.fillRect(0,4,97,22);digits(c,load.display);c.font='4px monospace';c.fillStyle='#f5c0b5';c.fillText('g',91,22);if(load.tared)c.fillText('NET',2,22);c.font='bold 3px Arial';c.fillText('VALOR 2000',67,30);c.restore();
        if(!rear){
          for(const [x,title,sub] of [[-47,'On / Zero','Off'],[21,'Tare','Cal']]){
            c.beginPath();c.roundRect(x,49,34,18,3);c.fillStyle='#e8e6e4';c.fill();c.strokeStyle='#a28f91';c.stroke();c.fillStyle='#842538';c.font='bold 6px Arial';c.textAlign='center';c.fillText(title,x+17,57);c.font='4px Arial';c.fillText(sub,x+17,63);
          }
          c.beginPath();c.arc(75,62,6,0,2*Math.PI);c.fillStyle='#616966';c.fill();c.beginPath();c.arc(75,62,3,0,2*Math.PI);c.fillStyle='#c3d1a4';c.fill();
        }c.restore();
        function hotspot(vs,id){const shape=new Path2D();vs.forEach((v,i)=>i?shape.lineTo(...p(v)):shape.moveTo(...p(v)));shape.closePath();hits.push({id,shape});}
        hotspot(quad(-55,3,113,39),rear?'rear':'display');if(!rear)hotspot(quad(19,47,38,22),'tare');
      }
      function pan(){
        group(platform);
        if(view[1]>0){
          const ring=loop(237,185,16,121,-39),left=p(ring[0]),right=p(ring[14]);
          const g=c.createLinearGradient(...left,...right);
          for(const [t,col] of [[0,'#acb4bd'],[.25,'#cbd1d7'],[.52,'#edeff0'],[.76,'#c3cad1'],[1,'#a8b0b9']])g.addColorStop(t,col);
          const shape=face(ring,g,'pan');c.strokeStyle='#f3f3f2';c.lineWidth=1;c.stroke(shape);
        }
      }
      function bowl(){
        face(trayBase,'rgba(118,167,176,.48)','tray');
        const walls=trayRim.map((v,i)=>{const j=(i+1)%trayRim.length;return [trayBase[i],trayBase[j],trayRim[j],v];});
        const near=[],far=[];
        for(const wall of walls){
          const a=wall[0],b=wall[1];((b[2]-a[2])*view[0]-(b[0]-a[0])*view[2]>0?near:far).push(wall);
        }
        far.forEach(v=>face(v,'rgba(140,194,201,.34)','tray'));
        for(const [i,item] of places.slice(0,load.count).map((v,i)=>[i,v]).sort((a,b)=>depth([a[1][0],0,a[1][1]])-depth([b[1][0],0,b[1][1]]))){
          const [x,z,yaw]=item;
          if(fishKind==='tilapia'||!fishKind){
            juvenile??=window.AoLabModels['ca-giong'].createLayer(false);
            juvenile.paint({...opts,phase:.1+.17*i},([a,b,d])=>map([x+a*Math.cos(yaw)-d*Math.sin(yaw),150+b,z+a*Math.sin(yaw)+d*Math.cos(yaw)]));
          }else opts.drawOtherFish?.(map([x,148,z]),studio?.012:installedScale);
        }
        const surface=face(water,'rgba(78,173,185,.19)','tray');
        c.lineWidth=1.05;c.strokeStyle='rgba(221,246,239,.85)';c.stroke(surface);near.forEach(v=>face(v,'rgba(152,207,213,.21)','tray'));
        const rim=face(trayRim,'rgba(255,255,255,.025)','tray');c.strokeStyle='#8eafb4';c.lineWidth=2;c.stroke(rim);
      }
      c.save();c.lineJoin='round';c.textAlign='left';c.textBaseline='alphabetic';
      const body=()=>{group(housing);printPanel(false);printPanel(true);};
      if(view[1]>=0){group(shoes);body();pan();if(load.tray)bowl();}
      else{if(load.tray)bowl();pan();body();group(shoes);}
      c.restore();
    }
    function pick(x,y){
      if(!ctx)return null;ctx.save();ctx.resetTransform();const hit=hits.findLast(h=>ctx.isPointInPath(h.shape,x,y));ctx.restore();return hit;
    }
    return {draw,pick};
  }
  window.AoLabModels['can-mau']={parts,world,vertices:[{pos:[0,0,0]}],createLayer,reading,loadAt,runTime:runMs,tareMass,
    runMs:runMs(4),homeAngle:.42,homePitch:.46,thumbnailPhase:0,installedScale,bankMount:'scale',focusHeight:.04,focusZoom:64,
    partTarget(id){const part=parts.find(p=>p.id===id);return part&&{...part,point:world(part.center,true)};}};
})();
