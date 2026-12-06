// TIL 300 is specified by diameter. Length, pores and cut edges vary by pellet.
Object.defineProperty(window.AoLabModels,'cam',{configurable:true,enumerable:true,get(){
  const mesh=ProbeGeometry.createMesh(),tau=2*Math.PI;
  const parts=[
    {id:'face',label:'Mặt cắt',center:[0,1.18,0],zoom:1.85,angle:.18,pitch:1.10},
    {id:'wall',label:'Thân viên ép đùn',center:[0,0,1.36],zoom:2.05,angle:.05,pitch:.16},
    {id:'rim',label:'Mép viên',center:[.35,1.08,1.24],zoom:2.25,angle:.23,pitch:.51}
  ];
  const profile=[[-1.18,.002],[-1.18,.47],[-1.15,1.03],[-1.10,1.33],[-.96,1.46],[-.67,1.48],[-.32,1.50],[.08,1.49],[.47,1.48],[.85,1.46],[1.02,1.39],[1.13,1.22],[1.17,.88],[1.20,.46],[1.20,.002]];
  const smooth=([x,y,z])=>{const r=Math.hypot(x,y,z);return [x/r,y/r,z/r];};
  for(let j=1;j<profile.length;j++){
    const part=j<=2||j>=12?0:j<=4||j>=10?2:1,rows=[];
    for(const k of [j-1,j]){
      const [y,r]=profile[k],before=profile[Math.max(0,k-1)],after=profile[Math.min(profile.length-1,k+1)];
      const row=[];
      for(let n=0;n<=72;n++){
        const u=n/72,a=tau*u,co=Math.cos(a),si=Math.sin(a);
        const rr=r*(1+.031*Math.sin(3*a+.7*y)+.020*Math.cos(7*a-y)+.011*Math.sin(13*a+1.6*y));
        const x=rr*co,z=rr*.97*si,yy=y+.045*x+.033*r*Math.sin(4*a+.35*y);
        const normal=smooth([co*(after[0]-before[0]),before[1]-after[1],si*(after[0]-before[0])]);
        const uv=part===0?[.5+x/3.5,.5+z/3.5]:[u,(y+1.5)/3];
        row.push(mesh.vertex([x,yy,z],normal,0,part,...uv));
      }
      rows.push(row);
    }
    mesh.strip(...rows);
  }
  mesh.vertices.forEach(v=>v.rotates=true);
  // Keep camera targets in product coordinates as the pellet turns on the stage.
  const world=(p,studio)=>p.map(n=>studio?n*.78:n);
  function partTarget(id,phase=0){
    const part=parts.find(p=>p.id===id);if(!part)return null;
    const [x,y,z]=world(part.center,true),a=phase*tau;
    return {...part,angle:part.angle+a,point:[x*Math.cos(a)+z*Math.sin(a),y,z*Math.cos(a)-x*Math.sin(a)]};
  }
  let tex;
  function texture(){
    if(tex)return tex;
    const size=512,canvas=document.createElement('canvas');canvas.width=canvas.height=size;
    const ctx=canvas.getContext('2d');let seed=74003;
    const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
    const grids=[8,32,128].map(n=>({n,data:Float32Array.from({length:n*n},random)}));
    function noise({n,data},x,y){
      const u=x*n/size,v=y*n/size,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;
      const at=(dx,dy)=>data[((j+dy)%n)*n+(i+dx)%n];
      return (1-b)*((1-a)*at(0,0)+a*at(1,0))+b*((1-a)*at(0,1)+a*at(1,1))-.5;
    }
    const pixels=ctx.createImageData(size,size);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const v=32*noise(grids[0],x,y)+57*noise(grids[1],x,y)+61*noise(grids[2],x,y)+38*(random()-.5),i=4*(y*size+x);
      pixels.data.set([151+v,102+.84*v,59+.61*v,255],i);
    }
    ctx.putImageData(pixels,0,0);
    for(let i=0;i<8800;i++){
      const x=random()*size,y=random()*size,r=.35+2.9*random()**3;
      ctx.fillStyle=i%4?'rgba(67,39,18,.35)':'rgba(236,197,133,.60)';
      ctx.beginPath();ctx.ellipse(x,y,1.4*r,.65*r,random()*Math.PI,0,tau);ctx.fill();
    }
    return tex=ctx.getImageData(0,0,size,size);
  }
  const stamps=[];
  function stamp(ctx,x,y,r,variant){
    const i=Math.abs(variant)%3;
    if(!stamps[i]){
      const tile=document.createElement('canvas');tile.width=tile.height=48;
      window.createObjectLayer(model).draw({context:tile.getContext('2d'),project:()=>[24,24],studio:true,
        phase:.12*i,angle:.3+i,pitch:.28+.21*i,scale:15,w:48,h:48});
      stamps[i]=tile;
    }
    ctx.drawImage(stamps[i],x-r*1.33,y-r*1.33,r*2.66,r*2.66);
  }
  const model={...mesh,world,normal:n=>n,partTarget,parts,texture,stamp,materials:[[151,102,59,5,12]],
    textureMaterial:0,hinge:{angle:tau,pivot:[0,0,0]},floorHeight:-1.03,homeAngle:.44,homePitch:.48};
  Object.defineProperty(window.AoLabModels,'cam',{value:model,enumerable:true});return model;
}});
