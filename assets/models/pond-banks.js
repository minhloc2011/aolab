// All sections are measured from the staked opening at natural grade.
(() => {
  const soil=window.AoLabModels.dat, stakes=window.AoLabModels.coc;
  const {site,world}=soil;
  const {length,width}=site.opening('lot-bat');
  const endRun=(length-site.bedLength)/2,sideRun=(width-site.bedWidth)/2;
  const slopes={ends:endRun/site.depth,sides:sideRun/site.depth};
  const fmt=(n,d=2)=>n.toLocaleString('vi-VN',{maximumFractionDigits:d});
  const ratio=n=>'1V : '+fmt(n)+'H';
  function section(phase){
    return site.excavation(phase,'lot-bat');
  }
  const parts=[
    {id:'crest',label:'Đỉnh bờ',centre:[0,0,width/2+.35],zoom:2.1,angle:.38},
    {id:'ends',label:'Mái ở hai đầu ao',centre:[-(length-endRun)/2,-site.depth/2,0],zoom:2.5,angle:.90},
    {id:'sides',label:'Mái dọc hai bên',centre:[0,-site.depth/2,-(width-sideRun)/2],zoom:2.5,angle:.28},
    {id:'floor',label:'Đáy và chân mái',centre:[0,-site.depth,0],zoom:1.95,angle:.42}
  ];
  function partTarget(id,studio=true,phase=1,side){
    const part=parts.find(v=>v.id===id),[x,y,z]=part.centre;
    // Keep the selected face in view even when only part of it is exposed.
    const sign=side===1||side===2?1:-1;
    let point=[x,y*phase,z],angle=part.angle;
    if(id==='ends'){point[0]=sign*(length-endRun*phase)/2;angle=-sign*.90;}
    if(id==='sides'){point[2]=sign*(width-sideRun*phase)/2;angle=sign<0?.28:Math.PI-.28;}
    if(id==='crest'&&side!=null){
      point=side%2?[sign*(length/2+.35),0,0]:[0,0,sign*(width/2+.35)];
    }
    return {...part,point:world(point,studio),angle,pitch:.79,side};
  }
  const rect=(l,w,y)=>[[-l/2,y,-w/2],[l/2,y,-w/2],[l/2,y,w/2],[-l/2,y,w/2]];
  const rim=rect(length,width,0);
  const bank=rect(8.04/site.unitsPerMetre,5/site.unitsPerMetre,0);
  const tones=[['#ab8057','#b9936d','#bf9d78'],['#9a734f','#a98562','#b38f6f'],
    ['#b18862','#bd9772','#c7a784'],['#98704e','#a37e5c','#ae8867']];
  let bedTexture;
  function floorTexture(){
    if(bedTexture)return bedTexture;
    const tile=document.createElement('canvas');tile.width=640;tile.height=384;
    const g=tile.getContext('2d');let seed=5317;
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    for(let i=0;i<5200;i++){
      const x=random()*tile.width,y=random()*tile.height;
      g.fillStyle=i%3?'rgba(104,72,40,.19)':'rgba(255,237,190,.53)';
      g.fillRect(x,y,.55+random()*1.7,.5+random());
    }
    // Shallow scrape marks break up the newly exposed soil.
    for(let i=0;i<80;i++){
      const x=random()*tile.width,y=random()*tile.height;
      g.strokeStyle='rgba(140,103,67,.18)';g.lineWidth=.7;
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+12,y+1,x+16+random()*28,y+random()*4);g.stroke();
    }
    bedTexture=tile;return tile;
  }
  function createLayer(){
    const ground=soil.createLayer(),pegLayer=stakes.createLayer();
    let ctx,hits=[],mouth;
    function draw(opts){
      const {context:c,project,studio,phase,frame,annotations,angle}=opts;
      ctx=c;hits=[];
      if(studio)ground.draw({...opts,showPlan:false,annotations:false,phase:0});
      const p=v=>project(world(v,studio));
      const path=vertices=>{
        const shape=new Path2D();vertices.map(p).forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();return shape;
      };
      function face(points,colour,id,side){
        const shape=path(points);c.fillStyle=colour;c.fill(shape);
        if(id)hits.push({shape,id,side});
      }
      function line(points,colour,weight,dashes=[]){
        c.setLineDash(dashes);c.lineWidth=weight;c.strokeStyle=colour;c.beginPath();
        points.map(p).forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.setLineDash([]);
      }
      const cut=section(phase),bed=rect(cut.length,cut.width,-cut.depth);
      c.save();c.lineJoin='round';
      // The cleared work strip remains outside the fixed mouth of the pond.
      for(let i=0;i<4;i++){
        const j=(i+1)%4;c.globalAlpha=Math.min(1,phase*8);
        face([bank[i],bank[j],rim[j],rim[i]],i%2?'#b3ac7e':'#bdb386','crest',i);
      }
      c.globalAlpha=1;mouth=path(rim);
      if(phase>0){
        c.save();c.clip(mouth);
        face(bed,'#d3b28a','floor');
        const tile=floorTexture(),[a,b,,d]=rect(length,width,-cut.depth).map(p);
        c.save();c.clip(path(bed));c.transform((b[0]-a[0])/tile.width,(b[1]-a[1])/tile.width,
          (d[0]-a[0])/tile.height,(d[1]-a[1])/tile.height,a[0],a[1]);c.drawImage(tile,0,0);c.restore();
        for(let i=0;i<4;i++){
          const j=(i+1)%4,wall=[rim[i],rim[j],bed[j],bed[i]];
          // Cull back-facing slopes when the near rim obscures them at low pitch.
          const xy=wall.map(p);
          if(xy.reduce((sum,a,n)=>{const b=xy[(n+1)%4];return sum+a[0]*b[1]-b[0]*a[1];},0)<=0)continue;
          const zones=[0,.22,.69,site.depth];
          for(let k=0;k<3;k++){
            if(cut.depth<=zones[k])break;
            const ringAt=y=>rect(length-2*slopes.ends*y,width-2*slopes.sides*y,-y);
            const upper=ringAt(zones[k]),lower=ringAt(Math.min(zones[k+1],cut.depth));
            face([upper[i],upper[j],lower[j],lower[i]],tones[i][k]);
          }
          hits.push({shape:path(wall),id:i%2?'ends':'sides',side:i});
          line([bed[i],bed[j]],'#98744f',1);
        }
        c.restore();
      }
      line([...rim,rim[0]],'#836944',1.3,phase===0?[5,4]:[]);
      pegLayer.draw({...opts,showGround:false,postsOnly:phase>0,annotations:false,phase:1});
      if(annotations&&frame&&phase>0){
        function tag(text,point,offset,colour){
          const [x,y]=p(point),cx=x+offset[0],cy=y+offset[1];
          c.font='600 13px system-ui';c.textAlign='center';c.textBaseline='middle';
          const w=c.measureText(text).width+15;
          if(cx-w/2<frame.left||cx+w/2>frame.right||cy<frame.top+12||cy>frame.bottom-12)return;
          c.strokeStyle=colour;c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(cx,cy);c.stroke();
          c.fillStyle='#fffcef';c.beginPath();c.roundRect(cx-w/2,cy-11,w,22,5);c.fill();c.stroke();c.fillStyle=colour;c.fillText(text,cx,cy);
        }
        const sx=Math.sin(angle)>=0?1:-1,sz=Math.cos(angle)>=0?1:-1;
        const floorPoint=[0,-cut.depth,0],reference=[0,0,0];
        line([reference,floorPoint],'#774a35',1.7,[3,2]);
        for(const v of [reference,floorPoint]){const [x,y]=p(v);c.fillStyle='#774a35';c.fillRect(x-4,y-1,8,2);}
        tag('Sâu '+fmt(cut.depth)+' m',[0,-cut.depth/2,0],[45,0],'#774a35');
        tag('Đáy '+fmt(cut.length)+' × '+fmt(cut.width)+' m',[0,-cut.depth,sz*cut.width*.35],[-18,24],'#45604b');
        tag(ratio(slopes.ends),[-sx*(length/2-endRun*phase/2),-cut.depth/2,0],[-32,-22],'#69583c');
        tag(ratio(slopes.sides),[0,-cut.depth/2,-sz*(width/2-sideRun*phase/2)],[26,-25],'#69583c');
      }
      c.restore();
    }
    function pick(x,y){
      if(!ctx)return null;
      ctx.save();ctx.resetTransform();const inside=ctx.isPointInPath(mouth,x,y);
      const hit=hits.findLast(v=>(v.id==='crest'||inside)&&ctx.isPointInPath(v.shape,x,y));ctx.restore();return hit;
    }
    return {draw,pick};
  }
  window.AoLabModels.bo={vertices:soil.vertices,world,parts,partTarget,createLayer,section,slopes,ratio,
    homePitch:.82,homeAngle:.47,runMs:11500,thumbnailPhase:1};
})();
