// Duy Tân No.1398. Millimetres; the published height is applied to the basket body.
// Taper, perforation pitch and the raised handles follow the product photograph.
(() => {
  const tau=2*Math.PI,datum=306,unit=.0041;
  const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,q)=>a+(b-a)*q;
  const smooth=x=>{const q=clamp(x);return q*q*(3-2*q);};
  const between=(a,b,q)=>a.map((v,i)=>mix(v,b[i],q));
  const parts=[
    ['base','Đáy và chân đế',[0,6,75],2.0,.22,-.85],
    ['wall','Thành đục lỗ',[0,218,176],2.3,.10,.11],
    ['rim','Vành miệng',[65,435,193],2.1,.22,.38],
    ['pin','Chốt quai',[196,418,53],2.7,1.3,.15],
    ['handles','Hai quai xách',[16,593,14],1.85,.26,.22]
  ].map(([id,label,center,zoom,angle,pitch])=>({id,label,center,zoom,angle,pitch}));
  const world=(p,studio)=>studio?[p[0]*unit,(p[1]-datum)*unit,p[2]*unit]:p.map(n=>n*PondSite.unitsPerMetre/1000);
  function target(id,turn=0){
    const part=parts.find(p=>p.id===id);if(!part)return null;
    const [x,y,z]=world(part.center,true),a=tau*turn;
    return {...part,point:[x*Math.cos(a)+z*Math.sin(a),y,z*Math.cos(a)-x*Math.sin(a)],angle:part.angle+a};
  }
  function makeMesh(){
    const m=ProbeGeometry.createMesh(),r=y=>153+.113*y;
    m.surface([[0,146],[0,153],[3,155],[13,156],[18,r(18)],[18,r(18)-3],[9,150],[7,0]],0,0,{n:96});
    m.surface([[0,146],[4,145],[4,0]],0,0,{n:96});
    // Each cell has a round open bore, a front face, an inner face and a dark return.
    const cols=50,rows=22,bottom=18,top=415,dy=(top-bottom)/rows;
    const outline=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const mid=(i+.5)*tau/cols,y=bottom+(j+.5)*dy;
      const loop=(hole,inside)=>outline.map(([xx,yy],k)=>{
        const t=k*tau/8;
        const a=mid+(hole?.71*Math.cos(t):xx)*Math.PI/cols,h=y+(hole?.79*Math.sin(t):yy)*dy/2;
        const rad=r(h)-(inside?3:0),sign=inside?-1:1;
        return m.vertex([rad*Math.cos(a),h,rad*Math.sin(a)],[sign*Math.cos(a),-.112*sign,sign*Math.sin(a)],0,1);
      });
      const outer=loop(false,false),lip=loop(true,false),inner=loop(false,true),bore=loop(true,true);
      for(let k=0;k<8;k++){
        const n=(k+1)%8;
        for(const [a,b] of [[outer,lip],[lip,bore],[bore,inner]])m.triangles.push(a[k],a[n],b[n],a[k],b[n],b[k]);
      }
    }
    m.surface([[top,r(top)-3],[top,r(top)],[418,205],[420,210],[424,211],[433,210],[436,207],[443,205],[443,199],[439,198],[421,198],[top,r(top)-3]],0,2,{n:96});
    for(const side of [-1,1]){
      const arc=Array.from({length:41},(_,j)=>{
        const t=j*Math.PI/40;
        return [193*Math.cos(t),424+182*Math.sin(t),side*(55-46*Math.sin(t))];
      });
      m.sweep(arc,7.5,1,4,10);
      for(const x of [-193,193]){
        const n=ProbeGeometry.norm([x,0,side*55]);
        m.sweep([[-3,0],[8,0]].map(([d])=>[x+d*n[0],424,side*55+d*n[2]]),10,1,3,14);
        m.sweep([[x+7*n[0],424,side*55+7*n[2]],[x+10*n[0],424,side*55+10*n[2]]],7.2,2,3,14);
      }
    }
    m.vertices.forEach(v=>v.rotates=true);
    return m;
  }
  function build(){
    const mesh=makeMesh(),tex=new ImageData(1,1);
    const model={...mesh,parts,world,normal:n=>n,partTarget:target,texture:()=>tex,
      materials:[[174,50,44,23,28],[220,213,193,16,24],[128,115,94,12,22]],textureMaterial:-1,
      hinge:{angle:tau,pivot:[0,0,0]},homeAngle:.60,homePitch:.30,floorHeight:-datum*unit-.04,thumbnailPhase:0,
      installedScale:PondSite.unitsPerMetre/1000,bankMount:'harvest',focusHeight:.11};
    // Split the exact same mesh into rear and near surfaces so fish can sit between them.
    // Cache these two images while the basket translates to the scale.
    let layers,key='';
    model.fieldLayer=(ctx,center,pixelScale,angle,pitch,front)=>{
      if(!layers)layers=[0,1].map(()=>{
        const indices=[],image=document.createElement('canvas');image.width=image.height=440;
        return {indices,image,renderer:window.createObjectLayer({...model,triangles:indices})};
      });
      const bearing=Math.round(angle*100)/100,tilt=Math.round(pitch*100)/100,next=bearing+'/'+tilt;
      if(key!==next){
        key=next;layers.forEach(l=>l.indices.length=0);
        const ca=Math.cos(bearing),sa=Math.sin(bearing),ids=mesh.triangles;
        for(let i=0;i<ids.length;i+=3){
          const v=mesh.vertices[ids[i]],p=v.pos;
          const near=v.part!==0&&p[0]*sa+p[2]*ca>0;
          layers[Number(near)].indices.push(ids[i],ids[i+1],ids[i+2]);
        }
        for(const l of layers){
          const g=l.image.getContext('2d');g.clearRect(0,0,440,440);
          l.renderer.draw({context:g,project:()=>[220,220],studio:true,phase:0,scale:440/(720*unit),angle:bearing,pitch:tilt,w:440,h:440,moving:true});
        }
      }
      const size=720*model.installedScale*pixelScale;
      ctx.drawImage(layers[Number(front)].image,center[0]-size/2,center[1]-size/2,size,size);
    };
    return model;
  }
  // One selected batch. The first and last samples always represent actual fish counts.
  const batchSize=3;
  function batch(phase,caught,grams,selected){
    const limit=batchSize,batches=Math.ceil(caught/limit),number=Math.min(batches,Math.max(1,selected));
    const count=batches?Math.min(limit,caught-(number-1)*limit):0;
    const loading=clamp((phase-.055)/.56)*count;
    const loaded=Math.min(count,Math.floor(loading));
    const stroke=loading-loaded;
    const action=stroke<.33?'Luồn vợt dưới cá':stroke<.69?'Nhấc cá trong vợt':stroke<.85?'Nghiêng vợt trên sọt':'Thả cá vào sọt';
    const state=!count?'Không có cá thu':phase<.055?'Sọt ở mép lưới':loaded<count?action:phase<.72?'Nhấc sọt, để ráo':phase<.92?'Đưa sọt lên cân':'Sọt cá trên bàn cân';
    return {phase:count?phase:0,caught,previous:count?(number-1)*limit:0,count,loaded,loading,number,batches,state,grams:grams*count,weighed:count>0&&phase>=.92};
  }
  function route(b,span,water,bank){
    const start=[span-.16,water-.14,.13],pan=[bank+.30,.08+HarvestScale.deckHeight*PondSite.unitsPerMetre/1000,.13];
    const lift=smooth((b.phase-.615)/.105),carry=smooth((b.phase-.72)/.145),lower=smooth((b.phase-.865)/.055);
    const basket=between(start,pan,carry);
    basket[1]=mix(mix(start[1],.24,lift),pan[1],lower);
    const approach=smooth(b.phase/.28);
    return {start,pan,basket,center:[mix(start[0]-.42+.27*approach,pan[0],carry),basket[1]+.10,.13],carry};
  }
  Object.defineProperty(window.AoLabModels,'sot',{configurable:true,enumerable:true,get(){
    const model={...build(),batch,batchSize,route,runMs:15500,datum};Object.defineProperty(window.AoLabModels,'sot',{enumerable:true,value:model});return model;
  }});
})();
