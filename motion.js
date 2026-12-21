// Moving surfaces use the assembly's millimetre coordinates. Explanatory arrows
// are projected through the same orthographic camera as the part geometry.
'use strict';
window.vertaMotion=function({T,items,el,tr,queue,camera,box,gl}){
 const bar=el('#motionBar'),run=el('#run'),focus=el('#focusPart'),layer=el('#flow'),ctx=layer.getContext('2d');
 const v=(...args)=>new T.Vector3(...args),Y=v(0,1,0),Z=v(0,0,1),tau=2*Math.PI;
 const ice='#67edff',gold='#ffbf69';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let mode='',running=!reduced.matches,visible=false,last=0,time=0,active=false,timer,spread=0;
 const rotating=[
   [37,'clean',v(-117.5,5.5,0),Z,2.15],
   [15,'grip',v(-38.75,-10,0),Y,3.1],[22,'grip',v(121.885,-10,0),Y,3.1],
   [27,'drive',v(0,15,-115.2),Z,1.45],[34,'drive',v(0,15,115.2),Z,-1.45]
 ];
 // The supplied CAD rotor is a revolved envelope with no blade surfaces.
 // Only in suction mode, section that envelope to illustrate the intake and
 // curved vanes seen in the underside photo. Keep the original solid intact.
 function impeller(x){
   const pts=[],normals=[],colors=[];
   function merge(geo,col){
     const indexed=!!geo.index,mesh=indexed?geo.toNonIndexed():geo;
     const {position:p,normal:n}=mesh.attributes;
     for(let j=0;j<p.count;j++){
       pts.push(x+p.getX(j),p.getY(j),p.getZ(j));
       normals.push(n.getX(j),n.getY(j),n.getZ(j));colors.push(...col);
     }
     if(indexed)mesh.dispose();geo.dispose();
   }
   const ring=(profile,col)=>merge(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),80),col);
   ring([[1,-5.5],[1,-6.35],[15,-6.35],[15.39,-6.1],[15.39,-5.5],[1,-5.5]],[.036,.075,.14]);
   ring([[1,-6.3],[1,-15.4],[1.45,-15.4],[2.4,-14.9],[2.85,-13.5],[3,-6.3],[1,-6.3]],[.5,.73,.92]);
   ring([[9.25,-13],[9.25,-16.1],[10,-16.1],[10,-14.1],[11,-13.1],[15.39,-13.1],[15.39,-12.65],[10,-12.65],[9.25,-13]],[.64,.77,.95]);
   for(let k=0;k<9;k++){
     const path=new T.Shape();
     path.moveTo(2.27,-.35);
     path.bezierCurveTo(6.1,-.3,10,1.5,12.25,7.95);
     path.lineTo(11.42,7.95);
     path.bezierCurveTo(9.4,2.9,6.35,.8,2.27,.65);path.closePath();
     const vane=new T.ExtrudeGeometry(path,{steps:1,depth:6.34,curveSegments:12,bevelEnabled:true,bevelSize:.1,bevelThickness:.1,bevelSegments:2});
     vane.rotateX(Math.PI/2).rotateY(k*tau/9).translate(0,-6.35,0);
     merge(vane,k===0?[.14,.81,1]:[.9,.98,1]);
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
   geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   geo.setIndex(Array.from({length:pts.length/3},(_,i)=>i));
   geo.computeBoundingBox();geo.computeBoundingSphere();return geo;
 }
 const fans=[15,22].map((id,i)=>({it:items[id],solid:items[id].geo,section:impeller(i?121.885:-38.75)}));
 // The geared motor and its output shaft share a CAD part. Keep the motor
 // casing still, and only rotate the protruding shaft and its own normals.
 const motor=items[36],shaft=[];
 for(const geo of [motor.geo,motor.edge.geometry]){
   const {position:p,normal:n}=geo.attributes;
   const vertices=[];
   for(let i=0;i<p.count;i++){
     const x=p.getX(i)+117.5,y=p.getY(i)-5.5;
     if(p.getZ(i)<112.6&&Math.hypot(x,y)<3.15)vertices.push([i,x,y,n?.getX(i),n?.getY(i)]);
   }
   shaft.push({p,n,vertices});
 }
 function spinShaft(a){
   const c=Math.cos(a),s=Math.sin(a);
   for(const {p,n,vertices} of shaft){
     for(const [i,x,y,nx,ny] of vertices){
       p.setXY(i,x*c-y*s-117.5,x*s+y*c+5.5);
       if(n)n.setXY(i,nx*c-ny*s,nx*s+ny*c);
     }
     p.needsUpdate=true;if(n)n.needsUpdate=true;
   }
 }
 // A faint tracking stripe gives the smooth CAD roller a visible reference.
 const brush=items[37],pos=brush.geo.attributes.position,colors=[];
 for(let i=0;i<pos.count;i++){
   const theta=Math.atan2(pos.getY(i)-5.5,pos.getX(i)+117.5);
   const mark=.5+.5*Math.cos(theta*4+.008*pos.getZ(i));
   const t=mark**8;
   colors.push(1-t*.93,1-t*.58,1-t*.28);
 }
 brush.geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 function updateRun(){
    run.classList.toggle('pause',running);
    run.textContent=running?tr('Pause','暂停'):tr('Play','播放');
    run.setAttribute('aria-label',running?tr('Pause motion','暂停演示'):tr('Play motion','播放演示'));
 }
 run.onclick=()=>{running=!running;last=0;updateRun();queue()};
 reduced.onchange=()=>{running=!reduced.matches;last=0;updateRun();queue()};
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;last=0;if(visible)queue()}).observe(box);
 document.addEventListener('visibilitychange',()=>{last=0;if(!document.hidden)queue()});
 const show=id=>items[id].obj.visible;
 function sync(next,close,only){
   if(mode!==next){
     if(mode==='clean')spinShaft(0);
     mode=next;time=0;last=0;
     for(const {it,solid,section} of fans){
       it.obj.geometry=it.geo=mode==='grip'?section:solid;
       it.edge.visible=mode!=='grip';
       it.mat.vertexColors=mode==='grip';it.mat.needsUpdate=true;
     }
   }
   clearTimeout(timer);
   for(const [id] of rotating)items[id].obj.quaternion.identity();
   if(brush.mat.vertexColors!==(mode==='clean')){
     brush.mat.vertexColors=mode==='clean';brush.mat.needsUpdate=true;
   }
   const labels={
     grip:[tr('Axial intake','轴向进气'),tr('Radial exhaust','径向排气'),tr('Impeller','叶轮特写')],
     clean:[tr('Motor shaft','电机轴'),tr('Roller','滚筒'),tr('Coupling','传动特写')],
     drive:[tr('Opposite wheel rotation','两轮反转'),'',tr('Axle view','轮轴特写')],
     water:[tr('Tank → pump → spray','水箱 → 水泵 → 喷淋管'),'','']
   }[mode];
   active=!!labels&&(rotating.some(([id,m])=>m===mode&&show(id))||
      (mode==='clean'&&show(36))||(mode==='water'&&show(5)&&show(42)));
   bar.hidden=!labels;layer.hidden=!active;
   if(!labels)return;
   // A translucent cutaway exposes the impeller inlets, wheels and roller.
   const fade={grip:[17,18,24,25],clean:[35,39,41],drive:[30,31]}[mode]||[];
   if(!only)for(const id of fade){
     const it=items[id];
     if(!show(id)||it.mat.emissive.getHex()!==0)continue;
     it.mat.opacity=mode==='grip'?.22:.24;it.mat.transparent=true;it.mat.depthWrite=false;
     it.edge.material.opacity=.16;
   }
   focus.hidden=!labels[2];
   focus.textContent=close?tr('Back to module','返回模块'):labels[2];
   run.disabled=!active;updateRun();
   const key=el('#key');
   key.replaceChildren();
   if(!active){key.textContent=tr('Select the module again to reset','重新选择模块可复位');return}
   for(const [i,label] of labels.slice(0,2).entries()){
     if(!label)continue;
     const tag=document.createElement('span');
     tag.style.setProperty('--tone',i?gold:ice);tag.textContent=label;key.appendChild(tag);
   }
   const note=document.createElement('small');
   note.textContent=mode==='grip'?tr('Illustrative vanes & flow','叶片与气流示意'):tr('Illustrative motion','原理示意');key.appendChild(note);
 }
 function tick(now,fraction){
   if(!active)return;
   spread=fraction;
   if(running&&visible&&!document.hidden){
     if(last)time+=Math.min((now-last)/1000,.095);
     last=now;
     clearTimeout(timer);
     timer=setTimeout(queue,gl?19:50);
   }
   for(const [id,m,pivot,axis,speed] of rotating){
     const obj=items[id].obj;
     if(mode!==m||!obj.visible)continue;
     obj.quaternion.setFromAxisAngle(axis,time*speed);
     obj.position.add(pivot).sub(pivot.clone().applyQuaternion(obj.quaternion));
   }
   if(mode==='clean'&&show(36))spinShaft(time*2.15);
 }
 const at=(id,x,y,z)=>v(x,y,z).addScaledVector(items[id].offset,spread);
 let W,H;
 function project(point){
   const p=point.clone().project(camera);
   return [(p.x+1)*W/2,(1-p.y)*H/2];
 }
 function path(points,color,speed,phase=0,width=1.7){
   const pts=points.map(project);
   const len=pts.length-1;
   const line=(from,to)=>{
     ctx.beginPath();ctx.moveTo(...pts[from]);
     for(let i=from+1;i<=to;i++)ctx.lineTo(...pts[i]);
     ctx.stroke();
   };
   ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineCap='round';ctx.lineJoin='round';
   ctx.shadowColor='#001329';ctx.shadowBlur=3;ctx.lineWidth=width;ctx.globalAlpha=.62;
   line(0,len);ctx.globalAlpha=1;
   const end=Math.floor(((time*speed+phase)%1)*len);
   ctx.lineWidth=width*1.85;
   if(end)line(Math.max(0,end-5),end);
   ctx.beginPath();ctx.arc(...pts[end],width*1.4,0,tau);ctx.fill();
   const [x,y]=pts[len],[a,b]=pts[len-4],angle=Math.atan2(y-b,x-a);
   const size=W>480?9:6.5;
   ctx.save();ctx.translate(x,y);ctx.rotate(angle);
   ctx.beginPath();ctx.moveTo(size*.64,0);ctx.lineTo(-size*.72,-size*.54);
   ctx.lineTo(-size*.47,0);ctx.lineTo(-size*.72,size*.54);ctx.fill();ctx.restore();
 }
 const line=(a,b,color,phase=0)=>path(Array.from({length:38},(_,i)=>a.clone().lerp(b,i/37)),color,.84,phase);
 const arc=(id,x,y,z,r,dir,col)=>{
   // Arc follows the same Z axis and angular sign as the mesh.
   const face=camera.getWorldDirection(v()).negate();
   const base=Math.atan2(face.y,face.x);
   const pts=Array.from({length:43},(_,i)=>{
      const a=base+dir*(i/42-.5)*3.85;
      return at(id,x+r*Math.cos(a),y+r*Math.sin(a),z);
   });
   path(pts,col,.68,.12,2);
 };
 function airflow(id,x){
   if(!show(id))return;
   const solo=!show(16)&&!show(23),d=solo?24:56;
   const inlet=at(id,x,-16,0);
   for(const side of [-1,1]){
     const air=new T.QuadraticBezierCurve3(at(id,x+side*d*.57,-16-d*.91,0),at(id,x+side*4,-16-d*.74,0),inlet.clone().add(v(side*4,-3,0)));
     path(air.getPoints(46),ice,.92,.1,1.65);
   }
   for(let j=0;j<6;j++){
     const a=tau*j/6+.18,radial=v(Math.cos(a),0,Math.sin(a));
     const start=at(id,x,-9,0).addScaledVector(radial,14);
     const end=at(id,x,-9,0).addScaledVector(radial,solo?22:48);
     line(start,end,gold,(j%2)*.5);
   }
 }
 function draw(w,h){
   if(!active)return;
   W=w;H=h;
   const dpr=Math.min(devicePixelRatio,2);
   if(layer.width!==Math.round(w*dpr)||layer.height!==Math.round(h*dpr)){
     layer.width=Math.round(w*dpr);layer.height=Math.round(h*dpr);
   }
   ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
   if(mode==='grip'){airflow(15,-38.75);airflow(22,121.885)}
   if(mode==='drive'){
     if(show(27))arc(27,0,15,-115.2,40,1,ice);
     if(show(34))arc(34,0,15,115.2,40,-1,ice);
   }
   if(mode==='clean'){
     if(show(36)){
       arc(36,-117.5,5.5,102,12,1,ice);
       if(show(37))line(at(36,-117.5,5.5,113),at(37,-117.5,5.5,90.1),ice);
     }
     if(show(37)){
       arc(37,-117.5,5.5,61,30,1,gold);
       arc(37,-117.5,5.5,-54,30,1,gold);
     }
   }
   if(mode==='water'){
     const a=at(5,42,13,92),p=at(42,14,96,17),q=at(42,-20,96,17);
     const pipe=new T.CatmullRomCurve3([a,a.clone().add(v(-20,41,0)),p.clone().add(v(5,0,43)),p]);
     const end=at(5,-112,30,30);
     const feed=new T.CatmullRomCurve3([q,q.clone().add(v(-44,0,0)),end.clone().add(v(0,36,0)),end]);
     path(pipe.getPoints(80),ice,.59,0,2.4);path(feed.getPoints(70),ice,.59,.5,2.4);
     const rail=[-80,-40,0,40,80].map(z=>at(5,-112,30,z));
     ctx.beginPath();ctx.moveTo(...project(rail[0]));ctx.lineTo(...project(rail[4]));ctx.stroke();
     for(const port of rail)line(port,port.clone().add(v(0,-21,0)),ice);
   }
 }
 function padding(m,solo){
   if(m==='grip'&&solo&&active)return .88;
   if(m==='water'&&active)return .88;
   if(['clean','drive'].includes(m)&&active)return .62;
   return .555;
 }
 return {sync,tick,draw,padding};
};
