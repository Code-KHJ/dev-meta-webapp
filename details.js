import * as T from 'three';

// Original procedural scenery. No reference-site assets are reused.
export function furnish(room,{box,cylinder,sphere,mesh,world}) {
  const wood='#806044', brass='#b59459',cream='#ede1c5';
  function book(x,y,z,c='#607963',angle=0){const b=box(x,y,z,.34,.07,.46,c);b.rotation.y=angle;box(x,y+.045,z,.29,.025,.4,'#e9ddbf');}
  function vase(x,y,z){cylinder(x,y+.16,z,.15,.32,'#e6d9bb');for(let i=0;i<5;i++){const a=i*2.4,dx=Math.cos(a)*.14,dz=Math.sin(a)*.14;cylinder(x+dx,y+.48,z+dz,.012,.5,'#71865a');sphere(x+dx,y+.72,z+dz,.09,i%2?'#e3bc89':'#f3e7ce');}}
  function lamp(x,z){cylinder(x,.05,z,.35,.1,brass);cylinder(x,1.35,z,.035,2.6,brass);mesh(new T.CylinderGeometry(.3,.55,.55,24),cream,x,2.6,z);const bulb=sphere(x,2.35,z,.13,'#fff0c0');bulb.material.emissive.set('#f5d394');bulb.material.emissiveIntensity=.7;}
  function plaque(label,x,y,z,w=2,h=.6){const cv=document.createElement('canvas');cv.width=768;cv.height=256;const ctx=cv.getContext('2d');ctx.fillStyle='#e8ddc3';ctx.fillRect(0,0,768,256);ctx.strokeStyle='#b39361';ctx.lineWidth=8;ctx.strokeRect(15,15,738,226);ctx.fillStyle='#4f604d';ctx.font='500 52px sans-serif';ctx.textAlign='center';ctx.fillText(label,384,150);const tex=new T.CanvasTexture(cv);const p=mesh(new T.PlaneGeometry(w,h),'#ffffff',x,y,z);p.material.map=tex;return p;}
  const palettes={lobby:['#f0ece1','#b49870'],sanctuary:['#ded0b8','#6a4534'],music:['#303b50','#1d2535'],dining:['#b7ccba','#658c78'],school:['#c8e1e8','#467f99'],nursery:['#eed5df','#b685a3']};
  const [wall,trim]=palettes[room];
  box(0,-.28,13,22,.55,4,wall);
  box(0,3.8,14.5,22,7.6,.2,wall);
  box(0,1.7,14.35,3.5,3.4,.15,trim);
  for(const side of [-1,1]){
    const x=side*10.85;
    box(x,3.8,4,.2,7.6,21,wall);
    box(x-side*.15,.6,4,.12,1.2,21,trim);
    if(['lobby','sanctuary','dining'].includes(room))for(const z of [-3,2,7,11]){
      box(x-side*.2,3.7,z,.08,3.3,2.8,'#a9c9d3');
      for(const dz of [-1.45,1.45])box(x-side*.3,3.7,z+dz,.12,3.6,.14,trim);
      box(x-side*.3,3.7,z,.12,.1,2.9,'#faf2dc');
    }
  }
  if(room==='sanctuary'){
    for(const z of [-4,1,6,11]){box(0,7,z,22,.3,.35,trim);for(const x of [-6,6]){cylinder(x,5.9,z,.035,2,brass);mesh(new T.CylinderGeometry(.5,.7,.55,16),cream,x,4.9,z);}}
    for(const x of [-8,8]){box(x,1.5,-4,2,3,1.1,'#382e29');plaque('찬양대',x,3.5,-3.4,1.7,.5);}
    for(let z=-6;z<14;z+=.8)box(0,.015,z,21.5,.012,.014,'#957358');
  }else if(room==='lobby'){
    for(let x=-10;x<11;x+=2)for(let z=-6;z<14;z+=2)box(x,.015,z,1.96,.02,1.96,(x+z)%4?'#d0d7d2':'#e5e8e0');
    for(const x of [-8,8]){box(x,3,0,.6,6,.6,'#e6e1d3');box(x,6.1,0,1.1,.2,1.1,brass);}
    cylinder(0,6,0,2,.12,brass);plaque('안내 · 예배당 ←    식당 →',0,4.8,-5.8,5,.7);
  }else if(room==='music'){
    for(let x=-9;x<10;x+=1.2)for(let y=1;y<6;y+=1.1)box(x,y,-6.1,.85,.85,.25,(Math.round(x*5+y)%2)?'#48566b':'#202c40');
    for(const x of [-10.5,10.5])for(let z=-4;z<12;z+=2)box(x,3,z,.15,4,1,'#243045');
    for(const x of [-5,5]){const strip=box(x,5,-1,.1,.1,9,'#b9a1ff');strip.material.emissive.set('#9977ff');strip.material.emissiveIntensity=1;}
    box(0,.03,0,10,.04,9,'#3f465b');
  }else if(room==='dining'){
    for(let x=-10;x<11;x+=1)for(let z=-6;z<14;z+=1)box(x,.015,z,.97,.02,.97,(x+z)%2?'#e4ddc8':'#b8c7ba');
    for(const x of [-3,3]){cylinder(x,4,-2,.025,2,trim);mesh(new T.CylinderGeometry(.3,.75,.6,20),'#dca25c',x,3,-2);}
    plaque('배식 →     식기 반납',0,4.5,-6.05,5,.7);
  }else if(room==='school'){
    for(const x of [-7,7]){box(x,1.2,-3,2.8,2.4,.8,'#e3bc65');for(let y=.5;y<2.5;y+=.65)box(x,y,-2.55,2.7,.08,.9,'#fcf0cd');}
    box(0,.025,1,9,.04,6,'#e7c874');
    for(let i=0;i<5;i++)plaque(['믿음','소망','사랑','기쁨','평안'][i],-6+i*3,4.7,-6.05,2,.8);
  }else{
    for(const x of [-7,7]){box(x,1,-3,2.7,2,2.5,x<0?'#b8c3e3':'#efbf9d');const roof=mesh(new T.ConeGeometry(2,1.5,4),'#ba91b1',x,2.75,-3);roof.rotation.y=Math.PI/4;box(x,.7,-1.7,.9,1.4,.05,'#f9ebdc');}
    cylinder(0,.025,2,4.5,.05,'#c0b5d9');
    for(let i=0;i<8;i++)sphere(-7+i*2,4.5+Math.sin(i)*.4,-5.7,.4,['#f4c477','#b0cbd6','#dfa7bc'][i%3]);
  }
  // Garden beyond the glass: meadow, footpath, trees, layered hills.
  box(0,-.4,-12,70,.25,70,'#8c9d72');box(12,-.24,0,2,.04,45,'#c1b18e');
  for(let i=0;i<22;i++){const angle=i*2.399,r=18+(i%4)*3,x=Math.cos(angle)*r,z=Math.sin(angle)*r;cylinder(x,1.3,z,.2,2.8,'#897456');for(let j=0;j<3;j++)sphere(x+(j-1)*.8,3+j*.4,z,1.6,['#7d9568','#9bac7c','#6d885f'][i%3]);}
  for(let i=0;i<7;i++){const hill=sphere(-35+i*12,0,-35,9,'#a8b49b');hill.scale.set(1.5,.6,1);}
  if(room==='sanctuary'){
    // Elevated chancel backdrop and illuminated cross.
    box(0,3.2,-6.02,4.2,5.9,.14,'#b8956a');for(let x=-2;x<=2;x+=.15)box(x,3.2,-5.92,.045,5.6,.08,'#98764d');
    const cross=box(0,3.8,-5.76,.18,2.2,.15,'#f5db9e');cross.material.emissive.set('#d9a656');cross.material.emissiveIntensity=.35;box(0,4.1,-5.76,1.2,.16,.15,'#f5db9e');
    for(const x of [-5.7,5.7]){box(x,2.5,-6.01,1.45,2.8,.1,'#637d78');plaque('평안이 함께',x,2.55,-5.91,1.2,.45);lamp(x,-4.5);vase(x,0,-3.8);}
    for(let i=0;i<8;i++){const x=i%2?-2.6:2.6,z=Math.floor(i/2)*1.7-1.7;box(x,.77,z,1.56,.1,.65,'#6e3846');book(x+.45,.86,z,'#536756');box(x,1,z+.48,1.4,.08,.18,wood);}
    book(0,1.84,-4,'#524d39',-.15);vase(-2.5,.44,-4.5);vase(2.5,.44,-4.5);
    cylinder(1.05,1.2,-4,.025,1.55,'#424b44');box(1.05,2,-4,.24,.07,.08,'#333d36');
    for(const x of [-1.04,1.04])box(x,.055,1.3,.035,.012,9,'#c5b17c');
  }else if(room==='lobby'){
    plaque('온유 · 당신의 자리를 준비했어요',0,3.9,-6.08,4,.75);
    for(const x of [-1.4,-.9])book(x,1.7,-2,'#727b5f',x);vase(1.65,1.62,-2);
    box(-5.6,1.3,-5.65,2.2,2.6,.45,wood);for(const y of [.5,1.3,2.1]){box(-5.6,y,-5.35,2.1,.1,.6,'#b49771');for(let i=0;i<8;i++)box(-6.45+i*.23,y+.27,-5.35,.15,.45,.25,['#7b8b6c','#bb9679','#dbc596'][i%3]);}
    box(5.3,2.3,-5.8,2.6,1.9,.15,'#987950');box(5.3,2.3,-5.7,2.4,1.7,.05,'#c4b48e');for(let i=0;i<4;i++)plaque(['WELCOME','SUNDAY 11:00','PRAISE','함께 나눠요'][i],4.75+(i%2)*1.1,2.7-Math.floor(i/2)*.8,-5.64,.9,.55);
    lamp(-5.8,1);lamp(5.8,1);book(-3.8,.92,1,'#b68c69');
  }else if(room==='music'){
    plaque('PRAISE STUDIO',0,4.6,-6.05,3,.7);
    for(const x of [-3.8,3.8])for(let y=1;y<4;y+=.5)box(x,y,-6,.85,.35,.18,'#6d796b');
    for(const x of [-3.2,3.2]){cylinder(x,.85,-.4,.025,1.7,'#474c43');const stand=box(x,1.65,-.4,.8,.5,.06,'#464e44');stand.rotation.x=-.3;book(x,1.9,-.4);for(let j=0;j<3;j++){const foot=box(x,.08,-.4,.8,.06,.06,'#474c43');foot.rotation.y=j*Math.PI/3;}}
    sphere(5,.7,1,.45,'#ae7e4a').scale.set(.8,1,.25);sphere(5,1.1,1,.32,'#ae7e4a').scale.set(.8,1,.25);box(5,1.65,1,.12,1.2,.1,wood);cylinder(5,.88,1.12,.12,.02,'#373c32').rotation.x=Math.PI/2;
    for(let i=0;i<5;i++)box(4.96+i*.02,1.35,1.15,.005,1.45,.005,'#d8cfb2');
    box(-5,.5,1,.08,1,.08,'#444b43');lamp(6,3);
  }else if(room==='dining'){
    box(0,.8,-5.3,9,1.6,1,'#bb9b74');box(0,1.65,-5.3,9.2,.12,1.2,cream);plaque('온유 식탁 · 함께라서 더 따뜻한',0,3.2,-6.05,4,.75);
    for(let i=0;i<5;i++){cylinder(-3+i*1.5,1.8,-5.3,.28,.2,'#dad7c8');cylinder(-3+i*1.5,1.93,-5.3,.3,.07,'#8e9a8b');}
    for(const x of [-3,3]){vase(x,1.1,-2);for(const dx of [-1,1]){cylinder(x+dx,1.2,-1.7,.11,.25,'#e9dec8');box(x+dx+.3,1.11,-1.7,.025,.02,.3,'#babdb0');book(x+dx,1.12,-2.3,'#85917b');}}
    lamp(6,3);
  }else if(room==='school'){
    for(let i=0;i<7;i++){const flag=mesh(new T.ConeGeometry(.17,.32,3),['#b79262','#9eaf89','#c28d77'][i%3],-3+i,3.8,-5.9);flag.rotation.z=Math.PI;}
    for(const x of [-1.5,0,1.5]){book(x,1.13,-2,['#9ba582','#bb9478','#a6b7b4'][Math.round(x+1.5)%3]);cylinder(x+.3,1.25,-2,.08,.25,'#d4bc83');}
    plaque('오늘의 이야기 : 서로 사랑해요',0,2.6,-5.82,3.8,.6);lamp(6,3);
  }else{
    for(let i=0;i<4;i++){const x=-4+i*2;box(x,.35,-4,.9,.7,.8,['#c9ac8a','#a5bba4','#d5c49a','#b1c3c0'][i]);plaque(['L','O','V','E'][i],x,.4,-3.58,.45,.4);}
    for(const x of [-4,4]){cylinder(x,.18,1,.85,.36,'#ccbaa0');sphere(x,.7,1,.5,'#cbb38e');sphere(x,1.2,1,.35,'#cbb38e');for(const dx of [-.25,.25])sphere(x+dx,1.48,1,.14,'#cbb38e');for(const dx of [-.12,.12])sphere(x+dx,1.26,1.3,.035,'#5b5344');}
    plaque('작은 마음을 소중하게',0,3.6,-6.05,3,.75);
  }
}
