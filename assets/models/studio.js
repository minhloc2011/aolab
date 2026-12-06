/* Desktop probe inspector. Geometry and labels stay on the graphics card while
   orbiting. Picking uses the same depth test in a small off-screen target. */
window.createProbeStudio=function(canvas,model){
  const surface=document.createElement('canvas');
  surface.className='studio-gpu';
  surface.setAttribute('aria-hidden','true');
  const gl=surface.getContext('webgl',{alpha:true,antialias:true,depth:true,stencil:false});
  if(!gl)return null;
  const vertexSource=`
    attribute vec3 position, normal, spread;
    attribute vec2 uv;
    attribute vec4 material, features;
    uniform vec3 across, down, toward, shift;
    uniform vec2 origin, size, hingeRotation;
    uniform vec3 hingePivot;
    uniform float scale, opening, isolated;
    uniform mediump float picking;
    varying mediump vec3 base;
    varying mediump vec2 coords, light;
    varying mediump float label, part, bus;
    void main(){
      if(isolated>0.5 && abs(features.y-isolated)>0.5){
        gl_Position=vec4(2.0,2.0,2.0,1.0);return;
      }
      vec3 p=position+shift*features.w+spread*opening;
      vec3 rotatedNormal=normal;
      if(features.w>.5){
        mat2 turn=mat2(hingeRotation.x,-hingeRotation.y,hingeRotation.y,hingeRotation.x);
        p.xz=hingePivot.xz+turn*(p.xz-hingePivot.xz);
        rotatedNormal.xz=turn*normal.xz;
      }
      vec2 pixel=origin+scale*vec2(dot(p,across),1.0107423*dot(p,down));
      gl_Position=vec4(2.0*pixel.x/size.x-1.0,1.0-2.0*pixel.y/size.y,-dot(p,toward)/16.0,1.0);
      part=features.y;
      if(picking>0.5)return;
      vec3 n=vec3(dot(rotatedNormal,across),-dot(rotatedNormal,down),dot(rotatedNormal,toward));
      float key=max(0.0,dot(n,vec3(-.49,.64,.59))), rim=max(0.0,dot(n,vec3(.67,.48,-.56)));
      light.x=.45+.67*key+.30*rim+.09*max(n.y,0.0);
      float a=max(0.0,dot(n,vec3(-.34,.42,.842))), b=max(0.0,dot(n,vec3(.82,.28,.493)));
      light.y=material.a*(pow(a,features.x)+.52*pow(b,features.x*.6));
      base=material.rgb;coords=vec2(uv.x,1.0-uv.y);label=mod(features.z,2.0);bus=step(1.5,features.z);
    }`;
  const fragmentSource=`
    precision mediump float;
    uniform mediump float picking;
    uniform sampler2D printMap;
    uniform float trace,traceBus;
    varying mediump vec3 base;
    varying mediump vec2 coords, light;
    varying mediump float label, part, bus;
    void main(){
      if(picking>.5){gl_FragColor=vec4(part/255.0,0.0,0.0,1.0);return;}
      vec3 color=label>.5?texture2D(printMap,coords).rgb:base;
      vec3 lit=color*light.x+vec3(light.y);
      if(trace>.5 && abs(part-trace)>.5 && traceBus*bus<.5)lit=mix(lit,vec3(dot(lit,vec3(.30,.59,.11))*.55+.29),.78);
      gl_FragColor=vec4(lit,1.0);
    }`;
  const pickSize=21, center=10, samples=new Uint8Array(pickSize*pickSize*4);
  let program,uniforms,pickTarget,ready=false,last=null;
  function shader(type,source){
    const object=gl.createShader(type);
    gl.shaderSource(object,source);gl.compileShader(object);
    if(!gl.getShaderParameter(object,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(object));
    return object;
  }
  function texture(){
    const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    return t;
  }
  function initialize(){
    program=gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,vertexSource],[gl.FRAGMENT_SHADER,fragmentSource]]){
      const s=shader(type,src);gl.attachShader(program,s);gl.deleteShader(s);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const names=['across','down','toward','shift','hingeRotation','hingePivot','origin','size','scale','opening','isolated','picking','trace','traceBus'];
    uniforms=Object.fromEntries(names.map(n=>[n,gl.getUniformLocation(program,n)]));
    // Performance and precision are independent of the original millimetre coordinates.
    const stride=19, data=new Float32Array(model.vertices.length*stride);
    model.vertices.forEach((v,i)=>{
      const mat=model.materials[v.mat];
      data.set([...model.world(v.pos,true),...model.normal(v.normal,true),v.u,v.v,
        mat[0]/255,mat[1]/255,mat[2]/255,mat[3]/255,mat[4],v.part+1,
        Number(v.mat===model.textureMaterial)+(v.bus?2:0),Number(v.slides||v.rotates||v.part===model.movingPart),...(v.spread??[0,0,0])],i*stride);
    });
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    for(const [name,n,offset] of [['position',3,0],['normal',3,3],['uv',2,6],['material',4,8],['features',4,12],['spread',3,16]]){
      const a=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,stride*4,offset*4);
    }
    if(model.vertices.length>65535)throw new Error('Model exceeds 16-bit index range');
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(model.triangles),gl.STATIC_DRAW);
    pickTarget=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,pickTarget);
    const color=texture();
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,pickSize,pickSize,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,color,0);
    const depth=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,pickSize,pickSize);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error('Picking buffer unavailable');
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    texture();
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,model.texture());
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.DITHER);
    gl.clearColor(0,0,0,0);ready=true;surface.hidden=false;
  }
  function restore(){
    try{initialize();}
    catch(error){console.warn("Probe studio:",error.message);ready=false;surface.hidden=true;}
    canvas.dispatchEvent(new Event('model-redraw'));
  }
  surface.addEventListener('webglcontextlost',event=>{
    event.preventDefault();ready=false;surface.hidden=true;canvas.dispatchEvent(new Event('model-redraw'));
  });
  surface.addEventListener('webglcontextrestored',restore);
  restore();
  if(!ready)return null;
  canvas.before(surface);
  function render(picking,x,y,w,h){
    gl.uniform1f(uniforms.picking,Number(picking));
    gl.uniform2f(uniforms.origin,x,y);gl.uniform2f(uniforms.size,w,h);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES,model.triangles.length,gl.UNSIGNED_SHORT,0);
  }
  const zero=model.world([0,0,0],true);
  function draw({angle,pitch,phase,valveOpening=1,tracePart,isolatedPart=-1,scale,x,y,w,h,dpr}){
    if(!ready)return false;
    last={x,y};
    const width=Math.round(w*dpr),height=Math.round(h*dpr);
    if(surface.width!==width||surface.height!==height){surface.width=width;surface.height=height;}
    const ca=Math.cos(angle),sa=Math.sin(angle),cp=Math.cos(pitch),sp=Math.sin(pitch);
    gl.uniform3f(uniforms.across,ca,0,-sa);
    gl.uniform3f(uniforms.down,sa*sp,-cp,ca*sp);
    gl.uniform3f(uniforms.toward,sa*cp,sp,ca*cp);
    gl.uniform1f(uniforms.opening,model.spread?phase:0);
    gl.uniform1f(uniforms.isolated,isolatedPart+1);
    const rotation=(model.hinge?.angle??0)*(model.valveHinge?1-valveOpening:phase);
    gl.uniform2f(uniforms.hingeRotation,Math.cos(rotation),Math.sin(rotation));
    if(model.hinge)gl.uniform3fv(uniforms.hingePivot,model.hinge.pivot);
    if(model.offset){
      const off=model.world(model.offset(model.slideGate?valveOpening:phase),true);
      gl.uniform3f(uniforms.shift,off[0]-zero[0],off[1]-zero[1],off[2]-zero[2]);
    }
    gl.uniform1f(uniforms.traceBus,model.sharedBusChannels?.includes(tracePart)?1:0);
    gl.uniform1f(uniforms.trace,tracePart?model.parts.findIndex(p=>p.id===tracePart)+1:0);
    gl.uniform1f(uniforms.scale,scale);
    gl.viewport(0,0,width,height);render(false,x,y,w,h);
    return true;
  }
  function pick(x,y,pad){
    if(!ready||!last)return null;
    gl.bindFramebuffer(gl.FRAMEBUFFER,pickTarget);gl.viewport(0,0,pickSize,pickSize);
    render(true,last.x-x+center+.5,last.y-y+center+.5,pickSize,pickSize);
    gl.readPixels(0,0,pickSize,pickSize,gl.RGBA,gl.UNSIGNED_BYTE,samples);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    // Allow for subpixel coverage at thin wire edges in the un-antialiased ID pass.
    pad=Math.min(center,pad+2);
    let id=0,nearest=Infinity;
    for(let dy=-pad;dy<=pad;dy++)for(let dx=-pad;dx<=pad;dx++){
      const dist=dx*dx+dy*dy;
      if(dist>pad*pad||dist>=nearest)continue;
      const part=samples[4*((center+dy)*pickSize+center+dx)];
      if(part){id=part;nearest=dist;}
    }
    return id?model.parts[id-1]:null;
  }
  return {draw,pick};
};
