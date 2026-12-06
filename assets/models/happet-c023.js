// Loaded shape of a 250 × 500 mm lay-flat bag. Y is height above the rounded weld.
function buildHappetBag(){
  const tau=2*Math.PI,{sin,cos,abs}=Math,waterY=112;
  const parts=[
    ['film','Màng túi trong suốt',[65,185,38],2.35],
    ['neck','Miệng túi xếp nếp',[5,334,1],3.6],
    ['band','Dây buộc cổ túi',[5,298,7],5.2],
    ['weld','Đường hàn đáy bo tròn',[-7,8,2],3,.24,-.20],
    ['air','Khoang khí',[0,211,0],1.9],
    ['water','Nước vận chuyển',[0,111,12],2.45],
    ['fry','Cá giống trong túi',[11,67,17],3.75]
  ].map(([id,label,center,zoom,angle=.24,pitch=.13])=>({id,label,center,zoom,angle,pitch}));
  const world=(p,studio)=>studio?[p[0]*.0071,(p[1]-173)*.0071,p[2]*.0071]:p.map(v=>v*.006);
  const points=[],faces=[];
  function point(p){points.push(p);return points.length-1;}
  function face(ids,part,material,color=null,fish=-1){
    const a=points[ids[0]],b=points[ids[1]],c=points[ids[2]],n=ProbeGeometry.norm(ProbeGeometry.cross(b.map((v,i)=>v-a[i]),c.map((v,i)=>v-a[i])));
    faces.push({ids,part,material,color,fish,n,center:[0,1,2].map(k=>ids.reduce((s,i)=>s+points[i][k],0)/ids.length)});
  }
  const profile=[[0,36,2],[5,56,9],[16,67,33],[35,75,50],[75,80,65],[waterY,81,69],
    [159,80,69],[207,78,68],[235,74,64],[258,65,56],[278,43,34],[290,18,15],[296,7,6],[302,7,7],
    [311,10,9],[323,18,14],[337,28,19],[345,32,22]];
  const n=56;
  function filmPoint(k,a){
    const [y,rx,rz]=profile[k],gather=Math.max(0,(y-220)/120);
    const twist=.16*sin(y*.016)+Math.max(0,y-252)*.009;
    const fold=1+(.022+gather*.19)*cos(9*a+twist*5)+.018*sin(5*a-y*.019);
    const lateral=(y/345)**3*10;
    return [lateral+rx*fold*cos(a+twist),y+(k===profile.length-1?6*sin(4*a)+3*cos(7*a):0),rz*fold*sin(a+twist)];
  }
  const rows=profile.map((_,k)=>Array.from({length:n},(_,j)=>point(filmPoint(k,tau*j/n))));
  for(let k=1;k<rows.length;k++)for(let j=0;j<n;j++){
    const next=(j+1)%n,ids=[rows[k-1][j],rows[k][j],rows[k][next],rows[k-1][next]];
    face(ids,k>=14?'neck':k>5?'air':'water',k>=14?'pleat':'film');
  }
  // The meniscus and the gas above it remain distinct when viewed from underneath.
  const middle=point([0,waterY-.8,0]);
  for(let j=0;j<n;j++)face([middle,rows[5][(j+1)%n],rows[5][j]],'water','surface');
  // The rounded heat seal follows the base of the bag in its original lay-flat plane.
  const weld=[];
  for(let j=0;j<=40;j++){
    const u=j/20-1,x=u*72,y=1+27*abs(u)**3.6;
    const row=[point([x,y,0]),point([x,y+3.2,1.1]),point([x,y+5.3,.25])];
    if(j){for(let k=0;k<2;k++)face([weld[j-1][k],row[k],row[k+1],weld[j-1][k+1]],'weld','seam',k?'#b5cbc7':'#7f9e9b');}weld.push(row);
  }
  // Thin strips catch light along a few long creases in the clear film.
  for(let s=0;s<11;s++){
    const a=tau*s/11+.07,first=s%3?2:7,last=s%3===1?9:12;
    let prev;
    for(let k=first;k<=last;k++){
      const angle=a+.04*sin(s+k*.8),width=.012+.028*sin(Math.PI*(k-first)/(last-first));
      const edge=[-.5,.5].map(t=>point(filmPoint(k,angle+t*width).map((v,i)=>i===1?v:v*1.009)));
      if(prev)face([prev[0],edge[0],edge[1],prev[1]],'film','glint');
      prev=edge;
    }
  }
  const bandCenter=filmPoint(12,0)[0]-profile[12][1];
  for(let turn=0;turn<3;turn++){
    let prev;
    for(let j=0;j<=48;j++){
      const a=tau*j/48,y=296+turn*2.1+1.6*sin(a+turn*.8);
      const edge=[-1.1,1.1].map(d=>point([bandCenter+8.6*cos(a),y+d,7.7*sin(a)]));
      if(prev)face([prev[0],edge[0],edge[1],prev[1]],'band','solid',turn===1?'#7c9953':'#9aae73');
      prev=edge;
    }
  }
  // Each juvenile has a lenticular body, fins, a gill line and markings on both flanks.
  const fishStart=faces.length;
  const fishCenters=[[11,67,17],[-24,41,-20],[21,87,-28]];
  function makeFish(f,species){
    const [cx,cy,cz]=fishCenters[f],yaw=[.22,2.82,-.67][f],size=[1,.82,.69][f],cat=species==='catfish',carp=species==='carp';
    const convert=(x,y,z)=>point([cx+size*(x*cos(yaw)+z*sin(yaw)),cy+y*size,cz+size*(z*cos(yaw)-x*sin(yaw))]);
    const length=cat?39:33,height=cat?8:12.4;
    const shape=[[0,.10],[.12,.27],[.23,.55],[.38,.90],[.57,1],[.74,.87],[.88,.58],[1,.08]];
    let prev;
    const rgb=cat?[88,97,90]:carp?[158,140,97]:[134,148,124];
    for(const [u,r] of shape){
      const row=Array.from({length:16},(_,j)=>{const a=tau*j/16;return convert((u-.5)*length*1.52,cos(a)*r*height,sin(a)*r*5.5);});
      if(prev)for(let j=0;j<16;j++){
        const k=(j+1)%16,tone=.97-.15*cos((j+.5)*tau/16);
        face([prev[j],row[j],row[k],prev[k]],'fry','solid',rgb.map(c=>c*tone),f);
      }prev=row;
    }
    const fin=(poly,color)=>face(poly.map(p=>convert(...p)),'fry','solid',color,f);
    const tail=-length*.75;
    fin([[tail+3,2,0],[tail-8,8,2],[tail-11,8,2],[tail-10,1,2.4],[tail-10,-7,2],[tail-7,-7,2],[tail+3,-2,0]],'#819786');
    for(let r=-2;r<=2;r++)fin([[tail,0,.3],[tail-9,3*r,2.55],[tail-8.5,3*r+.42,2.55]],'#a4ae98');
    const top=height*.79;
    fin([[-16,top-5,0],[-12,top+5,0],[-9,top+3,0],[-6,top+6,0],[-4,top+4,0],[0,top+6,0],[4,top+4,0],[13,top-2,0]],'#829480');
    for(const side of [-1,1]){
      const sideAt=(u,y)=>{const hi=shape.findIndex(v=>v[0]>=u),[a,r]=shape[hi-1],[b,t]=shape[hi],rr=r+(t-r)*(u-a)/(b-a);
        return convert((u-.5)*length*1.52,y,side*(.14+5.5*rr*Math.sqrt(Math.max(0,1-(y/(rr*height))**2))));};
      if(!cat)for(let k=0;k<3;k++)for(let j=0;j<8;j++){
        const u=.33+j*.041+(k%2)*.014,y=-1.2+k*1.55;
        face([sideAt(u,y+.55),sideAt(u+.012,y),sideAt(u+.018,y+.55),sideAt(u+.012,y+.25)],'fry','detail','#bdc6a8',f);
      }
      if(!cat&&!carp)for(let i=0;i<6;i++){
        const u=.29+i*.073;
        face([sideAt(u,4.2),sideAt(u+.035,5.7),sideAt(u+.019,-4.2),sideAt(u+.004,-2.5)],'fry','detail','#697c6c',f);
      }
      for(const [rad,col] of [[2.2,'#ceb879'],[1.37,'#253536'],[.38,'#eff2dc']]){
        const ids=Array.from({length:12},(_,j)=>sideAt(.837+rad*cos(tau*j/12)/(1.52*length),2.3+rad*sin(tau*j/12)));
        face(ids,'fry','detail',col,f);
      }
      face([sideAt(.745,1),sideAt(.72,-2),sideAt(.74,-4),sideAt(.713,-2.2)],'fry','detail','#677a70',f);
      fin([[1,0,side*5],[3,-3,side*6],[-7,-7,side*7]],'#879a87');
    }
  }
  const speciesFaces={};
  for(const species of ['carp','catfish']){
    fishCenters.forEach((_,f)=>makeFish(f,species));
    speciesFaces[species]=faces.splice(fishStart);
  }
  const clamp=n=>Math.min(1,Math.max(0,n));
  const smooth=n=>{const t=clamp(n);return t*t*(3-2*t);};
  const mix=(a,b,t)=>a+(b-a)*t;
  // The bag rotates about its waterline. Its open lip ends just below the pond surface.
  function opening(release){
    const open=smooth(release/.13),angle=1.68*smooth((release-.09)/.21);
    return {open,angle,c:cos(angle),s:sin(angle)};
  }
  function bagPose([x,y,z],pose){
    if(!pose.open)return [x,y,z];
    if(y>235){
      let k=7;while(k<profile.length-1&&profile[k][0]<y)k++;
      const a=profile[k-1],b=profile[k],u=clamp((y-a[0])/(b[0]-a[0]));
      const rx=mix(a[1],b[1],u),rz=mix(a[2],b[2],u),neck=smooth((y-235)/56)*pose.open;
      const axis=10*(y/345)**3;
      const azimuth=Math.atan2(z/rz,(x-axis)/rx),wrinkle=1+.035*cos(9*azimuth+y*.011);
      x=mix(x,axis+54*wrinkle*cos(azimuth),neck);z=mix(z,49*wrinkle*sin(azimuth),neck);
    }
    return [pose.c*x+pose.s*(y-waterY),waterY+pose.c*(y-waterY)-pose.s*x,z];
  }
  function swimmers(release,phase){
    const tilt=smooth((release-.09)/.21);
    return [[1,62,22],[-8,44,-16],[9,85,-18]].map(([x,y,z],i)=>{
      const progress=clamp((release-.30-i*.10)/.48),travel=smooth(progress);
      const start=mix(x,y-waterY,tilt),end=505+i*33;
      const cx=mix(start,end,travel),cy=mix(mix(y,75+i*4,tilt),55+i*7,travel);
      const fan=clamp((cx-263)/242),spread=[95,-95,31][i];
      const cz=z+spread*fan*fan+2.4*sin(phase*tau+i);
      const yaw=(1-tilt)*[.16,2.85,-.33][i]+Math.atan2(spread*2*fan,242);
      const c=cos(yaw),s=sin(yaw);
      return {outside:cx-40>238,center:[cx,cy,cz],map:([a,b,d])=>[cx+a*c-d*s,cy+b,cz+a*s+d*c]};
    });
  }
  function createLayer(){
    let hits=[],ctx;
    const juveniles=fishCenters.map(()=>window.AoLabModels['ca-giong'].createLayer(false));
    function draw({context,project,studio,angle,pitch,phase,fishKind,release=0}){
      ctx=context;hits=[];
      const zero=project(world([0,0,0],studio)),ex=project(world([1,0,0],studio)),ey=project(world([0,1,0],studio)),ez=project(world([0,0,1],studio));
      const axes=[ex,ey,ez].map(p=>[p[0]-zero[0],p[1]-zero[1]]);
      const view=[sin(angle)*cos(pitch),sin(pitch),cos(angle)*cos(pitch)];
      const shifts=fishCenters.map((_,i)=>[2.8*sin(tau*phase+i),1.1*sin(tau*phase*2+i),1.7*cos(tau*phase+i)]);
      const projectLocal=p=>[zero[0]+p[0]*axes[0][0]+p[1]*axes[1][0]+p[2]*axes[2][0],zero[1]+p[0]*axes[0][1]+p[1]*axes[1][1]+p[2]*axes[2][1]];
      const tilapia=fishKind==='tilapia'||!fishKind;
      const pose=opening(release),animals=tilapia?swimmers(release,phase):[];
      const formed=release?points.slice(0,rows[rows.length-1][n-1]+1).map(p=>bagPose(p,pose)):null;
      const posed=id=>formed?.[id]??(release?bagPose(points[id],pose):points[id]);
      const projected=[];
      const dot=(p,n)=>p[0]*n[0]+p[1]*n[1]+p[2]*n[2];
      const polygons=faces.concat(speciesFaces[fishKind]||[]).filter(f=>!release||(f.part!=='band'||pose.open<.15)&&(f.material!=='surface'||pose.angle<.24)).map(f=>{
        const frontDetail=f.material==='detail'&&view[0]*(f.center[0]-fishCenters[f.fish][0])+view[2]*(f.center[2]-fishCenters[f.fish][2])>0;
        const depth=dot(release?bagPose(f.center,pose):f.center,view)+(f.fish>=0?dot(shifts[f.fish],view):0)+(frontDetail?1:0);
        return {f,depth};
      });
      animals.forEach((animal,i)=>polygons.push({animal,i,depth:dot(animal.center,view)}));
      if(pose.open>.1){
        const lip=rows[rows.length-1];
        lip.forEach((id,j)=>{
          const a=posed(id),b=posed(lip[(j+1)%n]);
          polygons.push({rim:[a,b],depth:(dot(a,view)+dot(b,view))/2+.5});
        });
      }
      polygons.sort((a,b)=>a.depth-b.depth);
      const screenShift=shifts.map(p=>projectLocal(p).map((v,i)=>v-zero[i]));
      for(const {f,animal,i,rim} of polygons){
        if(rim){
          ctx.beginPath();ctx.moveTo(...projectLocal(rim[0]));ctx.lineTo(...projectLocal(rim[1]));
          ctx.lineWidth=1.25;ctx.strokeStyle='rgba(218,244,231,.86)';ctx.stroke();continue;
        }
        if(animal){
          const drawOpts={context:ctx,project:projectLocal,angle,pitch,phase:phase*3+i*.31};
          juveniles[i].paint(drawOpts,animal.map,true);
          hits.push({fishLayer:juveniles[i]});continue;
        }
        const facing=dot(f.n,view),grazing=(1-Math.min(1,abs(facing)))**2;
        const path=new Path2D(),d=f.fish>=0?screenShift[f.fish]:[0,0];
        f.ids.forEach((id,i)=>{const p=projected[id]??(projected[id]=projectLocal(posed(id)));path[i?'lineTo':'moveTo'](p[0]+d[0],p[1]+d[1]);});path.closePath();
        const silver=.22+.78*Math.max(0,dot(f.n,[-.46,.62,.64]))**3;
        let color=f.color,pick=f.part;
        switch(f.material){
          case 'film':
          case 'pleat':{
            const wet=f.part==='water',fold=f.material==='pleat';
            const shine=Math.min(1,Math.max(0,(silver-.24)*(fold?2.1:1.65)));
            const alpha=(wet?.14:.055)+grazing*.32+silver*(fold?.41:.22);
            const base=wet?[72,163,163]:[116,151,149];
            color='rgba('+base.map(v=>Math.round(v+(249-v)*shine)).join(',')+','+alpha+')';
            if(!fold&&grazing>.37)pick='film';
            break;
          }
          case 'surface':color='rgba(106,192,189,.42)';break;
          case 'seam':break;
          case 'glint':color='rgba(251,255,253,'+(.26+.42*abs(facing))+')';break;
          default:{
            if(Array.isArray(color)){const lit=.88+.16*silver;color='rgb('+color.map(c=>Math.round(c*lit)).join(',')+')';}
          }
        }
        ctx.fillStyle=color;ctx.fill(path);
        if(f.material==='solid'&&f.fish>=0){ctx.strokeStyle=color;ctx.lineWidth=.45;ctx.stroke(path);}
        hits.push({path,part:pick,pass:f.material==='film'||f.material==='surface'||f.material==='glint',narrow:f.material==='glint'||f.material==='seam'});
      }
    }
    function pick(x,y,pad=0){
      if(!ctx)return null;
      ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.lineWidth=Math.max(1,pad);
      let transparent=null;
      for(let i=hits.length-1;i>=0;i--){
        const h=hits[i];if(h.fishLayer){if(h.fishLayer.pick(x,y)){ctx.restore();return parts.find(p=>p.id==='fry');}continue;}
        if(!ctx.isPointInPath(h.path,x,y)&&!(h.narrow&&ctx.isPointInStroke(h.path,x,y)))continue;
        if(!h.pass){ctx.restore();return parts.find(p=>p.id===h.part);}
        transparent??=h.part;
      }
      ctx.restore();return parts.find(p=>p.id===transparent);
    }
    return {draw,pick};
  }
  return {parts,vertices:points.map(pos=>({pos})),world,createLayer,homeAngle:.33,homePitch:.14,thumbnailPhase:0,
    swimmers,bankMount:'float',installedScale:.006,draft:waterY*.006,focusHeight:1.15,focusZoom:4.2,
    partTarget(id){const p=parts.find(p=>p.id===id);return p&&{...p,point:world(p.center,true)};}};
}
Object.defineProperty(window.AoLabModels,'tui',{enumerable:true,configurable:true,get(){
  const model=buildHappetBag();Object.defineProperty(window.AoLabModels,'tui',{enumerable:true,value:model});return model;
}});
