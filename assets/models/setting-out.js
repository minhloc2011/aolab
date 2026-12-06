// Coordinates are in metres, with the same axes and datum as the soil model.
(() => {
  const soil=window.AoLabModels.dat;
  const {site,world}=soil;
  const names=['A','B','C','D'];
  const edges=['AB','BC','CD','DA'];
  const parts=[...names.map(n=>({id:n,label:'Cọc '+n})),...edges.map(n=>({id:n,label:'Dây '+n}))];
  const top=.78,tie=.53,buried=.34,r=.055;
  const fmt=n=>n.toLocaleString('vi-VN',{maximumFractionDigits:2})+' m';
  function layout(pond){
    const {length,width}=site.opening(pond),x=length/2,z=width/2;
    return {length,width,diagonal:Math.hypot(length,width),corners:[[-x,-z],[x,-z],[x,z],[-x,z]]};
  }
  const status=phase=>phase>=1?'Khung đã khép kín':phase<.5?'Đóng cọc '+names[Math.floor(phase*8)]:'Căng dây '+edges[Math.floor(phase*8)-4];
  function partTarget(id,pond=document.body.dataset.pond,studio=true){
    const corners=layout(pond).corners;
    const index=parts.findIndex(p=>p.id===id),edge=index>=4,i=index%4;
    const [x,z]=corners[i],next=corners[(i+1)%4];
    const point=edge?[(x+next[0])/2,tie,(z+next[1])/2]:[x,tie,z];
    return {...parts[index],point:world(point,studio),zoom:edge?2.1:5.2,pitch:edge?.58:.32};
  }
  function createLayer(){
    const ground=soil.createLayer();
    let hits=[];
    function draw(opts){
      const {context:c,project,angle,studio,phase,pond,annotations,frame}=opts;
      if(studio&&opts.showGround!==false)ground.draw({...opts,phase:0,annotations:false,showPlan:false});
      const {corners,length,width,diagonal}=layout(pond);
      const p=(x,y,z)=>project(world([x,y,z],studio));
      const along=(x,z)=>x*Math.sin(angle)+z*Math.cos(angle);
      const clamp=t=>Math.max(0,Math.min(1,t));
      const sequence=clamp(phase)*8;
      hits=[];c.save();c.lineJoin='round';c.lineCap='round';
      function line(a,b,color,weight,dash=[]){
        c.setLineDash(dash);c.strokeStyle=color;c.lineWidth=weight;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();c.setLineDash([]);
      }
      function face(points,color){
        c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();
      }
      function ring(x,y,z,rad=r){return [[-rad,-rad],[rad,-rad],[rad,rad],[-rad,rad]].map(([a,b])=>p(x+a,y,z+b));}
      function tag(text,x,y,ink,bg,round=false){
        c.font=round?'bold 12px system-ui':'600 13px system-ui';
        const w=round?22:c.measureText(text).width+14,h=round?22:23;
        if(x+w/2<frame.left||x-w/2>frame.right||y+h/2<frame.top||y-h/2>frame.bottom)return;
        c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,round?11:5);c.fillStyle=bg;c.fill();
        c.lineWidth=.9;c.strokeStyle=ink;c.stroke();c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;c.fillText(text,x,y);
      }
      const jobs=[],labels=[];
      for(let i=0;i<4;i++){
        const [x,z]=corners[i],u=clamp(sequence-i);if(!u)continue;
        const drive=clamp((u-.24)/.76);
        const blows=drive*3,stroke=blows%1;
        const penetration=(Math.floor(blows)+clamp((stroke-.48)/.16))/3;
        const lift=(1-penetration)*buried+Math.max(0,1-u/.24)*.40;
        jobs.push({depth:along(x,z),paint:()=>{
          const foot=Math.max(0,lift-buried),toe=Math.max(foot,lift-buried+.16);
          const point=p(x,foot,z),end=p(x,top+lift,z),base=ring(x,toe,z);
          const shadow=p(x,0,z);c.beginPath();c.ellipse(...shadow,Math.max(2,Math.abs(p(x+r*2.5,0,z)[0]-shadow[0])),2,0,0,2*Math.PI);c.fillStyle='#6f784c';c.fill();
          function block(lo,hi,palette,radius){
            const lower=ring(x,lo,z,radius),upper=ring(x,hi,z,radius);
            const side=[0,1,2,3].filter(j=>[-Math.cos(angle),Math.sin(angle),Math.cos(angle),-Math.sin(angle)][j]>0);
            side.forEach(j=>{const k=(j+1)%4;face([lower[j],lower[k],upper[k],upper[j]],palette[j%2]);});
            face(upper,palette[2]);
          }
          // Once the point enters the ground only the exposed timber is drawn.
          if(toe>foot)for(let j=0;j<4;j++)face([point,base[j],base[(j+1)%4]],'#a37b4c');
          block(toe,top+lift,['#af7a41','#8c5f36','#d1ad78'],r);
          block(top+lift-.17,top+lift,['#c66031','#9c492d','#f39753'],r+.003);
          block(top+lift-.20,top+lift-.17,['#fff5d7','#e2d8b6','#f2e9c9'],r+.003);
          if(sequence>4&&sequence>=4+i){
            for(const y of [tie-.025,tie,tie+.025])block(y,y+.013,['#ed9b37','#ce7424','#ffd68c'],r+.008);
          }
          if(u<1&&u>=.24){
            // The hammer descends before each short movement of the stake into the soil.
            const swing=(1+Math.cos(stroke*Math.PI*2))*.5;
            const y=top+lift+.40*swing;
            const handle=p(x+.55,y+.18+.26*swing,z+.12);
            const neck=p(x+.03,y+.14,z);
            const weight=Math.max(2,Math.hypot(handle[0]-neck[0],handle[1]-neck[1])*.09);
            line(neck,handle,'#7e522e',weight);
            const lower=[[-.115,-.085],[.115,-.085],[.115,.085],[-.115,.085]].map(([a,b])=>p(x+a,y,z+b));
            const upper=[[-.115,-.085],[.115,-.085],[.115,.085],[-.115,.085]].map(([a,b])=>p(x+a,y+.23,z+b));
            for(let j=0;j<4;j++){
              const k=(j+1)%4;
              if([-Math.cos(angle),Math.sin(angle),Math.cos(angle),-Math.sin(angle)][j]>0)
                face([lower[j],lower[k],upper[k],upper[j]],j%2?'#434d4d':'#626e69');
            }
            face(upper,'#8e9991');
          }
          hits.push({id:names[i],a:point,b:end});
          if(annotations)labels.push(()=>{
            const y=end[1]-(u<1?35:15);
            tag(names[i],end[0],y,'#304f40','#fffcef',true);
            hits.push({id:names[i],a:[end[0],y],b:[end[0],y],radius:11});
          });
        }});
      }
      if(!opts.postsOnly)edges.forEach((id,i)=>{
        const t=clamp(sequence-4-i);if(!t)return;
        const [x,z]=corners[i],[xx,zz]=corners[(i+1)%4];
        const a=p(x,tie,z),b=p(x+(xx-x)*t,tie,z+(zz-z)*t);
        jobs.push({depth:along(x+(xx-x)*t/2,z+(zz-z)*t/2),paint:()=>{
          line(a,b,'#805123',3);line(a,b,'#fbb44c',1.65);hits.push({id,a,b});
        }});
      });
      jobs.sort((a,b)=>a.depth-b.depth).forEach(job=>job.paint());
      if(annotations&&frame){
        const xy=corners.map(([x,z])=>p(x,tie,z));
        const centre=p(0,tie,0);
        // Measurements appear only once the corresponding string has reached its peg.
        [0,1].forEach(i=>{
          if(sequence<5+i)return;
          const a=xy[i],b=xy[i+1],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;
          const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
          if(len<1)return;
          const sign=(-dy*(mx-centre[0])+dx*(my-centre[1])>=0?1:-1),nx=-dy/len*sign,ny=dx/len*sign;
          const shift=(v,n)=>[v[0]+n*nx,v[1]+n*ny];
          const color='#3e5b4b';
          line(shift(a,5),shift(a,21),color,.9);line(shift(b,5),shift(b,21),color,.9);line(shift(a,17),shift(b,17),color,.9);
          labels.push(()=>tag((i?'Rộng ':'Dài ')+fmt(i?width:length),mx+nx*30,my+ny*30,color,'#fffdf1'));
        });
        if(sequence>=8){
          [[0,2,'AC',.33],[1,3,'BD',.33]].forEach(([i,j,id,t])=>{
            const a=xy[i],b=xy[j];line(a,b,'#396c6a',1.3,[6,5]);
            labels.push(()=>tag(id+' · '+fmt(diagonal),a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,'#315d59','#f1f7e9'));
          });
        }
        labels.forEach(paint=>paint());
      }
      c.restore();
    }
    function pick(x,y,pad=4){
      // Prefer pegs at the ends of strings, including near edge-on views.
      const order=hits.slice().reverse().sort((a,b)=>a.id.length-b.id.length);
      return order.find(({a,b,radius=5})=>{
        const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));
        return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)<=Math.max(radius,pad);
      });
    }
    return {draw,pick};
  }
  window.AoLabModels.coc={parts,world,vertices:soil.vertices,layout,status,partTarget,createLayer,
    homeAngle:.42,homePitch:.64,thumbnailPhase:1,runMs:12000};
})();
