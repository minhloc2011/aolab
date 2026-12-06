// OASE Fish Net Large 36299. Millimetres from the centre of the circular mouth.
// The studio and the moving pond net use the same yarn paths and telescoping tubes.
(() => {
  const mm=PondSite.unitsPerMetre/1000,unit=.00285,tau=Math.PI*2;
  const world=([x,y,z],studio)=>studio?[(x-590)*unit,(y+100)*unit,z*unit]:[x*mm,y*mm,z*mm];
  const parts=[
    ['rim','Vành vợt',[4,0,187],2.7,.24,.67],
    ['bag','Túi lưới',[0,-130,116],3.4,.38,.16],
    ['socket','Cổ nối đầu vợt',[209,0,0],6.2,.34,.36],
    ['shaft','Cán nhôm ống lồng',[534,0,0],3.3,-.34,.31],
    ['lock','Vòng khóa cán',[260,0,0],5.8,-.36,.32],
    ['grip','Tay nắm cuối cán',[877,0,0],4.1,-.46,.36]
  ].map(([id,label,center,zoom,angle,pitch])=>({id,label,center,zoom,angle,pitch}));
  const clip=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>{const u=clip(x);return u*u*(3-2*u);};
  const blend=(a,b,u)=>a.map((x,i)=>x+(b[i]-x)*u);
  function build(){
    const mesh=ProbeGeometry.createMesh(),strokes=[];
    const materials=[[196,203,206,53,24],[44,49,51,21,23],[34,39,38,6,15],[94,98,95,13,28],[114,121,122,28,25]];
    function strand(points,radius,material,part,moves=false,segments=12){
      const first=mesh.vertices.length;
      mesh.sweep(points,radius,material,part,segments);
      if(moves)for(let i=first;i<mesh.vertices.length;i++)mesh.vertices[i].slides=true;
      strokes.push({points,radius,material,part,moves});
    }
    function ring(r,y,n=100){
      return Array.from({length:n+1},(_,i)=>[r*Math.cos(tau*i/n),y,r*Math.sin(tau*i/n)]);
    }
    strand(ring(187,0),3,0,0,false,10);
    // Alternating diagonal strands converge into a gathered toe.
    const courses=29,columns=68;
    for(const direction of [-1,1])for(let i=0;i<columns;i++){
      const points=Array.from({length:courses+1},(_,j)=>{
        const u=j/courses,a=tau*(i+direction*j/2)/columns;
        const r=(185*(1-u)**.68+4)*(1+.035*u*Math.cos(5*a));
        return [r*Math.cos(a)-12*u,-3-256*u,r*Math.sin(a)];
      });
      strand(points,.83,2,1,false,4);
    }
    strand(ring(184,-8),1.7,1,1,false,7);
    for(let i=0;i<columns;i++){
      const a=tau*i/columns;
      strand(Array.from({length:7},(_,j)=>{
        const t=tau*j/6,r=187+3.9*Math.cos(t),b=a+.012*j/6;
        return [r*Math.cos(b),3.9*Math.sin(t),r*Math.sin(b)];
      }),.94,2,1,false,4);
    }
    function tube(from,to,r,mat,part,moves=false){strand([[from,0,0],[to,0,0]],r,mat,part,moves,20);}
    tube(184,218,10,1,2);tube(216,917,8,0,3);
    tube(244,895,11,0,3,true);tube(239,273,13.2,1,4,true);
    for(let x=241;x<273;x+=5)tube(x,x+1.8,13.7,3,4,true);
    tube(823,927,13,1,5,true);tube(920,930,14.5,1,5,true);
    for(let x=830;x<919;x+=8)tube(x,x+1.7,13.6,3,5,true);
    // Close the outside end; tube sweeps are otherwise open at their ends.
    const cap=mesh.vertex([930,0,0],[1,0,0],1,5);mesh.vertices[cap].slides=true;
    const end=[];
    for(let i=0;i<20;i++){const a=tau*i/20,idx=mesh.vertex([930,14.5*Math.cos(a),14.5*Math.sin(a)],[1,0,0],1,5);mesh.vertices[idx].slides=true;end.push(idx);}
    for(let i=0;i<20;i++)mesh.triangles.push(cap,end[i],end[(i+1)%20]);
    const partTarget=(id,phase=0)=>{
      const p=parts.find(v=>v.id===id);if(!p)return null;
      const center=[...p.center];if(id==='grip'||id==='lock'||id==='shaft')center[0]+=660*phase;
      return {...p,point:world(center,true)};
    };
    const tex=new ImageData(1,1);
    // At pond distance use projected centre lines. Split the bag at the fish's
    // camera-depth plane so the fish remains visible through the near-side yarn.
    function field(ctx,project,scale,pose,angle,pitch,drawFish){
      const ca=Math.cos(angle),sa=Math.sin(angle),cp=Math.cos(pitch),sp=Math.sin(pitch);
      const depth=p=>(p[0]*sa+p[2]*ca)*cp+p[1]*sp;
      const cut=depth(pose.fish),paths=[new Path2D(),new Path2D()];
      const palette=['#d9e0e1','#363d40','#293532','#5b6362','#757e7f'];
      const rods=[];
      for(const line of strokes){
        const yarn=line.part===1;
        const pts=line.points.map(p=>pose.point(p,line.moves));
        if(yarn){
          let prev=project(pts[0]),old=-1;
          for(let i=1;i<pts.length;i++){
            const xy=project(pts[i]),side=Number(depth(pts[i])>=cut);
            if(side!==old)paths[side].moveTo(...prev);
            paths[side].lineTo(...xy);prev=xy;old=side;
          }
        }else{
          const path=new Path2D();
          pts.forEach((p,i)=>{const xy=project(p);if(i)path.lineTo(...xy);else path.moveTo(...xy);});
          rods.push({path,line,front:depth(pts[Math.floor(pts.length/2)])>=cut});
        }
      }
      ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
      for(const near of [false,true]){
        ctx.strokeStyle=near?'rgba(32,45,40,.83)':'rgba(53,67,61,.54)';ctx.lineWidth=Math.max(.45,1.65*mm*scale);ctx.stroke(paths[Number(near)]);
        for(const {path,line,front} of rods)if(front===near){
          const width=Math.max(1,line.radius*2*mm*scale);
          ctx.lineWidth=width;ctx.strokeStyle=palette[line.material];ctx.stroke(path);
          if(line.material===0&&width>2){ctx.lineWidth=width*.49;ctx.strokeStyle='#eff4f3';ctx.stroke(path);}
        }
        if(!near)drawFish?.();
      }
      ctx.restore();
    }
    return {...mesh,parts,partTarget,world,normal:n=>n,materials,texture:()=>tex,textureMaterial:-1,
      offset:p=>[660*p,0,0],installedScale:mm,homeAngle:-.50,homePitch:.47,
      floorHeight:world([0,-265,0],true)[1],bankMount:'harvest',focusHeight:0,thumbnailPhase:.17,field,stroke};
  }
  // A complete stroke returns to the same waiting point for the next fish.
  function stroke(q,source,basket,slot){
    const at=(u,a,b)=>smooth((u-a)/(b-a));
    const home=[basket[0]-.20,basket[1]+.34,basket[2]-.09];
    const under=[source[0]-.015,source[1]+.018,source[2]-.055];
    const seat=[source[0],source[1]+.062,source[2]];
    const rim=[basket[0]+.017,basket[1]+443*mm+.108,basket[2]];
    let center,tilt;
    if(q<.18){const u=at(q,0,.18);center=blend(home,under,u);tilt=.28-.54*u;}
    else if(q<.33){const u=at(q,.18,.33);center=blend(under,seat,u);tilt=-.26+.38*u;}
    else if(q<.69){const u=at(q,.33,.69);center=blend(seat,rim,u);center[1]+=.10*Math.sin(Math.PI*u);tilt=.12+.08*u;}
    else if(q<.92){center=rim;tilt=.20+1.68*at(q,.69,.85);}
    else{const u=at(q,.92,1);center=blend(rim,home,u);tilt=1.88-1.60*u;}
    const cs=Math.cos(tilt),sn=Math.sin(tilt);
    function point([x,y,z],moves=false){
      // The handle is set to 1.00 m in the pond, 260 mm beyond its shortest length.
      if(moves)x+=260;
      return [center[0]+mm*(x*cs-y*sn),center[1]+mm*(x*sn+y*cs),center[2]+z*mm];
    }
    const pocket=point([0,-145,0]),exit=point([-180,0,0]);
    let fish;
    if(q<.33)fish=blend(source,pocket,at(q,.18,.33));
    else if(q<.85)fish=blend(pocket,exit,at(q,.74,.85));
    else fish=blend(exit,basket.map((v,i)=>v+slot[i]),at(q,.85,.96));
    return {center,point,fish,inBag:q>=.18&&q<.85,inBasket:q>=.88};
  }
  Object.defineProperty(AoLabModels,'vot',{configurable:true,enumerable:true,get(){
    const model=build();Object.defineProperty(AoLabModels,'vot',{enumerable:true,value:model});return model;
  }});
})();
