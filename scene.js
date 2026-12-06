import * as T from 'three';
import { seats } from './shared/world.js';
import { furnish } from './details.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function createScene(container, onClick) {
  // Pause the world behind dialogs/background tabs; keep games and UI responsive.
  let lastWorldFrame=0;
  const requestAnimationFrame=callback=>window.requestAnimationFrame(time=>{
    if(document.hidden||document.querySelector('dialog[open]')||time-lastWorldFrame<1000/30){window.setTimeout(()=>requestAnimationFrame(callback),30);return;}
    lastWorldFrame=time;callback(time);
  });
  const scene = new T.Scene(); scene.background = new T.Color('#cedbd5');scene.fog=new T.Fog('#cedbd5',32,70);
  const renderer = new T.WebGLRenderer({antialias:true, alpha:false});
  const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info');
  const software=debug&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL));
  renderer.setPixelRatio(Math.min(devicePixelRatio, software?.7:1.25));renderer.shadowMap.enabled=!software;
  container.dataset.quality=software?'compatibility':'standard';
  renderer.shadowMap.type=T.PCFSoftShadowMap; renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping; renderer.toneMappingExposure=1.25;
  container.append(renderer.domElement);
  const camera=new T.PerspectiveCamera(58,1,.1,100);let yaw=0,pitch=.27,distance=5.2;const focus=new T.Vector3(0,1.3,4);camera.position.set(0,3.1,9);camera.lookAt(focus);
  scene.add(new T.HemisphereLight('#fff8e9','#7f8e7a',2.5));
  const sun=new T.DirectionalLight('#fff0d8',3.4);sun.position.set(2,14,8);sun.castShadow=true;
  sun.shadow.mapSize.set(512,512);Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12});sun.shadow.normalBias=.03;scene.add(sun);
  let world=new T.Group();scene.add(world);const avatars=new Map();let current='lobby',localId;
  const mat=color=>new T.MeshStandardMaterial({color,roughness:.78});
  function mesh(geometry,color,x,y,z,parent=world){const o=new T.Mesh(geometry,mat(color));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o;}
  function box(x,y,z,w,h,d,c,parent){return mesh(new T.BoxGeometry(w,h,d),c,x,y,z,parent);}
  function cylinder(x,y,z,r,h,c,parent){return mesh(new T.CylinderGeometry(r,r,h,28),c,x,y,z,parent);}
  function sphere(x,y,z,r,c,parent){return mesh(new T.SphereGeometry(r,16,12),c,x,y,z,parent);}
  function text(label,x,y,z,size=1,color='#57715e',parent=world){const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const ctx=canvas.getContext('2d');ctx.font='500 48px sans-serif';ctx.textAlign='center';ctx.fillStyle=color;ctx.fillText(label,256,80);const texture=new T.CanvasTexture(canvas);const sprite=new T.Sprite(new T.SpriteMaterial({map:texture,depthTest:false}));sprite.position.set(x,y,z);sprite.scale.set(size*4,size,1);parent.add(sprite);return sprite;}
  function dispose(group){group.traverse(o=>{o.geometry?.dispose();if(o.material){o.material.map?.dispose();o.material.dispose();}});}
  function plant(x,z){cylinder(x,.3,z,.36,.6,'#c3a187');cylinder(x,.85,z,.065,1.1,'#85785d');for(let i=0;i<5;i++){const a=i*2.4;sphere(x+Math.cos(a)*.3,1.2+(i%2)*.3,z+Math.sin(a)*.3,.4,['#718b64','#859c71','#58775e'][i%3]);}}
  function chair(x,z,color='#a28b69',seat){box(x,.65,z,1.7,.18,.8,color).userData.seat=seat;box(x,1.05,z-.38,1.7,.7,.12,color).userData.seat=seat;for(const dx of [-.65,.65])for(const dz of [-.25,.25])box(x+dx,.3,z+dz,.09,.6,.09,'#6c644f');}
  function table(x,z,width=3){box(x,1,z,width,.16,1.2,'#c2a37f');for(const dx of [-width/2+.2,width/2-.2])for(const dz of [-.4,.4])box(x+dx,.5,z+dz,.12,1,.12,'#a08666');}
  function sofa(x,z){box(x,.4,z,2.5,.6,1.15,'#809783');box(x,.95,z-.5,2.5,.75,.2,'#809783');for(const dx of [-1.15,1.15])box(x+dx,.8,z,.2,.5,1.15,'#718974');for(const dx of [-.55,.55])box(x+dx,.78,z,.95,.17,.85,'#a2b29a');}
  function build(room){current=room;dispose(world);scene.remove(world);world=new T.Group();scene.add(world);yaw=0;pitch=.27;focus.set(0,1.3,5);
    box(0,-.28,0,16,.55,13,'#c6b59b');box(0,-.6,0,16.3,.12,13.3,'#bbb2a0');
    for(let x=-7.7;x<8;x+=.52)box(x,.008,0,.018,.015,12.8,'#b8a78d');
    box(0,2.8,-6.35,16,5.6,.22,'#eae2cf');
    box(0,.12,-6.15,15.8,.22,.12,'#b7a88e');box(-7.72,.12,0,.12,.22,12.6,'#b7a88e');
    for(const x of [-5.8,-3,3,5.8]){box(x,2,-6.2,1.5,2.4,.1,'#a9c1b4');box(x,2,-6.05,.06,2.4,.1,'#faf1dc');box(x,2,-6.05,1.5,.06,.1,'#faf1dc');box(x,.8,-6,1.7,.12,.35,'#f4e5c8');}
    plant(-6.6,4.7);plant(6.3,-4.6);plant(-6.4,-4.5);
    if(room==='sanctuary'){
      box(0,.22,-4.3,7,.44,3,'#a98b65');box(0,.08,-2.65,7.5,.16,.5,'#b99c77');box(0,.026,1.4,2,.04,8.8,'#b4b6a1');
      box(0,2.7,-6,.14,1.7,.17,'#ae8457');box(0,2.95,-6,.95,.14,.17,'#ae8457');box(0,.95,-4,1.35,1.45,.7,'#997a55');box(0,1.72,-4,1.6,.15,.9,'#bc9c71');
      for(const [key,p] of Object.entries(seats.sanctuary))chair(p.x,p.z,'#aa8c65',key);
      for(const x of [-5,5]){cylinder(x,.6,-4,.3,1.2,'#ad8e62');sphere(x,1.4,-4,.45,'#e6dec6');}
      text('BE STILL · 마음을 모으는 시간',0,4,-5,.65);
    }else if(room==='lobby'){
      box(0,.03,-1,8,.04,5.5,'#c2c8b2');box(0,.75,-2,5,1.5,1.4,'#b59773');box(0,1.55,-2,5.25,.16,1.65,'#eee2c9');
      for(let x=-2.3;x<2.4;x+=.2)box(x,.75,-1.27,.045,1.4,.05,'#9e805e');text('O N Y U',0,2.8,-5.9,.85);text('WELCOME HOME',0,1,-1.1,.32);sofa(-4,1);sofa(4,1);cylinder(0,.45,1,.7,.8,'#d8c6a4');plant(0,1);
    }else if(room==='music'){
      box(0,.025,-1.7,7,.05,5.5,'#748b80');
      for(const x of [-5,5]){box(x,1,-4,1.4,2,1,'#414e49');for(const y of [.6,1.4]){const c=cylinder(x,y,-3.48,.4,.08,'#232f2d');c.rotation.x=Math.PI/2;}}
      for(let x=-5;x<6;x+=1)box(x,2.5,-6.05,.5,1.4,.13,'#9eaa97');
      const kick=cylinder(0,.65,-2,.7,.7,'#bd805e');kick.rotation.x=Math.PI/2;kick.userData.seat='drums';
      for(const x of [-.8,.8]){cylinder(x,1.15,-2,.4,.5,'#bd805e').userData.seat='drums';cylinder(x,1.42,-2,.41,.04,'#e8ded0').userData.seat='drums';}
      for(const x of [-1.7,1.7]){cylinder(x,.8,-1.6,.035,1.6,'#c6c7be');cylinder(x,1.6,-1.6,.55,.04,'#cfb779').userData.seat='drums';}
      cylinder(0,.45,.2,.4,.8,'#424f49').userData.seat='drums';text('MAKE A JOYFUL NOISE',0,3.9,-5,.6);
      box(-5,1,1,1.8,.12,.7,'#45554e');for(let i=0;i<12;i++)box(-5.8+i*.14,1.09,1,.12,.04,.55,i%3?'#e9e7db':'#373f39');
    }else if(room==='dining'){
      for(const x of [-3,3]){table(x,-2,3.6);for(const dz of [-3.3,-.6])for(const dx of [-.8,.8]){chair(x+dx,dz,'#92a18a');cylinder(x+dx,1.12,-2,.22,.04,'#f2ead6');}}
      box(-6,1,-2,1,2,4,'#b19471');text('함께 먹고, 함께 웃어요',0,3.8,-5,.65);
    }else if(room==='school'){
      box(0,2.2,-6,4.5,1.8,.2,'#4d7763');text('LOVE · JOY · PEACE',0,2.3,-5.8,.6,'#f5ebce');table(0,-2,4.8);for(const x of [-2,0,2])chair(x,-.7,'#d1a66e');for(const x of [-5,5]){box(x,.8,-3,1.5,1.6,1,'#bc9d76');for(let i=0;i<6;i++)box(x-.55+i*.22,1.2,-2.45,.15,.55,.3,['#b57f68','#8caa91','#d4bd7f'][i%3]);}
    }else{
      for(let x=-4;x<=4;x+=2)for(let z=-3;z<=1;z+=2)box(x,.02,z,1.95,.04,1.95,['#c3cdb7','#e4cfaa','#d5b6a6'][(x+z+15)%3]);
      for(let i=0;i<7;i++)box(-4+i*1.3,.3,-4,.55,.6,.55,['#b6c8b4','#d8b697','#b0c0c4'][i%3]);
      sphere(3,.45,2,.45,'#d4a78d');text('작은 마음, 큰 사랑',0,3.8,-5,.65);
    }
    furnish(room,{box,cylinder,sphere,mesh,world});
    for(const object of [...world.children])if(object.isSprite){world.remove(object);object.material.map?.dispose();object.material.dispose();}
    // Batch static scenery by material, retaining separate interactive seats and labels.
    const batches=new Map();world.updateMatrixWorld(true);
    for(const object of [...world.children]){
      if(!object.isMesh||object.userData.seat||object.material.map||object.material.transparent)continue;
      const key=object.material.color.getHexString()+':'+object.material.emissive.getHexString()+':'+object.material.emissiveIntensity;
      if(!batches.has(key))batches.set(key,{material:object.material.clone(),geometries:[]});
      batches.get(key).geometries.push(object.geometry.clone().applyMatrix4(object.matrixWorld));
      world.remove(object);object.geometry.dispose();object.material.dispose();
    }
    for(const {material,geometries} of batches.values()){const combined=mergeGeometries(geometries);const object=new T.Mesh(combined,material);object.castShadow=object.receiveShadow=true;world.add(object);geometries.forEach(g=>g.dispose());}
  }
  function sync(players,id){localId=id;const present=new Set(players.map(p=>p.id));for(const [id,a] of avatars)if(!present.has(id)){dispose(a.group);scene.remove(a.group);avatars.delete(id);}
    for(const p of players){let a=avatars.get(p.id);if(!a){const g=new T.Group();mesh(new T.CapsuleGeometry(.29,.38,6,16),p.color||'#c77f60',0,.92,0,g);sphere(0,1.64,0,.43,'#e8c6a3',g);const hair=sphere(0,1.84,-.07,.39,'#64503e',g);hair.scale.set(1,.65,1);for(const x of [-.42,.42])sphere(x,1.62,0,.09,'#e8c6a3',g);for(const x of [-.14,.14]){sphere(x,1.66,.397,.03,'#493f34',g);sphere(x*1.6,1.55,.35,.045,'#dca98d',g);}sphere(0,1.57,.43,.045,'#d8ae87',g);const smile=mesh(new T.TorusGeometry(.07,.009,6,16,Math.PI),'#986e51',0,1.51,.415,g);smile.rotation.z=Math.PI;const legs=[-.17,.17].map(x=>mesh(new T.CapsuleGeometry(.105,.22,5,12),'#a59d88',x,.3,0,g));for(const x of [-.17,.17]){const shoe=sphere(x,.12,.07,.14,'#eee1c5',g);shoe.scale.set(1,.7,1.5);}const arms=[-.38,.38].map(x=>mesh(new T.CapsuleGeometry(.1,.3,5,12),p.color||'#c77f60',x,.9,0,g));for(const x of [-.38,.38])sphere(x,.62,0,.105,'#e8c6a3',g);box(0,1.15,.29,.09,.12,.025,'#efe0b9',g);text(p.name,0,2.35,0,.22,'#485443',g);scene.add(g);a={group:g,legs,arms,target:new T.Vector3(),moving:false};avatars.set(p.id,a);g.position.set(p.x,0,p.z);g.rotation.y=Math.PI;}
      const seat=seats[current]?.[p.seat];a.target.set(seat?.x??p.x,p.seat?-.15:0,seat?.z??p.z);a.seated=!!p.seat;
    }
  }
  let last=performance.now();function render(t){const dt=Math.min((t-last)/1000,.1);last=t;for(const a of avatars.values()){const delta=a.target.clone().sub(a.group.position),moving=delta.length()>.025;a.group.position.lerp(a.target,1-Math.exp(-12*dt));if(moving&&!a.seated)a.group.rotation.y=Math.atan2(delta.x,delta.z);a.legs.forEach((leg,i)=>leg.rotation.x=a.seated?-Math.PI/2:moving?Math.sin(t*.012+i*Math.PI)*.4:0);a.arms.forEach((arm,i)=>arm.rotation.x=moving?Math.sin(t*.012+i*Math.PI+Math.PI)*.3:0);}const me=avatars.get(localId);if(me)focus.lerp(me.group.position.clone().add(new T.Vector3(0,1.35,0)),1-Math.exp(-7*dt));const desired=focus.clone().add(new T.Vector3(Math.sin(yaw)*Math.cos(pitch)*distance,Math.sin(pitch)*distance,Math.cos(yaw)*Math.cos(pitch)*distance));desired.x=T.MathUtils.clamp(desired.x,-7.5,7.5);desired.z=Math.max(-5.8,desired.z);camera.position.lerp(desired,1-Math.exp(-9*dt));camera.lookAt(focus);renderer.render(scene,camera);requestAnimationFrame(render);}requestAnimationFrame(render);
  new ResizeObserver(()=>{const w=container.clientWidth,h=container.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();}).observe(container);
  const canvas=renderer.domElement;canvas.style.touchAction='none';let pointer=null,dragged=false;
  canvas.addEventListener('pointerdown',e=>{pointer={x:e.clientX,y:e.clientY};dragged=false;canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{if(!pointer)return;const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;if(Math.abs(dx)+Math.abs(dy)>3||dragged){dragged=true;yaw-=dx*.006;pitch=T.MathUtils.clamp(pitch+dy*.004,.08,.85);pointer={x:e.clientX,y:e.clientY};}});
  canvas.addEventListener('pointerup',()=>pointer=null);canvas.addEventListener('pointercancel',()=>{pointer=null;dragged=true;});
  canvas.addEventListener('wheel',e=>{e.preventDefault();distance=T.MathUtils.clamp(distance+e.deltaY*.006,2.8,9);},{passive:false});
  canvas.addEventListener('click',e=>{if(dragged)return;const r=canvas.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);const hit=ray.intersectObjects(world.children)[0];if(hit?.object.userData.seat)onClick({seat:hit.object.userData.seat});else{const point=new T.Vector3();if(ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),point))onClick({x:point.x,z:point.z});}});
  return {build,sync,direction(x,z){return {x:x*Math.cos(yaw)+z*Math.sin(yaw),z:-x*Math.sin(yaw)+z*Math.cos(yaw)};},zoom(delta){distance=T.MathUtils.clamp(distance*delta,2.8,9);}};
}
