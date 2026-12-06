// Fish Mate P7000, spare M348101S. Relative geometry follows the product photo
// and the installed orientation in figures 1 and 6 of the feeder manual.
function buildFishMateAuger(){
  const tau=2*Math.PI, start=-1.38, pitch=.67, stop=1.39, radius=.235;
  const parts=[
    ['drive','Đầu dẫn động',[-1.54,0,0],2.25,-.74,.28],
    ['wire','Vít dây xoắn',[.04,.04,.08],1.95,.22,.30],
    ['collar','Vành lắp vòi',[-.33,.03,0],2.05,-.47,.45],
    ['tube','Thân vòi',[.66,.12,-.1],1.72,.35,.39],
    ['mouth','Miệng rải vát',[1.52,-.02,0],2.1,.82,.20]
  ].map(([id,label,point,zoom,angle,pitch])=>({id,label,point,zoom,angle,pitch}));
  const colors={case:[46,66,60],edge:[77,94,85],inner:[32,46,43],red:[189,35,46],pin:[169,174,168],wire:[186,185,172]};
  const mesh=[],points=[];
  function vertex(x,y,z,moves=false){points.push([x,y,z,moves]);return points.length-1;}
  function face(ids,material,id,cut=false){
    const [a,b,c,d]=ids.map(i=>points[i]);
    const ux=c[0]-a[0],uy=c[1]-a[1],uz=c[2]-a[2];
    const vx=d[0]-b[0],vy=d[1]-b[1],vz=d[2]-b[2];
    const n=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx],len=Math.hypot(...n);
    if(len<1e-10)return;
    mesh.push({ids,material,id,cut,moves:a[3],normal:n.map(v=>v/len)});
  }
  function revolve(profile,id,material,moves=false,cuttable=false){
    // Short axial faces keep the near wall in front of the helix at oblique angles.
    const rings=[profile[0]];
    for(let i=1;i<profile.length;i++){
      const a=profile[i-1],b=profile[i],count=Math.max(1,Math.ceil(Math.abs(b[0]-a[0])/.10));
      for(let j=1;j<=count;j++)rings.push([0,1,2].map(k=>(a[k]??0)+((b[k]??0)-(a[k]??0))*j/count));
    }
    const n=32,rows=rings.map(([x,r,bevel=0])=>Array.from({length:n},(_,k)=>{
      const a=tau*k/n;return vertex(x+bevel*Math.sin(a),r*Math.sin(a),r*Math.cos(a),moves);
    }));
    for(let i=1;i<rows.length;i++)for(let k=0;k<n;k++){
      const next=(k+1)%n,a=tau*(k+.5)/n;
      face([rows[i-1][k],rows[i-1][next],rows[i][next],rows[i][k]],material,id,cuttable&&Math.cos(a)>-.20&&Math.sin(a)>-.84);
    }
  }
  // The red moulding and its cross-pin turn as one with the spring.
  revolve([[-1.99,0],[-1.99,.039],[-1.60,.039]],'drive','pin',true);
  revolve([[-1.67,0],[-1.67,.25],[-1.62,.27],[-1.58,.22],[-1.38,.22],[-1.35,.19],[-1.35,0]],'drive','red',true);
  for(let i=0;i<3;i++){
    const angle=tau*i/3;
    const ends=[-1.68,-1.86].map((x,j)=>[.10,.238].flatMap(r=>[-.23,.23].map(delta=>{
      const a=angle+delta*(j?.8:1);
      return vertex(x,r*Math.sin(a),r*Math.cos(a),true);
    })));
    const [a,b]=ends;
    for(const quad of [[a[0],a[2],b[2],b[0]],[a[1],b[1],b[3],a[3]],[a[2],a[3],b[3],b[2]],[b[0],b[2],b[3],b[1]]])face(quad,'red','drive');
  }
  const turns=(stop-start)/pitch,steps=Math.ceil(turns*32),sides=8;
  const rows=Array.from({length:steps+1},(_,i)=>{
    const a=tau*turns*i/steps;
    return Array.from({length:sides},(_,j)=>{
      const b=tau*j/sides,r=radius+.027*Math.sin(b);
      return vertex(start+(stop-start)*i/steps+.027*Math.cos(b),r*Math.cos(a),r*Math.sin(a),true);
    });
  });
  for(let i=1;i<rows.length;i++)for(let j=0;j<sides;j++){
    const k=(j+1)%sides;
    face([rows[i-1][j],rows[i][j],rows[i][k],rows[i-1][k]],'wire','wire');
  }
  // A sloped end on the fixed nozzle gives pellets clearance to fall below it.
  revolve([[-.32,.338],[1.43,.324,.25]],'tube','case',false,true);
  revolve([[1.43,.30,.25],[-.32,.311]],'tube','inner',false,true);
  revolve([[1.39,.325,.25],[1.44,.325,.25],[1.44,.30,.25]],'mouth','edge',false,true);
  revolve([[-.4,.319],[-.4,.382],[-.36,.389],[-.23,.386],[-.21,.336]],'collar','case',false,true);
  // Dimensions are in model coordinates. One revolution advances a pocket
  // one pitch. Pellet offsets are fixed, including when scrubbing backwards.
  const clamp=n=>Math.max(0,Math.min(1,n));
  const rotations=9.3;
  function pocket(batch,i){
    const entry=batch+.32+(i%4)*.045,x0=-1.14+.078*(i%3),exit=1.34+.024*(i%3);
    return {batch,i,entry,x0,exit,z:.047*((i*7)%5-2),y:-.16+.046*(i%3),leave:(entry+(exit-x0)/pitch)/rotations};
  }
  function conveyed(g,phase){
    const dt=rotations*phase-g.entry;
    if(dt<0){
      const q=clamp(1+dt/.64),height=.82+.10*((g.batch+g.i+5)%3);
      return [g.x0+(1-q)*.12*Math.sin(g.i+g.batch*5),height+(g.y-height)*q*q,g.z+(1-q)*.16*Math.cos(g.i*3+g.batch)];
    }
    return [g.x0+pitch*dt,g.y+.022*Math.sin(dt*tau+g.i),g.z];
  }
  const pockets=Array.from({length:70},(_,n)=>pocket(Math.floor(n/10)-2,n%10));
  function pellets(phase){
    const out=[];
    for(const g of pockets){
      let p=conveyed(g,phase);
      if(phase>g.leave){
        const fall=(p[0]-g.exit)/.37;
        if(fall>1)continue;
        p=[g.exit+.18*fall,g.y-.88*fall*fall,g.z+.06*fall*(g.i%3-1)];
      }
      out.push({p,i:g.i+g.batch+2});
    }
    return out;
  }
  // Track three pockets from inlet to fish mouth using one reversible clock.
  const sample=[pocket(0,3),pocket(1,7),pocket(2,2)];
  function feedingTrial(time){
    const spinRate=1.14,water=-1.45,spin=Math.min(time*spinRate,sample[2].leave);
    const grains=sample.map((g,i)=>{
      const release=g.leave/spinRate,land=release+.092,bite=land+.18+.022*i;
      const outlet=conveyed(g,g.leave),air=clamp((time-release)/(land-release));
      const drift=clamp((time-land)/(bite-land)),dx=.48+.15*i,dz=(i-1)*.33;
      const impact=[outlet[0]+dx,water+.035,outlet[2]+dz];
      const wet=[impact[0]+.34*drift,impact[1]+.014*Math.sin(drift*tau),impact[2]+dz*drift*.45];
      const state=time<release?'auger':time<land?'air':time<bite?'float':'eaten';
      const p=state==='auger'?conveyed(g,spin):state==='air'?
        [outlet[0]+dx*air,outlet[1]+(impact[1]-outlet[1])*air*air,outlet[2]+dz*air]:wet;
      const approach=clamp((bite-time)/.19),away=clamp((time-bite)/.21);
      const swim=approach*approach*(3-2*approach);
      const mouth=[wet[0]+swim*(1.1+.16*i)-away*.72,wet[1]-swim*.46-away*.62,wet[2]+(i-1)*(.28*swim+.32*away)];
      return {i,p,state,mouth,drift,land,bite,release};
    });
    return {spin,water,grains};
  }
  const shades={};
  for(const [key,rgb] of Object.entries(colors))shades[key]=Array.from({length:80},(_,i)=>{
    const v=.51+i/78;return 'rgb('+rgb.map(c=>Math.min(255,Math.round(c*v))).join(',')+')';
  });
  function createLayer(){
    const hitContext=document.createElement('canvas').getContext('2d');let hits=[];
    function draw({context:g,project,angle,pitch:tilt,phase,scale,augerCut=true,pelletTrack}){
      const p=clamp(phase),spin=-tau*rotations*p,c=Math.cos(spin),s=Math.sin(spin);
      const sa=Math.sin(angle),ca=Math.cos(angle),sp=Math.sin(tilt),cp=Math.cos(tilt);
      const depth=([x,y,z])=>(x*sa+z*ca)*cp+y*sp;
      const verts=points.map(([x,y,z,m])=>m?[x,c*y-s*z,s*y+c*z]:[x,y,z]);
      const projected=verts.map(project),depths=verts.map(depth),order=[];
      function polygon(coords,d,color,id,alpha=1){
        order.push({coords,d,color,id,alpha});
      }
      for(const {ids,material,id,cut,moves,normal} of mesh){
        if(cut&&augerCut)continue;
        let [nx,ny,nz]=normal;
        if(moves){ny=c*normal[1]-s*normal[2];nz=s*normal[1]+c*normal[2];}
        // Light the visible side of the moulding, including the inner bore in section.
        if((nx*sa+nz*ca)*cp+ny*sp<0){nx=-nx;ny=-ny;nz=-nz;}
        const lit=Math.max(0,(nx*ca-nz*sa)*-.39+ny*.72+(nx*sa+nz*ca)*.56);
        const spec=material==='wire'||material==='pin'?16*Math.pow(lit,7):5*Math.pow(lit,5);
        const color=shades[material][Math.min(79,Math.round(8+51*lit+spec))];
        polygon(ids.map(i=>projected[i]),ids.reduce((a,i)=>a+depths[i],0)/ids.length,color,id);
      }
      if(augerCut){
        // Only the lower walls of the P7000 hopper are shown in the sectional view.
        const ring=(y,x0,x1,z)=>[[x0,y,-z],[x1,y,-z],[x1,y,z],[x0,y,z]];
        const top=ring(1.14,-1.67,-.26,.52),throat=ring(.12,-1.28,-.52,.245);
        for(let i=0;i<4;i++){
          const j=(i+1)%4,quad=[top[i],top[j],throat[j],throat[i]];
          polygon(quad.map(project),quad.reduce((n,q)=>n+depth(q),0)/4,'#a4beb2',null,.15);
        }
        for(const {p:pos,i} of (pelletTrack??pellets(p))){
          const [cx,cy]=project(pos),r=pelletTrack?Math.max(2.7,scale*.041):Math.max(.75,scale*.029);
          order.push({grain:true,d:depth(pos),cx,cy,r,i});
        }
      }
      order.sort((a,b)=>a.d-b.d);hits=[];
      for(const item of order){
        if(item.grain){
          window.AoLabModels.cam.stamp(g,item.cx,item.cy,item.r,item.i);continue;
        }
        const shape=new Path2D();item.coords.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
        g.globalAlpha=item.alpha;g.fillStyle=item.color;g.fill(shape);
        g.lineWidth=item.alpha===1?.55:.8;g.strokeStyle=item.alpha===1?item.color:'#839f91';g.stroke(shape);
        g.globalAlpha=1;
        if(item.id){
          let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
          for(const [x,y] of item.coords){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
          hits.push({id:item.id,shape,left,right,top,bottom});
        }
      }
    }
    function pick(x,y,pad=0){
      for(const [dx,dy] of [[0,0],[pad,0],[-pad,0],[0,pad],[0,-pad]]){
        const px=x+dx,py=y+dy;
        for(let i=hits.length-1;i>=0;i--){
          const hit=hits[i];
          if(px>=hit.left&&px<=hit.right&&py>=hit.top&&py<=hit.bottom&&hitContext.isPointInPath(hit.shape,px,py))return hit;
        }
      }
      return null;
    }
    return {draw,pick};
  }
  return {parts,createLayer,feedingTrial,partTarget:id=>parts.find(p=>p.id===id),
    runMs:10500,homeAngle:.33,homePitch:.24,floorHeight:-1.08,thumbnailPhase:.48};
}
Object.defineProperty(window.AoLabModels,'vit',{configurable:true,enumerable:true,get(){
  const model=buildFishMateAuger();
  Object.defineProperty(window.AoLabModels,'vit',{value:model,enumerable:true});return model;
}});
