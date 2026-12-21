(() => {
'use strict';
const T=window.THREE, root=document.getElementById('robot'), el=s=>root.querySelector(s);
const canvas=el('#cad'), box=el('#renderBox'), range=el('#spread'), list=el('#components');
const modes=Array.from(root.querySelectorAll('[data-mode]'));
let zh=false, mode='all', chosen=-1, only=false, expanded=false, fraction=0, currentTween=0;
const hidden=new Set(), tr=(en,cn)=>zh?cn:en;
const entries={
 all:[1,'44 parts, one assembly','44 个零件实例，一套总装',
 'Two centrifugal modules are designed to hold the chassis against the glass. A motor at the end of the roller turns the brush independently of the drive wheels. Separate the layers to see how the parts fit.',
 '底盘设计采用前后两个离心负压模块贴附玻璃。滚筒端部有独立驱动电机，滚刷的旋转与底盘行走分开控制。拖动拆解滑杆，查看内部装配关系。'],
 grip:[5,'Two centrifugal modules','前后双离心负压模块',
 'An impeller in each chamber draws air in at the centre and expels it outwards. When one seal crosses a joint, the other chamber is designed to limit the loss of grip. For stationary work we tested a separate suction cup.',
 '每个腔体的电机带动离心叶轮，从中心吸气、沿径向排气。两腔分开布置，目的是在一侧跨缝漏气时减少吸附损失。停下擦洗时另有独立驻位吸盘方案。'],
 drive:[8,'Two wheels steer the chassis','两轮差速转向',
 'The wheels are 230 mm apart. The ESP32-S3 reads motor encoders about every 10 ms and adjusts each wheel separately. Opposite wheel directions turn the robot in place. The JY61P measures heading.',
 '两个驱动轮的中心距为 230 mm。ESP32-S3 约每 10 ms 读取一次编码器，分别调节两侧轮速。两轮反向转动实现原地转向，JY61P 用于测量航向。'],
 clean:[3,'A motor drives the roller','滚筒由独立电机驱动',
 'The geared motor at one end spins the 180 mm roller against the glass. The spray line wets it and a trailing blade clears the water. With a 10% overlap target, adjacent passes would be 162 mm apart. Actual coverage still needs testing.',
 '端部的减速电机带动 180 mm 滚筒主动旋转擦洗。喷淋管润湿滚刷，后方刮板移除残水。按 10% 的目标重叠率计算，名义行距为 162 mm，实际覆盖率仍待测量。'],
 water:[1,'Water to the brush','给滚刷供水',
 'A removable tank slides into a tray under the frame. The pump supplies water to a spray line above the roller. The mechanical model shows the tank, tray, pump and bracket. Follow the tubing in the prototype photo.',
 '抽拉水箱装入水箱槽，水泵给滚刷上方的喷淋管供水。机械模型中可以单独查看水箱、水箱槽、水泵和固定支架，管路连接可对照实物照片。'],
 frame:[2,'A clear protective frame','透明防护框架',
 'The outer panels surround a locating plate and a central beam. Eight corner brackets hold the frame together. The transparent prototype lets us inspect the components and connections inside.',
 '上板、前后板和两块侧板围住定位板与中梁，八个角架连接框架。透明实物外壳便于检查内部元件与接线。'],
 vision:[9,'Finding the remaining stain','复查残留污渍',
 'We started with the K210 and later installed a K230. In this separate YOLOv8n computer study, dashed boxes are human annotations and solid boxes are predictions. On the robot we plan to compare images taken from the same position.',
 '早期测试采用 K210，后来安装了 K230。图中是独立的电脑端 YOLOv8n 对比实验，虚线为人工标注，实线为预测框。整机计划在同一位置复拍，以判断是否需要补擦。']
};
const labels=[
 'Lower corner 1|下角架 1','Lower corner 2|下角架 2','Top panel|上板','Lower corner 3|下角架 3','Lower corner 4|下角架 4','Removable tank|抽拉水箱','Rear panel|后板','Side panel 2|侧板 2','Upper corner 1|上角架 1','Front panel|前板','Side panel 1|侧板 1','Upper corner 2|上角架 2','Upper corner 3|上角架 3','Upper corner 4|上角架 4',
 'Front suction motor|前腔负压电机','Front impeller|前腔离心叶轮','Front motor plate|前腔电机固定板','Front film retainer|前腔薄膜固定件','Front membrane|前腔薄膜','Front suction mount|前负压固定件','Rear suction mount|后负压固定件','Rear suction motor|后腔负压电机','Rear impeller|后腔离心叶轮','Rear motor plate|后腔电机固定板','Rear film retainer|后腔薄膜固定件','Rear membrane|后腔薄膜',
 'Locating plate|定位板','Right wheel|右轮','Right MG513X motor|右轮 MG513X 电机','Right motor bracket|右轮电机支架','Right housing|右轮壳体','Left housing|左轮壳体','Left motor bracket|左轮电机支架','Left MG513X motor|左轮 MG513X 电机','Left wheel|左轮',
 'Roller cover|滚筒罩','Roller drive motor|滚筒驱动电机','Cleaning roller|清洁滚筒','Tank tray|水箱槽','Roller motor bracket|滚筒电机支架','Centre beam|中梁','Squeegee bracket|刮板支架','Water pump|水泵','Pump bracket|水泵支架'
];
const name=i=>labels[i].split('|')[zh?1:0];
const notes=[];
function explain(ids,en,cn){for(const id of ids)notes[id]=[en,cn]}
explain([0,1,3,4],'One of four lower corner brackets joining the side walls to the base of the frame.','四个下角架之一，连接外框侧壁与底部定位板。');
explain([8,11,12,13],'One of four brackets supporting the clear top panel at the corners of the housing.','四个上角架之一，连接外框侧壁和透明上板。');
explain([2],'The cutouts in this panel let you see the components beneath. Hide it to inspect the central beam and the motors.','上板采用镂空结构。隐藏它，可以直接观察下方的中梁和各个电机。');
explain([5],'The removable tank holds the water used to wet the roller. It slides into a tray below the central beam.','抽拉式水箱用于储存润湿滚刷的清洁用水，装在中梁下方的水箱槽中。');
explain([6,9],'This end panel connects the two side panels. The roller sits towards the front, and the squeegee bracket towards the rear.','端板连接两块侧板，前板靠近滚筒，后板靠近刮板支架。');
explain([7,10],'This panel runs between the front and rear of the chassis. The triangular openings reveal the wheel housings.','侧板连接机身前后两端，透过三角形开口可以看到轮组的外壳。');
explain([14,21],'Each suction module has its own motor. Its shaft drives a centrifugal impeller below the mounting plate.','前后负压模块各有一台电机，输出轴带动安装板下方的离心叶轮。');
explain([15,22],'The motor spins the impeller. Air enters at the centre and flows out radially, reducing pressure in the chamber next to the glass.','电机带动叶轮旋转。空气从中心进入，再沿径向向外排出，使贴近玻璃的腔体内气压降低。');
explain([16,23],'This plate locates the suction motor above the impeller and keeps its shaft aligned with the centre opening.','这块安装板固定负压电机，使电机轴与下方离心叶轮的中心孔对齐。');
explain([17,24],'The retainer secures the membrane around the air inlet under the impeller.','固定件位于叶轮下方，用于固定进气口周围的薄膜。');
explain([18,25],'The membrane faces the glass and helps seal the chamber. If a joint opens a leakage path, the pull-off force falls.','这层薄膜朝向玻璃，参与形成密封。跨缝时若边缘出现漏气通道，法向拉脱力就会降低。');
explain([19,20],'This mount connects the suction assembly to the locating plate. The two modules sit on opposite sides of the wheel axis.','固定件把负压组件连接到定位板。两套模块分布在驱动轮轴线的前后两侧。');
explain([26],'The locating plate sets the positions of the wheels and suction assemblies. Its openings give the mechanisms access to the glass.','定位板确定驱动轮和吸附模块的位置，开口让这些机构能够接触玻璃。');
explain([27,34],'Each wheel has its own drive. Opposite rotation turns the chassis in place, while matching speeds move it along a straight pass.','每个驱动轮独立驱动。两轮反转可实现原地转向，同向等速则用于直线行驶。');
explain([28,33],'This geared motor turns one drive wheel. Its encoder feeds speed and travel back to the ESP32-S3 controller.','这台减速电机驱动一侧车轮，编码器将轮速与行程反馈给 ESP32-S3 主控。');
explain([29,32],'The bracket holds the geared motor in position next to the drive wheel.','支架把减速电机固定在驱动轮旁，维持轮轴的安装位置。');
explain([30,31],'The wheel housing surrounds the motor and wheel assembly. Hide it to inspect the bracket and drive shaft.','壳体包围轮组。隐藏外壳后可以查看车轮、电机支架和输出轴。');
explain([35],'The cover sits over the powered brush. Hide it to reveal the cylindrical roller and the motor at its end.','滚筒罩覆盖在电动滚刷上方。隐藏后可看到滚筒本体和端部驱动电机。');
explain([36],'This is the dedicated roller motor. It turns the brush through its output shaft, so the brush can scrub even when the chassis stops.','这是滚筒专用的驱动电机。输出轴主动带动滚筒旋转，因此即使底盘停下，滚刷也能继续擦洗。');
explain([37],'The roller is 180 mm wide. Its own motor spins it against the glass while the spray line wets its surface.','滚筒宽 180 mm。喷淋管润湿表面后，独立电机带动它在玻璃上旋转擦洗。');
explain([38],'This tray guides the removable water tank into position under the chassis.','水箱槽为抽拉式水箱提供导向和支撑，使其安装在底盘下方。');
explain([39],'This bracket holds the roller motor at the end of the cleaning module. The output shaft lines up with the roller.','支架将驱动电机固定在清洁组件的一端，使输出轴与滚筒对齐。');
explain([40],'The beam spans the two wheel housings. The water pump and its bracket sit above it.','这根横梁跨过左右轮组壳体，上方安装有水泵及其支架。');
explain([41],'The trailing bracket supports the squeegee that clears residual water. The paper photograph shows the fitted blade.','支架位于机身后部，用于安装刮除残水的刮板。论文实物图中可以看到装好的胶条。');
explain([42],'The pump supplies the spray line above the powered roller. The prototype photo shows the connected tubing.','水泵给电动滚刷上方的喷淋管供水，可在整机实物图中对照管路。');
explain([43],'This small bracket secures the water pump to the centre beam.','水泵支架把供水泵固定在中梁上。');
const group=i=>[5,38,42,43].includes(i)?'water':i>=14&&i<=25?'grip':i>=27&&i<=34?'drive':[35,36,37,39,41].includes(i)?'clean':'frame';
let closeUp=false;
const focusIds={grip:[15],clean:[36,37],drive:[27,28,33,34]};
const matches=i=>mode==='all'||(group(i)===mode&&(!closeUp||focusIds[mode].includes(i)));
const V=(...a)=>new T.Vector3(...a);
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,8000);
let renderer=null,ctx=null;
const gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
if(gl){
 renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));
 renderer.toneMapping=T.ACESFilmicToneMapping;
 renderer.toneMappingExposure=.86;
 // An equirectangular studio environment, with long reflections along the clear edges.
 const env=document.createElement('canvas');env.width=1024;env.height=512;
 const c=env.getContext('2d');
 const sky=c.createLinearGradient(0,0,0,512);
 for(const [k,v] of [[0,'#c7d9ec'],[.36,'#3a4c68'],[.54,'#101724'],[.59,'#1f3555'],[.95,'#080d14']])sky.addColorStop(k,v);
 c.fillStyle=sky;c.fillRect(0,0,1024,512);
 for(const [x,y,w,h,col] of [[100,75,270,108,'#f5f9ff'],[485,60,160,130,'#ffffff'],[784,64,118,242,'#c5dfff'],[140,320,600,25,'#adc7e8'],[933,50,30,285,'#ffffff'],[12,76,45,213,'#ffe7c6']]){
   c.fillStyle=col;c.fillRect(x,y,w,h)
 }
 const map=new T.CanvasTexture(env);map.colorSpace=T.SRGBColorSpace;map.mapping=T.EquirectangularReflectionMapping;
 scene.environment=map;
 scene.add(new T.HemisphereLight(0xe7f3ff,0xb3c8ef,1.1));
 for(const [x,y,z,col,s] of [[-2,4,1,0xffedd4,2.1],[1,1,-2,0xcee8ff,2.8],[1,-4,2,0xc4deff,1.8],[-2,.5,-2,0xf8fbff,.7]]){
  const l=new T.DirectionalLight(col,s);l.position.set(x,y,z);scene.add(l);
 }
}else ctx=canvas.getContext('2d');
const textures={
 shell:[0xb5d8ff,.38,.18,.22],panel:[0xadcae2,.47,.29,.46],silver:[0xbdc9d6,.83,.24],alloy:[0xe4edfa,.75,.29],
 body:[0x1556bf,.27,.36],blue:[0x155fcc,.32,.31],dark:[0x202d41,.6,.48],tyre:[0x151922,.13,.68],
 film:[0x334153,.12,.62],roller:[0xdde4eb,.09,.91],impeller:[0xf4f7ff,.23,.29],sand:[0xc69357,.37,.42],tank:[0x639fd2,.34,.27,.73]
};
const finishes=['alloy','alloy','shell','alloy','alloy','tank','shell','shell','alloy','shell','shell','alloy','alloy','alloy',
 'silver','impeller','sand','dark','film','sand','sand','silver','impeller','sand','dark','film','panel',
 'tyre','silver','blue','body','body','blue','silver','tyre','blue','silver','roller','panel','body','roller','alloy','alloy','blue'];
