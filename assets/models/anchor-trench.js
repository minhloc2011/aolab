// Offset rectangles are measured from the pond mouth, including the mitred corners.
(() => {
  const membrane=window.AoLabModels.bat,{world,top}=membrane;
  const width=.50,depth=.50,setback=.60,toe=.40,loose=.07;
  const centre=setback+width/2;
  const lengths=[top.length+2*centre,top.width+2*centre,top.length+2*centre,top.width+2*centre];
  const perimeter=lengths.reduce((a,b)=>a+b,0);
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
  const phases=['Đào rãnh','Gấp mép HDPE','Lấp đất','Đầm chặt'];
  const limits=[0,.30,.58,.80,1],blend=.065;
  const clamp=n=>Math.max(0,Math.min(1,n));
  function point(i,t,offset,y=0){
    const a=corners[i],b=corners[(i+1)%4];
    return [(a[0]+(b[0]-a[0])*t)*(top.length/2+offset),y,(a[1]+(b[1]-a[1])*t)*(top.width/2+offset)];
  }
  function state(phase){
    const index=phase>=1?3:limits.findIndex((v,i)=>i<4&&phase>=v&&phase<limits[i+1]);
    const progress=clamp((phase-limits[index])/(limits[index+1]-limits[index]));
    return {index,progress,front:progress*(1+blend)};
  }
  function profile(s,station){
    const work=i=>i<s.index?1:i>s.index?0:clamp((s.front-station)/blend);
    const dug=work(0)*depth,fold=work(1)*(setback+depth+toe),fill=work(2),tamped=work(3);
    return {dug,across:Math.min(setback,fold),down:Math.max(0,Math.min(depth,fold-setback)),
      foot:Math.max(0,fold-setback-depth),fill,tamped,surface:-dug+(dug+loose)*fill-loose*tamped};
  }
  function locate(station){
    let dist=clamp(station)*perimeter;
    for(let i=0;i<4;i++){
      if(dist<=lengths[i]||i===3)return {i,t:clamp(dist/lengths[i])};
      dist-=lengths[i];
    }
  }
  const tracks=[];
  let distance=0;
  for(let i=0;i<4;i++){
    for(let j=.19;j<lengths[i]-.12;j+=.38){
      const t=j/lengths[i];
      tracks.push({station:(distance+j)/perimeter,a:point(i,t,setback+.04,.004),b:point(i,t,setback+width-.04,.004)});
    }
    distance+=lengths[i];
  }
  const stationAB=lengths[0]/(2*perimeter);
  const parts=[{id:'cut',label:'Thành và đáy rãnh'},{id:'fold',label:'Mép HDPE gấp'},{id:'fill',label:'Đất lấp rãnh'},{id:'plate',label:'Bàn đầm'}];
  const samples={cut:.28,fold:.56,fill:.76,plate:.90};
  function partTarget(id,studio=true,phase=samples[id],anchor){
    const pos=locate(state(phase).front-blend*.55);
    const at=anchor||(id==='plate'?point(pos.i,pos.t,centre,.08):point(0,.5,centre,id==='fill'?0:-depth*.5));
    return {id,label:parts.find(v=>v.id===id).label,point:world(at,studio),anchor,zoom:id==='plate'?5:3.6,pitch:.94,angle:.38};
  }
  function createLayer(){
    const pond=membrane.createLayer();
    let ctx,hits=[];
    function draw(opts){
      const {context:c,phase,studio,project,angle}=opts;ctx=c;hits=[];
      pond.draw({...opts,phase:1});
      const s=state(phase),p=v=>project(world(v,studio));
      function path(vs){
        const shape=new Path2D();vs.map(p).forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();return shape;
      }
      function face(vs,colour,id,clip){
        const shape=path(vs);c.fillStyle=colour;c.fill(shape);
        if(id)hits.push({id,shape,clip,anchor:vs[0].map((_,i)=>vs.reduce((n,v)=>n+v[i],0)/vs.length)});
      }
      function line(a,b,colour,weight){
        const x=p(a),y=p(b);c.beginPath();c.moveTo(...x);c.lineTo(...y);c.strokeStyle=colour;c.lineWidth=weight;c.stroke();
      }
      const segments=[],cuts=[];let base=0;
      for(let i=0;i<4;i++){
        const stop=base+lengths[i]/perimeter;
        const end=s.index===0?clamp((s.front-base)/(stop-base)):1;
        const outer=setback+width;
        cuts.push(path([point(i,0,setback),point(i,end,setback),point(i,end,outer),point(i,0,outer)]));
        const splits=[base,stop];
        // Only subdivide the short section currently changing shape.
        for(let j=0;j<=8;j++){
          const v=s.front-blend*j/8;if(v>base+1e-9&&v<stop-1e-9)splits.push(v);
        }
        splits.sort((a,b)=>a-b);
        for(let j=1;j<splits.length;j++){
          const a=splits[j-1],b=splits[j],t=(a-base)/(stop-base),u=(b-base)/(stop-base);
          const mid=point(i,(t+u)/2,centre);
          segments.push({i,t,u,left:profile(s,a),right:profile(s,b),order:mid[0]*Math.sin(angle)+mid[2]*Math.cos(angle)});
        }
        base=stop;
      }
      c.save();c.lineJoin='round';
      for(const seg of segments.sort((a,b)=>a.order-b.order)){
        const {i,t,u,left:l,right:r}=seg;
        const a=(o,y=0)=>point(i,t,o,y),b=(o,y=0)=>point(i,u,o,y);
        const inner=setback,outer=inner+width;
        const front=[-Math.cos(angle),Math.sin(angle),Math.cos(angle),-Math.sin(angle)][i];
        if(l.dug+r.dug>0){
          const cut=cuts[i];c.save();c.clip(cut);
          const floor=[a(inner,-l.dug),b(inner,-r.dug),b(outer,-r.dug),a(outer,-l.dug)];
          face(floor,'#c4a17a','cut',cut);
          if(l.foot+r.foot>0)face([a(inner,-l.dug),b(inner,-r.dug),b(inner+r.foot,-r.dug),a(inner+l.foot,-l.dug)],'#425052','fold',cut);
          const wall=(o,col)=>face([a(o),b(o),b(o,Math.min(0,r.surface)),a(o,Math.min(0,l.surface))],col,'cut',cut);
          if(front>=0){
            wall(inner,'#9a7451');
            if(l.down+r.down>0)face([a(inner),b(inner),b(inner,Math.min(0,Math.max(-r.down,r.surface))),a(inner,Math.min(0,Math.max(-l.down,l.surface)))],'#28363a','fold',cut);
          }else wall(outer,'#87694d');
          if(l.fill+r.fill>0){
            face([a(inner,l.surface),b(inner,r.surface),b(outer,r.surface),a(outer,l.surface)],'#ad895e','fill',cut);
          }
          c.restore();
          if(l.fill+r.fill>0&&Math.max(l.surface,r.surface)>=0){
            const h1=Math.max(0,l.surface),h2=Math.max(0,r.surface),edge=front>=0?outer:inner;
            face([a(edge),b(edge),b(edge,h2),a(edge,h1)],'#946f4f','fill');
            const k=(l.tamped+r.tamped)*.5;
            face([a(inner,h1),b(inner,h2),b(outer,h2),a(outer,h1)],'rgb('+Math.round(179-21*k)+','+Math.round(145-16*k)+','+Math.round(101-11*k)+')','fill');
          }
          line(a(outer),b(outer),'#7c6f50',.85);
        }
        if(l.across+r.across>0){
          face([a(0),b(0),b(r.across),a(l.across)],'#374346','fold');
          line(a(l.across),b(r.across),'#65706a',.85);
        }
      }
      // Plate tracks are confined to the part of the perimeter already tamped.
      if(s.index===3){
        for(const track of tracks){
          if(track.station>s.front-blend*.85)break;
          line(track.a,track.b,'rgba(89,74,47,.27)',.9);
        }
      }
      if(s.index===3&&phase<1){
        const pos=locate(s.front-blend*.55),h=profile(s,clamp(s.front-blend*.55)).surface;
        const z=(along,cross,up)=>point(pos.i,pos.t+along/lengths[pos.i],centre+cross,h+up+.012*Math.sin(s.progress*320));
        function box(w,l,base,high,colors){
          const q=h=>[z(-l,-w,h),z(l,-w,h),z(l,w,h),z(-l,w,h)],lo=q(base),up=q(high);
          const walls=lo.map((v,i)=>[v,lo[(i+1)%4],up[(i+1)%4],up[i]]);
          const depth=vs=>vs.reduce((sum,v)=>sum+v[0]*Math.sin(angle)+v[2]*Math.cos(angle),0);
          walls.sort((a,b)=>depth(a)-depth(b));walls.forEach((vs,i)=>face(vs,colors[i%2],'plate'));face(up,colors[2],'plate');
        }
        box(.19,.29,0,.07,['#3d4848','#46524d','#596861']);box(.13,.18,.08,.29,['#a3612d','#85532b','#e6a553']);
        box(.085,.09,.29,.34,['#44514c','#566258','#657065']);
        for(const side of [-.11,.11])line(z(-.12,side,.20),z(-.46,side,.68),'#4a534b',2);
        line(z(-.46,-.11,.68),z(-.46,.11,.68),'#303a35',3);
      }
      if(opts.frame&&!opts.fabricOnly){
        const a=point(0,.5,setback-.06,.01),b=point(0,.5,setback+width+.09,.01);
        line(a,b,'#fff8df',3);line(a,b,'#986131',1.1);
        const [x,y]=p(b);c.font='600 12px system-ui';c.textBaseline='middle';c.textAlign='center';
        if(x>opts.frame.left+45&&x<opts.frame.right-45&&y>opts.frame.top+28&&y<opts.frame.bottom-16){
          const tag=new Path2D();tag.roundRect(x-41,y-25,82,19,5);c.fillStyle='#fff8e8';c.fill(tag);c.strokeStyle='#a28458';c.stroke(tag);c.fillStyle='#675333';c.fillText('Mặt cắt AB',x,y-15);
        }
      }
      c.restore();
    }
    function pick(x,y){
      if(!ctx)return null;ctx.save();ctx.resetTransform();
      const hit=hits.findLast(h=>ctx.isPointInPath(h.shape,x,y)&&(!h.clip||ctx.isPointInPath(h.clip,x,y)));ctx.restore();return hit;
    }
    return {draw,pick};
  }
  function drawSection(canvas,q){
    const c=canvas.getContext('2d'),scale=118,x=o=>37+o*scale,y=h=>29-h*scale;
    const inner=x(setback),outer=x(setback+width),grade=y(0),bottom=y(-q.dug),design=y(-depth),surface=y(q.surface);
    const leftY=grade+(x(0)-2)*membrane.bed.depth/((top.width-membrane.bed.width)/2);
    function path(points){
      c.beginPath();points.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));
    }
    function stroke(points,colour,w=1){
      path(points);c.strokeStyle=colour;c.lineWidth=w;c.stroke();
    }
    c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,288,111);
    path([[2,leftY],[x(0),grade],[inner,grade],[inner,bottom],[outer,bottom],[outer,grade],[279,grade],[279,106],[2,106]]);
    c.closePath();c.fillStyle='#c7a37b';c.fill();
    if(q.fill>0){
      c.fillStyle=q.tamped>.5?'#a88863':'#b99a75';c.fillRect(inner,surface,outer-inner,bottom-surface);
      for(let i=0;i<25;i++){
        const xx=inner+3+((i*13)%(outer-inner-7)),yy=surface+3+((i*9)%Math.max(1,bottom-surface-6));
        if(yy>=bottom-2)continue;
        stroke([[xx,yy],[xx+2+q.tamped*4,yy-q.tamped]],'#937657',.85);
      }
    }
    stroke([[2,leftY],[x(0),grade],[x(q.across),grade],[x(q.across),y(-q.down)],[x(q.across+q.foot),y(-q.down)]],'#283d42',3);
    c.setLineDash([3,3]);stroke([[inner,grade],[inner,design],[outer,design],[outer,grade]],'#776750');c.setLineDash([]);
    // Dimension arrows refer to the finished excavation even after it is filled.
    function dimension(a,b,horizontal){
      stroke([a,b],'#435b4a');
      for(const [p,dir] of [[a,1],[b,-1]]){
        const tip=horizontal?[dir*4,2.2]:[2.2,dir*4];
        stroke([[p[0]+tip[0],p[1]+tip[1]],p,[p[0]+(horizontal?tip[0]:-tip[0]),p[1]+(horizontal?-tip[1]:tip[1])]],'#435b4a');
      }
    }
    const dx=outer+15,wy=grade-10;
    stroke([[inner,wy-3],[inner,grade-2]],'#8d947e');stroke([[outer,wy-3],[outer,grade-2]],'#8d947e');
    dimension([inner,wy],[outer,wy],true);
    for(const yy of [grade,design])stroke([[outer+3,yy],[dx+4,yy]],'#89927b');
    dimension([dx,grade],[dx,design],false);
    c.font='600 11px system-ui';c.textBaseline='middle';c.textAlign='center';c.fillStyle='#334c3e';c.fillText(width*100+' cm',(inner+outer)/2,wy-8);
    c.textAlign='left';c.fillText(depth*100+' cm',dx+5,(grade+design)/2);
    canvas.setAttribute('aria-label','Mặt cắt giữa cạnh AB. Rãnh rộng '+width*100+' cm, sâu '+depth*100+' cm. Đang đào được '+Math.round(q.dug*100)+' cm, mép bạt xuống '+Math.round(q.down*100)+' cm.');
  }
  window.AoLabModels.neo={world,vertices:membrane.vertices,parts,partTarget,createLayer,top,width,depth,setback,toe,loose,perimeter,drawSection,phases,limits,state,profile,stationAB,locate,samples,
    homeAngle:.45,homePitch:.88,runMs:28000,thumbnailPhase:.53};
})();
