/* Orthographic mesh layer for catalogue objects. The colour and picking buffers
   use the same depth test, including on browsers without a WebGL context. */
window.createObjectLayer=function(model){
  const buffer=document.createElement('canvas'), ink=buffer.getContext('2d');
  const texture=model.texture(), verts=model.vertices,indices=model.triangles;
  const xyz=new Float32Array(verts.length*3), light=new Float32Array(verts.length*2);
  let previousKey='',left=0,top=0,width=0,height=0,density=1,ids=null,depth=null,pixels=null;
  const posed=[false,true].map(studio=>(studio?verts:verts.slice(0,model.installedVertexCount??verts.length)).map(v=>({p:model.world(v.pos,studio),n:model.normal(v.normal,studio)})));
  function draw({context,project,studio,cutaway=false,lcdRow=2,phase,valveOpening=1,tracePart,isolatedPart=-1,angle,pitch,waterline,scale,w,h,moving}){
    const vertexCount=cutaway?model.cutVertexCount:studio?verts.length:(model.installedVertexCount??verts.length);
    const indexCount=cutaway?model.cutIndexCount:studio?indices.length:(model.installedIndexCount??indices.length);
    const p0=project([0,0,0]);
    const dpr=moving?.65:Math.min(2,Math.max(devicePixelRatio||1,1.35));
    const key=[studio,cutaway,lcdRow,(model.valveHinge||model.slideGate)?valveOpening:0,tracePart,isolatedPart,studio&&(model.offset||model.hinge||model.spread)?phase:1,angle,pitch,scale,p0[0],p0[1],studio?0:waterline,w,h,dpr].join('/');
    if(key!==previousKey){
      previousKey=key;
      const sr=Math.sin(angle),cr=Math.cos(angle),sp=Math.sin(pitch),cp=Math.cos(pitch);
      const off=model.offset?.(model.slideGate?valveOpening:studio?phase:1)??[0,0,0],zero=model.world([0,0,0],studio);
      const shift=model.world(off,studio).map((v,i)=>v-zero[i]);
      const data=posed[Number(studio)];
      const hinge=(studio||model.valveHinge)&&model.hinge,turn=(hinge?.angle??0)*(model.valveHinge?1-valveOpening:phase);
      const ch=Math.cos(turn),sh=Math.sin(turn);
      const screenY=Math.hypot(.46,.9);
      let x0=w,y0=h,x1=0,y1=0;
      for(let i=0;i<vertexCount;i++){
        if(isolatedPart>=0&&verts[i].part!==isolatedPart)continue;
        const {p,n}=data[i],moves=verts[i].slides||verts[i].rotates||verts[i].part===model.movingPart;
        let x=p[0]+(moves?shift[0]:0), z=p[2]+(moves?shift[2]:0),normalX=n[0],normalZ=n[2];
        let y=p[1]+(moves?shift[1]:0);
        if(studio&&verts[i].spread){
          const offset=verts[i].spread;
          x+=phase*offset[0];y+=phase*offset[1];z+=phase*offset[2];
        }
        if(moves&&hinge){
          const dx=x-hinge.pivot[0],dz=z-hinge.pivot[2];
          x=hinge.pivot[0]+ch*dx+sh*dz;z=hinge.pivot[2]-sh*dx+ch*dz;
          normalX=ch*n[0]+sh*n[2];normalZ=-sh*n[0]+ch*n[2];
        }
        const d=x*sr+z*cr;
        const px=p0[0]+scale*(x*cr-z*sr),py=p0[1]+scale*screenY*(d*sp-y*cp);
        xyz[3*i]=px;xyz[3*i+1]=py;xyz[3*i+2]=d*cp+y*sp;
        x0=Math.min(x0,px);y0=Math.min(y0,py);x1=Math.max(x1,px);y1=Math.max(y1,py);
        const nzflat=normalX*sr+normalZ*cr, nx=normalX*cr-normalZ*sr,ny=n[1]*cp-nzflat*sp,nz=nzflat*cp+n[1]*sp;
        const mat=model.materials[verts[i].mat];
        const keyLight=Math.max(0,-.49*nx+.64*ny+.59*nz);
        const rim=Math.max(0,.67*nx+.48*ny-.56*nz);
        light[2*i]=.45+.67*keyLight+.30*rim+.09*Math.max(ny,0);
        const strip=Math.max(0,-.34*nx+.42*ny+.842*nz);
        const reflection=Math.max(0,.82*nx+.28*ny+.493*nz);
        light[2*i+1]=mat[3]*(Math.pow(strip,mat[4])+.52*Math.pow(reflection,mat[4]*.6));
      }
      left=Math.max(0,Math.floor(x0)-1);top=Math.max(0,Math.floor(y0)-1);
      width=Math.max(0,Math.min(w,Math.ceil(x1)+1)-left);height=Math.max(0,Math.min(h,Math.ceil(y1)+1)-top);
      if(width&&height){
        density=Math.min(dpr,Math.sqrt((moving?180000:1700000)/(width*height)));
        const tile=moving?32:1;
        const sw=Math.ceil(width*density/tile)*tile,sh=Math.ceil(height*density/tile)*tile;
        if(buffer.width!==sw||buffer.height!==sh||!pixels){
          buffer.width=sw;buffer.height=sh;
          pixels=ink.createImageData(sw,sh);depth=new Float32Array(sw*sh);ids=new Uint8Array(sw*sh);
        }
        depth.fill(-Infinity);ids.fill(0);pixels.data.fill(0);
        for(let i=0;i<vertexCount;i++){xyz[3*i]=(xyz[3*i]-left)*sw/width;xyz[3*i+1]=(xyz[3*i+1]-top)*sh/height;}
        const out=pixels.data,tex=texture.data;
        const shared=model.sharedBusChannels?.includes(tracePart);
        const selected=tracePart?model.parts.findIndex(p=>p.id===tracePart):-1;
        for(let k=0;k<indexCount;k+=3){
          const a=indices[k],b=indices[k+1],c=indices[k+2],ia=a*3,ib=b*3,ic=c*3;
          if(isolatedPart>=0&&verts[a].part!==isolatedPart)continue;
          const ax=xyz[ia],ay=xyz[ia+1],bx=xyz[ib],by=xyz[ib+1],cx=xyz[ic],cy=xyz[ic+1];
          const ux=bx-ax,uy=by-ay,vx=cx-ax,vy=cy-ay,det=ux*vy-uy*vx;
          if(Math.abs(det)<.001)continue;
          const xmin=Math.max(0,Math.floor(Math.min(ax,bx,cx))),xmax=Math.min(sw-1,Math.ceil(Math.max(ax,bx,cx)));
          const ymin=Math.max(0,Math.floor(Math.min(ay,by,cy))),ymax=Math.min(sh-1,Math.ceil(Math.max(ay,by,cy)));
          const va=verts[a],vb=verts[b],vc=verts[c],mat=model.materials[va.mat];
          const printOffset=va.part===model.lcdPart?model.lcdOffset(lcdRow):0;
          const db=vy/det,dc=-uy/det;
          for(let y=ymin;y<=ymax;y++){
            const dy=y+.5-ay,dx=xmin+.5-ax;
            let wb=(dx*vy-dy*vx)/det,wc=(ux*dy-uy*dx)/det;
            for(let x=xmin;x<=xmax;x++,wb+=db,wc+=dc){
              const wa=1-wb-wc;
              if(wa<-.0001||wb<-.0001||wc<-.0001)continue;
              const z=wa*xyz[ia+2]+wb*xyz[ib+2]+wc*xyz[ic+2],idx=y*sw+x;
              if(z<depth[idx])continue;
              depth[idx]=z;ids[idx]=va.part+1;
              const diffuse=wa*light[a*2]+wb*light[b*2]+wc*light[c*2];
              const gloss=wa*light[a*2+1]+wb*light[b*2+1]+wc*light[c*2+1];
              let r=mat[0],g=mat[1],blue=mat[2];
              if(va.mat===model.textureMaterial){
                const u=wa*va.u+wb*vb.u+wc*vc.u,v=wa*va.v+wb*vb.v+wc*vc.v+printOffset;
                const ti=4*(Math.min(texture.height-1,Math.max(0,Math.floor((1-v)*texture.height)))*texture.width+Math.min(texture.width-1,Math.max(0,Math.floor(u*texture.width))));
                r=tex[ti];g=tex[ti+1];blue=tex[ti+2];
              }
              if(!studio&&waterline>0&&va.pos[1]*wa+vb.pos[1]*wb+vc.pos[1]*wc<waterline){
                r=r*.65+34;g=g*.65+61;blue=blue*.65+60;
              }
              r=r*diffuse+gloss;g=g*diffuse+gloss;blue=blue*diffuse+gloss;
              if(selected>=0&&va.part!==selected&&!(shared&&va.bus)){
                const gray=(.30*r+.59*g+.11*blue)*.55+74;
                r=r*.22+gray*.78;g=g*.22+gray*.78;blue=blue*.22+gray*.78;
              }
              out[idx*4]=r;out[idx*4+1]=g;out[idx*4+2]=blue;out[idx*4+3]=255;
            }
          }
        }
        ink.putImageData(pixels,0,0);
      }
    }
    if(width&&height){
      context.save();
      if(studio&&!moving&&w>260){context.shadowColor='rgba(30,37,34,.18)';context.shadowBlur=9;context.shadowOffsetY=7;}
      context.drawImage(buffer,left,top,width,height);context.restore();
    }
  }
  function pick(x,y,pad=0){
    if(!width||!height||!ids||x<left-pad||y<top-pad||x>left+width+pad||y>top+height+pad)return null;
    const at=(x,y)=>{
      const ix=Math.floor((x-left)*buffer.width/width),iy=Math.floor((y-top)*buffer.height/height);
      return ix>=0&&iy>=0&&ix<buffer.width&&iy<buffer.height?ids[iy*buffer.width+ix]:0;
    };
    let id=at(x,y);
    for(let r=2;!id&&r<=pad;r+=2)for(let k=0;k<8&&!id;k++)id=at(x+r*Math.cos(k*Math.PI/4),y+r*Math.sin(k*Math.PI/4));
    return id?model.parts[id-1]:null;
  }
  return {draw,pick};
};