// Translation vectors only. Relative transforms at zero are the original assembly positions.
const shifts=[
 [-96,-9,80],[96,-9,-80],[0,235,0],[-96,-9,-80],[96,-9,80],[32,-8,228],[210,22,0],[0,25,235],[-96,145,80],[-214,24,0],[0,25,-235],[-96,145,-80],[96,145,-80],[96,145,80],
 [-65,-38,0],[-65,-167,0],[-65,-126,0],[-65,-207,0],[-65,-268,0],[-65,-81,0],[66,-81,0],
 [66,-38,0],[66,-167,0],[66,-126,0],[66,-207,0],[66,-268,0],[0,-10,0],
 [0,55,-218],[0,60,-120],[0,53,-177],[0,149,-123],[0,149,123],[0,53,177],[0,60,120],[0,55,218],
 [-113,145,0],[-113,40,131],[-113,40,-35],[12,-44,-103],[-113,40,48],[0,90,0],[119,45,0],[0,182,-21],[11,146,43]
];
const items=window.vertaMeshes.map(([count,encoded],i)=>{
 const bytes=Uint8Array.from(atob(encoded),v=>v.charCodeAt(0)).buffer;
 const pos=Float32Array.from(new Int16Array(bytes,0,3*count),x=>x/100);
 const normals=new Int8Array(bytes,6*count,3*count);
 const ix=new Uint16Array(bytes,count*9+count%2);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(pos,3));
 geo.setAttribute('normal',new T.BufferAttribute(normals,3,true));
 geo.setIndex(new T.BufferAttribute(ix,1));geo.computeBoundingBox();geo.computeBoundingSphere();
 const [color,metalness,roughness,alpha=1]=textures[finishes[i]];
 const mat=new T.MeshStandardMaterial({color,metalness,roughness,opacity:alpha,transparent:alpha<1,depthWrite:alpha===1,side:T.DoubleSide,envMapIntensity:1.05});
 const obj=new T.Mesh(geo,mat);
 obj.userData.id=i;
 const edge=new T.LineSegments(new T.EdgesGeometry(geo,35),new T.LineBasicMaterial({color:alpha<1?0xd0e8ff:0x081327,transparent:true,opacity:alpha<1?.65:.26,depthWrite:false}));
 obj.add(edge);scene.add(obj);
 return {obj,geo,mat,alpha,color,edge,offset:V(...shifts[i]),bbox:geo.boundingBox,group:group(i)};
});
const ray=new T.Raycaster(),limits=new T.Box3(),workBox=new T.Box3(),mid=V();
const demo=window.vertaMotion({T,items,el,tr,queue,camera,box,gl});
let yaw=-.48,pitch=.82,zoom=1,w=0,h=0,scheduled=false;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const angle=(x,y)=>{yaw=x;pitch=clamp(y,-1.568,1.568);zoom=1;};
function preset(){
 const a={all:[-.46,.86],frame:[-.54,.68],grip:[-.16,-.95],drive:[-1.22,-.51],clean:[-1.08,-.62],water:[-.91,.44]};
 if(closeUp && mode==='clean')a.clean=[-1.16,-.22];
 angle(...(a[mode]||a.all));
}
function resize(){
 const a=box.clientWidth,b=box.clientHeight;
 if(!a||!b)return;
 if(a!==w||b!==h){
  w=a;h=b;
  if(renderer)renderer.setSize(w,h,false);
  else{canvas.width=w;canvas.height=h}
 }
 queue();
}
const corners=Array.from({length:8},()=>V());
function render(now){
 scheduled=false;
 if(!w||!h||mode==='vision')return;
 limits.makeEmpty();
 for(const it of items){
  if(!it.obj.visible)continue;
  it.obj.position.copy(it.offset).multiplyScalar(only?0:fraction);
  limits.union(workBox.copy(it.bbox).translate(it.obj.position));
 }
 if(limits.isEmpty())return;
 limits.getCenter(mid);
 const cos=Math.cos(pitch);
 const forward=V(cos*Math.sin(yaw),Math.sin(pitch),cos*Math.cos(yaw));
 camera.position.copy(mid).addScaledVector(forward,3000);camera.lookAt(mid);camera.updateMatrixWorld();
 const dim=new T.Box3();
 for(const {obj,bbox} of items){
  if(!obj.visible)continue;
  for(let k=0;k<8;k++){
   const v=corners[k].set((k&1?bbox.max:bbox.min).x,(k&2?bbox.max:bbox.min).y,(k&4?bbox.max:bbox.min).z);
   dim.expandByPoint(v.add(obj.position).applyMatrix4(camera.matrixWorldInverse));
  }
 }
 const size=dim.getSize(V()),center=dim.getCenter(V());
 const halfH=Math.max(size.x*h/w,size.y)*demo.padding(mode,only||closeUp)/zoom;
 const halfW=halfH*w/h;
 camera.left=center.x-halfW;camera.right=center.x+halfW;camera.top=center.y+halfH;camera.bottom=center.y-halfH;
 camera.updateProjectionMatrix();
 demo.tick(now,only?0:fraction);
 scene.updateMatrixWorld();
 if(renderer)renderer.render(scene,camera);else renderCPU();
 demo.draw(w,h);
}
function queue(){if(!scheduled){scheduled=true;requestAnimationFrame(render)}}
// Software projection keeps rotation and part selection available if WebGL is disabled.
function renderCPU(){
 // Rasterize with a depth buffer. Opaque faces precede translucent sheet material.
 const ratio=Math.min(1,920/Math.max(w,h)), W=Math.max(2,Math.round(w*ratio)),H=Math.max(2,Math.round(h*ratio));
 const scratch=renderCPU.surface||(renderCPU.surface=document.createElement('canvas'));
 if(scratch.width!==W||scratch.height!==H){scratch.width=W;scratch.height=H}
 const sc=scratch.getContext('2d'),frame=sc.createImageData(W,H),rgba=frame.data,depth=new Float32Array(W*H);depth.fill(Infinity);
 const proj=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
 const key=V(-.5,.72,.43).normalize();
 const vec=V(),normal=V(),normalMat=new T.Matrix3().getNormalMatrix(camera.matrixWorldInverse);
 const visible=items.filter(it=>it.obj.visible).sort((a,b)=>b.mat.opacity-a.mat.opacity);
 for(const {obj,geo,mat,color} of visible){
  const attr=geo.attributes.position,norm=geo.attributes.normal,ix=geo.index.array,alpha=mat.opacity;
  const tint=mat.vertexColors&&geo.attributes.color;
  const coords=new Float32Array(attr.count*4);
  for(let i=0;i<attr.count;i++){
   vec.fromBufferAttribute(attr,i).applyMatrix4(obj.matrixWorld).applyMatrix4(proj);
   normal.fromBufferAttribute(norm,i).applyQuaternion(obj.quaternion).applyNormalMatrix(normalMat);
   coords[4*i]=(vec.x+1)*W/2;coords[4*i+1]=(1-vec.y)*H/2;coords[4*i+2]=vec.z;
   coords[4*i+3]=.58+.41*Math.max(0,normal.dot(key))+.13*Math.max(0,normal.z);
  }
  const base=obj.userData.id===chosen&&!only?0x53aaff:color;
  const red=base>>16,green=(base>>8)&255,blue=base&255;
  for(let j=0;j<ix.length;j+=3){
   const a=ix[j]*4,b=ix[j+1]*4,c=ix[j+2]*4;
   const ax=coords[a],ay=coords[a+1],bx=coords[b],by=coords[b+1],cx=coords[c],cy=coords[c+1];
   const det=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
   if(det>=-.00001)continue;
   const channel=n=>tint?Math.sqrt((tint.array[ix[j]*3+n]+tint.array[ix[j+1]*3+n]+tint.array[ix[j+2]*3+n])/3):1;
   const cr=red*channel(0),cg=green*channel(1),cb=blue*channel(2);
   const left=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),right=Math.min(W-1,Math.floor(Math.max(ax,bx,cx)));
   const top=Math.max(0,Math.ceil(Math.min(ay,by,cy))),bottom=Math.min(H-1,Math.floor(Math.max(ay,by,cy)));
   const p=(cy-ay)/det,q=(ax-cx)/det,r=(ay-by)/det,s=(bx-ax)/det;
   for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
    const u=p*(x-ax)+q*(y-ay),v=r*(x-ax)+s*(y-ay),l=1-u-v;
    if(u<-.0001||v<-.0001||l<-.0001)continue;
    const z=coords[a+2]*l+coords[b+2]*u+coords[c+2]*v;
    const i=x+y*W,d=i*4;
    if(z>=depth[i])continue;
    depth[i]=z;
    const brightness=(coords[a+3]*l+coords[b+3]*u+coords[c+3]*v);
    const back=rgba[d+3]/255*(1-alpha),out=alpha+back,k=brightness*alpha/out;
    rgba[d]=cr*k+rgba[d]*back/out;rgba[d+1]=cg*k+rgba[d+1]*back/out;rgba[d+2]=cb*k+rgba[d+2]*back/out;rgba[d+3]=out*255;
   }
  }
 }
 sc.putImageData(frame,0,0);ctx.clearRect(0,0,w,h);ctx.drawImage(scratch,0,0,w,h);
}
function state(){
 const isVision=mode==='vision';
 el('#visionPhoto').hidden=!isVision;
 root.classList.toggle('visionMode',isVision);
 el('#tooltip').hidden=true;
 const info=entries[chosen<0?mode:group(chosen)];
 el('#partTitle').textContent=chosen<0?info[zh?2:1]:name(chosen);
 el('#partText').textContent=chosen<0?info[zh?4:3]:tr(...notes[chosen]);
 if(closeUp&&chosen<0){
   const detail={
     grip:['Inside the impeller','离心叶轮内部','Follow the blue blade. Air enters along the motor shaft and leaves between the curved blades. The blades and arrows illustrate the mechanism. The full CAD assembly shows the original solid envelope.','跟随蓝色叶片观察。空气沿电机轴方向进入，再从弧形叶片之间向四周排出。叶片和箭头用于说明工作原理，整机视图保留原装配体的简化外形。'],
     clean:['Motor to roller','电机如何带动滚筒','The casing stays fixed. The output shaft transfers torque to the roller. Follow the blue stripes to see the roller turn independently of the drive wheels.','电机外壳保持固定，输出轴将扭矩传给滚筒。观察蓝色标记，就能看到滚筒独立于行走轮旋转。'],
     drive:['A turn in place','原地转向','Each geared motor drives one wheel. During an in-place turn the wheels move in opposite directions. The controller checks heading against the target angle.','左右电机分别驱动一个车轮。原地转向时两轮反转，控制器根据实测航向与目标角度的偏差控制转动。']
   }[mode];
   el('#partTitle').textContent=detail[zh?1:0];el('#partText').textContent=detail[zh?3:2];
 }
 const fig=chosen===41?4:info[0];
 el('#openFigure').dataset.gallery=fig;
 el('#openFigure span').textContent=tr('See paper figure','查看论文原图')+' '+['','1(b)','1(a)','2(b)','2(c)','4','','','3','9'][fig];
 modes.forEach(x=>x.setAttribute('aria-pressed',x.dataset.mode===mode));
 if(isVision){demo.sync(mode);return}
 const shown=[];
 list.replaceChildren(new Option(tr('Select from the model','点选模型或从列表选择'),'-1'));
 items.forEach(({obj,mat,alpha,edge,color},i)=>{
  const pick=chosen===i,valid=matches(i)&&!hidden.has(i);
  if(valid)list.add(new Option(name(i),String(i)));
  obj.visible=valid&&(!only||pick);
  if(!obj.visible)return;
  shown.push(i);
  mat.color.setHex(color);
  mat.transparent=alpha<1;
  mat.depthWrite=alpha===1;
  mat.opacity=only?Math.max(alpha,.73):alpha;
  mat.emissive.setHex(pick&&!only?0x075fc1:0);
  if(pick&&!only)mat.opacity=Math.max(alpha,.8);
  edge.material.color.setHex(pick?0x81dfff:alpha<1?0xd0e8ff:0x081327);
  edge.material.opacity=pick?.85:alpha<1?.65:.26;
 });
 list.value=String(chosen);
 el('.visibleCount').textContent=shown.length+tr(shown.length===1?' part':' parts',' 个零件');
 el('#solo').disabled=chosen<0;
 el('#hidePart').disabled=chosen<0||shown.length===1;
 el('#solo').textContent=only?tr('Exit isolation','退出单独查看'):tr('Isolate','单独查看');
 el('#solo').setAttribute('aria-pressed',only);
 range.disabled=el('#explode').disabled=only||shown.length===1;
 el('#under').textContent=pitch<0?tr('Top view','看顶面'):tr('Underside','看底面');
 demo.sync(mode,closeUp,only);
 setSpread(fraction);resize();
}
function setSpread(value){
 fraction=clamp(value,0,1);
 range.value=String(Math.round((only?0:fraction)*100));
 el('#percent').textContent=range.value+'%';
 range.style.setProperty('--amount',range.value+'%');
 el('#explode').textContent=fraction>.005&&!only?tr('Assemble','重新组装'):tr('Explode','一键拆解');
 queue();
}
function spreadTo(to){
 cancelAnimationFrame(currentTween);
 const from=fraction,t0=performance.now();
 if(matchMedia('(prefers-reduced-motion:reduce)').matches||!gl){setSpread(to);return}
 function move(now){
  const f=clamp((now-t0)/760,0,1);
  setSpread(from+(to-from)*f*f*(3-2*f));
  if(f<1)currentTween=requestAnimationFrame(move);
 }
 currentTween=requestAnimationFrame(move);
}
function switchMode(next,focus=false){
 cancelAnimationFrame(currentTween);
 mode=next;chosen=-1;only=false;closeUp=focus;hidden.clear();fraction=0;preset();
 if(mode==='vision'&&expanded)enlarge(false);
 state();
}
function pick(n){
 if(n===chosen&&only)return;
 chosen=(n===chosen?-1:n);only=false;
 if(chosen<0)zoom=1;
 state();
}
function enlarge(go){
 expanded=go;root.classList.toggle('wide',go);
 document.documentElement.classList.toggle('modelOpen',go);
 el('#wide use').setAttribute('href',go?'#close':'#expand');
 el('#wide').setAttribute('aria-label',go?tr('Minimise 3D viewer','退出放大'):tr('Expand 3D viewer','放大三维视图'));
 for(const x of document.querySelectorAll('header, footer, .skip, main>section:not(#robot)'))x.inert=go;
 if(!go)root.scrollIntoView({block:'center',behavior:'instant'});
 resize();el('#wide').focus({preventScroll:true});
}
modes.forEach(x=>x.onclick=()=>switchMode(x.dataset.mode));
el('#focusPart').onclick=()=>switchMode(mode,!closeUp);
el('#showAll').onclick=()=>switchMode('all');
el('#wide').onclick=()=>enlarge(!expanded);
el('#under').onclick=()=>{pitch=pitch<0?1.48:-1.48;yaw=0;zoom=1;state()};
el('#home3d').onclick=()=>{preset();state()};
el('#more').onclick=()=>{zoom=clamp(zoom*1.21,.55,5);queue()};
el('#less').onclick=()=>{zoom=clamp(zoom/1.21,.55,5);queue()};
el('#hidePart').onclick=()=>{
 if(chosen<0)return;
 hidden.add(chosen);chosen=-1;only=false;zoom=1;state();
};
el('#solo').onclick=()=>{
 if(chosen<0)return;
 only=!only;zoom=1;state();
};
list.onchange=()=>pick(Number(list.value));
el('#explode').onclick=()=>spreadTo(fraction>.005?0:1);
range.oninput=()=>{cancelAnimationFrame(currentTween);setSpread(Number(range.value)/100)};
const pointers=new Map();
let dist=0,dragged=false,startX=0,startY=0;
const separation=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
const tooltip=el('#tooltip');
function hit(event){
 const r=canvas.getBoundingClientRect();
 const x=event.clientX-r.left,y=event.clientY-r.top;
 ray.setFromCamera({x:2*x/r.width-1,y:1-2*y/r.height},camera);
 const hits=ray.intersectObjects(items.filter(it=>it.obj.visible).map(it=>it.obj),false);
 return hits.length?hits[0].object.userData.id:-1;
}
canvas.onpointerdown=e=>{
 if(e.button!==0)return;
 canvas.focus({preventScroll:true});
 canvas.setPointerCapture(e.pointerId);
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 startX=e.clientX;startY=e.clientY;dragged=pointers.size>1;
 if(pointers.size===2)dist=separation();
 tooltip.hidden=true;canvas.classList.add('holding');
};
canvas.onpointermove=e=>{
 if(!pointers.has(e.pointerId)){
  if(e.pointerType!=='mouse')return;
  const idx=hit(e);
  tooltip.hidden=idx<0;
  if(idx<0)return;
  const r=canvas.getBoundingClientRect();
  tooltip.textContent=name(idx);
  tooltip.style.left=clamp(e.clientX-r.left+12,0,w-tooltip.offsetWidth-3)+'px';
  tooltip.style.top=clamp(e.clientY-r.top-34,0,h-32)+'px';
  return;
 }
 const prev=pointers.get(e.pointerId),dx=e.clientX-prev.x,dy=e.clientY-prev.y;
 if(Math.hypot(e.clientX-startX,e.clientY-startY)>4)dragged=true;
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pointers.size===2){
  const d=separation();zoom=clamp(zoom*d/Math.max(1,dist),.55,5);dist=d;
 }else if(dragged){
  yaw-=dx*.009;pitch=clamp(pitch+dy*.009,-1.568,1.568);
  el('#under').textContent=pitch<0?tr('Top view','看顶面'):tr('Underside','看底面');
 }
 queue();
};
function endDrag(e){
 if(!pointers.has(e.pointerId))return;
 pointers.delete(e.pointerId);
 if(!pointers.size){
  canvas.classList.remove('holding');
  if(!dragged&&e.type==='pointerup')pick(hit(e));
 }
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=endDrag;
canvas.onpointerleave=()=>tooltip.hidden=true;
canvas.addEventListener('wheel',e=>{
 if(!expanded&&!e.ctrlKey&&document.activeElement!==canvas)return;
 e.preventDefault();zoom=clamp(zoom*Math.exp(-.0016*e.deltaY),.55,5);queue();
},{passive:false});
canvas.onkeydown=e=>{
 if(!['ArrowUp','ArrowLeft','ArrowDown','ArrowRight','+','-','Home'].includes(e.key))return;
 e.preventDefault();
 if(e.key==='Home')preset();
 if(e.key==='+'||e.key==='-')el(e.key==='+'?'#more':'#less').click();
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')yaw+=e.key==='ArrowLeft'?-.17:.17;
 if(e.key==='ArrowDown'||e.key==='ArrowUp')pitch=clamp(pitch+(e.key==='ArrowUp'?.17:-.17),-1.568,1.568);
 state();
};
document.addEventListener('keydown',e=>{if(expanded&&e.key==='Escape'&&!document.querySelector('dialog[open]'))enlarge(false)});
new ResizeObserver(resize).observe(box);
window.vertaLanguage=chinese=>{zh=chinese;state()};
const query=new URLSearchParams(location.search);
const initial=query.get('module');
if(modes.some(x=>x.dataset.mode===initial))switchMode(initial,query.get('detail')==='1'&&!!focusIds[initial]);
else{preset();state()}
})();
