// Adult Oreochromis niloticus. Model coordinates are mm, from tail (-150) to lips (+150).
(() => {
  const id='ro-phi-truong-thanh',tau=2*Math.PI,studioUnit=.013;
  const mix=(a,b,t)=>a+(b-a)*t, clamp=x=>Math.min(1,Math.max(0,x));
  const lengthCm=grams=>(grams/.0265)**(1/2.8469);
  const referenceMass=.0265*30**2.8469;
  const parts=[
    ['mouth','Đầu và miệng',[136,1,11],3.0,.39,.12],
    ['eye','Mắt',[108,14,16],4.0,.20,.10],
    ['gill','Nắp mang',[66,0,21],3.0,.20,.12],
    ['body','Thân, vảy và đường bên',[4,5,25],2.0,.08,.16],
    ['dorsal','Vây lưng',[-6,60,0],2.2,.15,.17],
    ['paired','Vây ngực và vây bụng',[37,-14,29],2.6,.24,-.03],
    ['anal','Vây hậu môn',[-60,-32,0],2.7,-.12,-.08],
    ['tail','Cuống và vây đuôi',[-119,0,0],2.4,-.24,.14]
  ].map(([id,label,center,zoom,angle,pitch])=>({id,label,center,zoom,angle,pitch}));
  // x, dorsal contour, ventral contour and half-thickness. Fins extend past the body.
  const stations=[[-99,8,-9,4],[-88,11,-11,7],[-73,18,-15,11],[-54,29,-23,17],
    [-31,41,-33,23],[-4,48,-42,26],[23,51,-45,27],[47,50,-44,26],[69,45,-39,24],
    [86,38,-32,21],[103,29,-26,18],[119,18,-19,15],[134,9,-12,11],[144,4,-6,7],[147,2,-3,4]];
  function section(x){
    let j=1;while(j<stations.length-1&&x>stations[j][0])j++;
    const a=stations[j-1],b=stations[j],q=clamp((x-a[0])/(b[0]-a[0]));
    return [1,2,3].map(k=>mix(a[k],b[k],q));
  }
  function skin(x,y,side,lift=0){
    const [hi,lo,w]=section(x),v=(2*y-hi-lo)/(hi-lo);
    return [x,y,side*(w*Math.sqrt(Math.max(0,1-v*v))+lift)];
  }
  let atlas;
  function texture(){
    if(atlas)return atlas;
    const c=document.createElement('canvas');c.width=1024;c.height=640;
    const g=c.getContext('2d');let seed=4291;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    // The top half maps to the flank in side elevation; it also wraps over the back and belly.
    const grd=g.createLinearGradient(0,0,0,320);
    for(const [y,col] of [[0,'#535c49'],[.20,'#838b6a'],[.40,'#a8ad8c'],[.58,'#b4bba6'],[.78,'#d2cec0'],[1,'#eee0cf']])grd.addColorStop(y,col);
    g.fillStyle=grd;g.fillRect(0,0,1024,320);
    for(let i=0;i<8;i++){
      const x=82+i*80;g.beginPath();g.moveTo(x-20,5);g.bezierCurveTo(x-40,94,x+25,131,x+4,245);
      g.bezierCurveTo(x+55,130,x+6,91,x+30,4);g.fillStyle='rgba(54,69,57,.19)';g.fill();
    }
    for(let row=-2;row<25;row++)for(let col=-1;col<36;col++){
      const x=col*21.4+(row%2)*10.7,y=row*14.8+Math.sin(x/116)*4;
      if(x>733-25*Math.cos(y/64))continue;
      g.beginPath();g.moveTo(x+10,y-8);g.quadraticCurveTo(x-8,y-9,x-10,y);g.quadraticCurveTo(x-4,y+9,x+10,y+8);
      g.fillStyle='rgba(112,110,71,'+(.04+.15*random())+')';g.fill();
      g.strokeStyle='rgba(70,77,65,.44)';g.lineWidth=1.2;g.stroke();
      g.beginPath();g.moveTo(x-7,y+1);g.quadraticCurveTo(x-4,y+6,x+5,y+7);
      g.strokeStyle='rgba(248,238,201,'+(.31+.22*random())+')';g.lineWidth=1.45;g.stroke();
    }
    // Staggered lateral line of cichlids and mottling on the operculum.
    for(const [from,to,level] of [[43,365,179],[322,724,103]]){
      for(let x=from;x<to;x+=12){const y=level+8*Math.sin(x/120);g.fillStyle='#7b8170';g.fillRect(x,y,4,2);}
    }
    for(let i=0;i<19000;i++){
      const x=random()*1024,y=random()*320,r=.3+random()*1.2;
      g.fillStyle=i%3?'rgba(49,62,49,.13)':'rgba(250,239,192,.43)';g.fillRect(x,y,r*1.6,r);
    }
    // Lower atlas: ray-aligned fin membranes, with an independent striped caudal panel.
    for(let band=0;band<3;band++){
      const top=322+band*105,grad=g.createLinearGradient(0,top,0,top+103);
      grad.addColorStop(0,band===2?'#6e7661':'#92977e');
      grad.addColorStop(.6,band===2?'#a4a388':'#a6a489');grad.addColorStop(1,'#a79077');
      g.fillStyle=grad;g.fillRect(0,top,1024,104);
      for(let j=0;j<80;j++){const x=j*13;g.strokeStyle=j%2?'#c6b18e':'#85846d';g.lineWidth=1.8;
        g.beginPath();g.moveTo(x,top);g.lineTo(x+9,top+105);g.stroke();}
      if(band===2)for(let j=1;j<=7;j++){
        g.beginPath();for(let x=0;x<=1024;x+=8){const y=top+j*12+3*Math.sin(x/205+j*.29);if(!x)g.moveTo(x,y);else g.lineTo(x,y);}
        g.strokeStyle='rgba(49,63,56,.82)';g.lineWidth=3.4;g.stroke();
      }
    }
    return atlas=g.getImageData(0,0,1024,640);
  }
  function geometry(small){
    const mesh=ProbeGeometry.createMesh(),{vertex,strip}=mesh;
    const short=small?18:48;
    function shell(steps,bands,point,material,part){
      let last;
      for(let j=0;j<=bands;j++){
        const row=[];
        for(let i=0;i<=steps;i++){
          const [p,n,uv]=point(i/steps,j/bands);
          row.push(vertex(p,n,material,part,...(uv||[])));
        }
        if(last)strip(last,row);last=row;
      }
    }
    // Split at anatomical boundaries so every visible patch gets its own picking ID.
    for(const [left,right,part] of [[-99,-81,7],[-81,57,3],[57,86,2],[86,147,0]]){
      const surf=(x,a)=>{const [hi,lo,w]=section(x);return [x,(hi+lo+(hi-lo)*Math.cos(a))/2,w*Math.sin(a)];};
      shell(short,Math.max(3,Math.round((right-left)/(small?11:4))),(around,along)=>{
        const a=around*tau,x=mix(left,right,along),p=surf(x,a);
        const dx=surf(Math.min(147,x+.45),a).map((n,k)=>n-surf(Math.max(-99,x-.45),a)[k]);
        const da=surf(x,a+.008).map((n,k)=>n-surf(x,a-.008)[k]);
        return [p,ProbeGeometry.norm(ProbeGeometry.cross(da,dx)),[(x+99)/246,1-(51-p[1])/97*319/640]];
      },0,part);
    }
    // Lower cheek follows the jaw at the chin and tapers smoothly to zero at its hinge.
    for(const v of mesh.vertices){
      const [x,y]=v.pos;
      const weight=clamp((x-108)/37)*clamp((1.5-y)/4);
      if(weight)v.spread=[-.016*weight,-.10*weight,0];
    }
    function lobe(center,radii,mat,part,mobile=false){
      const begin=mesh.vertices.length;
      shell(small?10:24,small?6:14,(u,v)=>{
        const a=u*tau,b=(v-.5)*Math.PI,n=[Math.cos(b)*Math.cos(a),Math.sin(b),Math.cos(b)*Math.sin(a)];
        return [n.map((val,k)=>center[k]+radii[k]*val),ProbeGeometry.norm(n.map((val,k)=>val/radii[k]))];
      },mat,part);
      if(mobile)for(const v of mesh.vertices.slice(begin))v.spread=[-.016,-.100,0];
    }
    function fin(part,band,count,ray){
      for(const side of [-1,1]){
        shell(count,6,(u,v)=>{
          const [a,b]=ray(u),p=a.map((n,k)=>mix(n,b[k],v));
          p[2]+=side*.4+.5*Math.sin(u*count*Math.PI)*Math.sin(v*Math.PI);
          return [p,[0,.12,side*.993],[u,1-(323+band*105+v*99)/640]];
        },0,part);
      }
    }
    const dorsalCount=29;
    fin(4,0,dorsalCount*2,u=>{
      const x=mix(69,-81,u),hi=section(x)[0],j=Math.round(u*dorsalCount*2);
      const rise=(7+13*Math.sin(Math.PI*u)**.6+6*u)*(j%2&&u<.56?.72:1);
      return [[x,hi-1,0],[x-(4+10*u)*(1-u),hi+rise*(1-clamp((u-.85)/.15)),0]];
    });
    fin(6,0,26,u=>{const x=mix(-12,-80,u),y=section(x)[1];return [[x,y+1,0],[x-5-8*u,y-15*Math.sin(Math.PI*u)**.6,0]];});
    fin(7,2,28,u=>{
      const h=2*u-1;
      return [[-94,h*8,0],[-150+7*Math.abs(h)**2.9,h*35+1.4,0]];
    });
    for(const side of [-1,1]){
      const z=skin(106,12,side)[2];
      for(const [offset,rx,ry,rz,mat] of [[0,8.4,7.9,3.6,1],[2,6.8,6.4,3.3,2],[4.8,3.85,4.0,1.8,3],[6.15,1.05,1,.68,4]]){
        lobe([106+(mat===4?1.2:0),12+(mat===4?1.5:0),z+side*offset],[rx,ry,rz],mat,1);
      }
      const edge=[[74,30],[68,24],[66,15],[65,5],[62,-5],[59,-14],[61,-23],[68,-30],[75,-32]];
      mesh.sweep(edge.map(([x,y])=>skin(x,y,side,.6)),.85,5,2,small?4:8);
      mesh.sweep(edge.slice(1).map(([x,y])=>skin(x+2,y,side,.7)),.65,6,2,small?4:8);
      fin(5,1,16,u=>[skin(60+8*u,-3-12*u,side,1),[8+18*u-8*Math.sin(Math.PI*u),-12-20*u,side*(34+4*Math.sin(Math.PI*u))]]);
      fin(5,1,8,u=>[skin(53+9*u,-37,side,0),[22+13*u,-53+3*u,side*(13+6*u)]]);
      lobe(skin(128,6,side,.25),[1.4,.85,.55],5,0);
    }
    const throat=mesh.vertices.length;
    lobe([143,-1,0],[5.5,2.7,7.2],3,0);
    for(const v of mesh.vertices.slice(throat)){
      const w=clamp((1.7-v.pos[1])/5.4);
      v.spread=[-.016*w,-.10*w,0];
    }  // Oral cavity between fleshy lips
    lobe([144.4,2.0,0],[5.6,2.5,8.2],7,0);
    lobe([143.4,-2.0,0],[5.9,2.7,8.15],7,0,true);
    return mesh;
  }
  const world=(p,studio)=>p.map(x=>x*(studio?studioUnit:1));
  function build(small){
    return {...geometry(small),parts,texture,textureMaterial:0,world,normal:n=>n,spread:true,
      materials:[[150,158,130,16,19],[65,73,55,15,20],[191,158,78,31,23],[23,32,31,22,29],[246,243,213,6,12],[76,85,70,5,10],[209,204,161,8,12],[168,151,126,12,20]],
      homeAngle:.13,homePitch:.085,floorHeight:-.80,partTarget(id){const part=parts.find(p=>p.id===id);return part&&{...part,point:world(part.center,true)};}};
  }
  // Reuse posed, textured mesh projections for the school. The pond scale and camera
  // still determine the final pixel size; no minimum icon size is imposed.
  const tiles=new Map(),poses=new Map();
  function fieldPose(beat){
    if(!poses.has(beat)){
      const model=build(true);
      for(const v of model.vertices){
        const bend=clamp((18-v.pos[0])/168);
        v.pos[2]+=beat*20*bend*bend;
        v.normal=ProbeGeometry.norm([v.normal[0]+beat*.238*bend*v.normal[2],v.normal[1],v.normal[2]]);
      }
      poses.set(beat,window.createObjectLayer(model));
    }
    return poses.get(beat);
  }
  function drawFish(ctx,center,pxPerMm,angle,pitch,gape,swim){
    const a=Math.round(angle*48/tau),b=Math.round(pitch*18/Math.PI);
    const size=pxPerMm*300>90?384:96,jaw=Math.round(clamp(gape)*4)/4;
    const beat=Math.round(Math.sin(swim)*2)/2;
    const key=[(a%48+48)%48,b,size,jaw,beat].join('/');
    let tile=tiles.get(key);
    if(!tile){
      tile=document.createElement('canvas');tile.width=tile.height=size;
      fieldPose(beat).draw({context:tile.getContext('2d'),project:()=>[size/2,size/2],studio:true,
        scale:size/(320*studioUnit),phase:jaw,angle:a*tau/48,pitch:b*Math.PI/18,w:size,h:size,moving:true});
      if(tiles.size>=112)tiles.delete(tiles.keys().next().value);tiles.set(key,tile);
    }
    const width=320*pxPerMm;
    ctx.drawImage(tile,center[0]-width/2,center[1]-width/2,width,width);
  }
  Object.defineProperty(window.AoLabModels,id,{enumerable:true,configurable:true,get(){
    const model={...build(false),drawFish,lengthCm,referenceMass};
    Object.defineProperty(window.AoLabModels,id,{value:model,enumerable:true});return model;
  }});
})();
