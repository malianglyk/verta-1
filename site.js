'use strict';
const $ = (q, root = document) => root.querySelector(q);
const $$ = (q, root = document) => Array.from(root.querySelectorAll(q));
const modal = $('#overlay');
const inside = $('#inside');
let cn = false;

let galleryIndex = 0;
const tr = (en, zh) => cn ? zh : en;
const icon = (id, cls = '') => '<svg class="icon '+ cls +'" aria-hidden="true"><use href="#'+ id +'"/></svg>';
const gallery = [
 ['wall.webp',['On the glass','贴壁作业构想'],['AI concept based on the physical prototype. See the 3D viewer for the mechanical geometry.','依据最终实物生成的 AI 场景图。机械几何以可拆解三维模型为准。']],
 ['prototype.webp',['The physical prototype','整机实物'],['Fig. 1(b) · Clear housing, camera, powered roller, tether and electronics.','图 1(b) · 透明外壳、摄像头、电动滚刷、安全绳和电控。']],
 ['paper-cad.webp',['Chassis assembly','底盘总装'],['Fig. 1(a) · The assembly illustration in the final paper.','图 1(a) · 最终论文中的装配示意图。']],
 ['brush.webp',['Powered roller','电动滚刷'],['Fig. 2(b) · The motor on the right turns the roller independently of the wheels.','图 2(b) · 滚筒由右端的电机独立驱动，与底盘行走分开。']],
 ['blade.webp',['Squeegee','刮水组件'],['Fig. 2(c) · The blade clears the water left on the glass.','图 2(c) · 刮板移除玻璃表面残水。']],
 ['centrifugal.webp',['Centrifugal suction module','离心式负压模块'],['Fig. 4 · The impeller draws air into its centre and pushes it out radially.','图 4 · 离心叶轮从中心吸入空气，再沿径向排出。']],
 ['forces.webp',['Two chambers','双腔布局'],['Fig. 5 · Pull-off is measured perpendicular to the plate. The load along it needs a separate test.','图 5 · 拉脱力沿板面法向测量，沿墙承载力需单独测试。']],
 ['cups.webp',['Stationary suction cups','驻位吸盘'],['Fig. 6 · The multilayer silicone cup on the right was selected for further tests.','图 6 · 最右侧的多层硅胶吸盘用于后续测试。']],
 ['electronics.webp',['Motors and vision','电机与视觉'],['Fig. 3 · Suction motor, geared motor and K230 vision module.','图 3 · 吸附电机、减速电机及 K230 视觉模块。']],
 ['comparison.webp',['Stain location','污渍区域定位'],['Fig. 9 · On image G4-015, dashed boxes show manual labels and solid boxes mark predictions.','图 9 · 样本 G4-015 中虚线为人工标注，实线为预测框。']],
 ['underside.webp',['Glass-facing side','底盘贴墙面'],['Prototype underside · The two fan inlets sit on the centreline. The motor at bottom left drives the roller.','底盘实拍 · 两个风扇进气口位于中线上，左下方的电机驱动滚筒。']],
 ['cup-chart.webp',['Cup force by surface','各表面吸力对比'],['Fig. 7 · Mean suction force and sample standard deviation from five readings per condition.','图 7 · 每种吸盘在每种表面测量五次，图中为平均吸力和样本标准差。']],
 ['gap.jpg',['Joint test rig','跨缝实验装置'],['Bench footage · One chamber on an acrylic plate with a 5 mm joint.','实验录像画面 · 单个负压腔在带有 5 mm 缝隙的亚克力板上测试。']]
];

const shots = [1,10,12,5,6,7,11,3,4,8,9,2];
let shot = 0;
const photo = $('.prototype .photo');
function showShot(index) {
  shot = (index + shots.length) % shots.length;
  const n = shots[shot], [src,title,desc] = gallery[n], image = $('img',photo);
  photo.dataset.gallery = String(n);
  photo.classList.toggle('diagram', [6,9,11].includes(n));
  image.src = 'assets/' + src;
  image.alt = tr(...desc);
  photo.setAttribute('aria-label', tr('Enlarge ','放大') + tr(...title));
  $('#shotName').textContent = tr(...title);
  $('#shotCount').textContent = String(shot+1).padStart(2,'0') + ' / ' + shots.length;
}
$('#previousShot').onclick = () => showShot(shot-1);
$('#nextShot').onclick = () => showShot(shot+1);
$('.prototype').onkeydown = e => {
  if (e.key==='ArrowRight' || e.key==='ArrowLeft') {
    e.preventDefault();
    showShot(shot + (e.key==='ArrowRight' ? 1 : -1));
  }
};
let touchStart;
photo.ontouchstart = e => touchStart = e.touches[0];
photo.ontouchend = e => {
  const end=e.changedTouches[0], dx=end.clientX-touchStart.clientX;
  if (Math.abs(dx)>45 && Math.abs(dx)>Math.abs(end.clientY-touchStart.clientY)) showShot(shot-Math.sign(dx));
};
const localized = $$('[data-zh],[data-label],[data-alt]').map(el => [el, el.textContent, el.getAttribute('aria-label'), el.getAttribute('alt')]);
function setLanguage(chinese) {
  cn = chinese;
  document.documentElement.lang = cn ? 'zh-CN' : 'en';
  document.title = tr('VERTA-1 | High-rise glass cleaning robot', 'VERTA-1 | 高空幕墙清洁机器人');
  localized.forEach(([el, txt, label, alt]) => {
    if (el.dataset.zh) el.textContent = tr(txt, el.dataset.zh);
    if (el.dataset.label) el.setAttribute('aria-label', tr(label, el.dataset.label));
    if (el.dataset.alt) el.alt = tr(alt, el.dataset.alt);
  });
  window.vertaLanguage(cn);
  showShot(shot);
}
$('.lang').addEventListener('click', () => setLanguage(!cn));
setLanguage(new URLSearchParams(location.search).get('lang') === 'zh');

const head = $('header');
let lastY = scrollY;
function updateNav() {
  const pos = Math.max(scrollY,0);
  if (pos < 45 || lastY - pos > 3) head.classList.remove('away');
  else if (pos - lastY > 5 && pos > 120) head.classList.add('away');
  head.classList.toggle('dark', pos > 45);
  lastY = pos;
  const current = $$('main section').filter(s => s.getBoundingClientRect().top <= innerHeight * .5).pop();
  $$('header nav a').forEach(el => {
    if (current && el.hash === '#' + current.id) el.setAttribute('aria-current','location');
    else el.removeAttribute('aria-current');
  });
}
addEventListener('scroll',updateNav,{passive:true});
addEventListener('resize', updateNav);
updateNav();

function drawGallery(n) {
  galleryIndex = n;
  const [src, title, desc] = gallery[galleryIndex];
  $('.gallery-image').classList.toggle('paper-figure',galleryIndex>0);
  $('.gallery-image').src = 'assets/' + src;
  $('.gallery-image').alt = tr(...desc);
  $('#popupTitle').textContent = tr(...title);
  $('#description').textContent = tr(...desc);
  $('#count').textContent = (gallerySet.indexOf(n)+1)+' / '+gallerySet.length;
  if (gallerySet===shots) showShot(shots.indexOf(n));
}
let gallerySet = [];
function stepGallery(step) {
  drawGallery(gallerySet[(gallerySet.indexOf(galleryIndex)+step+gallerySet.length)%gallerySet.length]);
}
function galleryView(n) {
  gallerySet = n===0 ? [0,...shots] : shots;
  inside.innerHTML = `<img class="gallery-image" alt="">
  <div class="gallery-footer"><div aria-live="polite"><h2 id="popupTitle"></h2><p id="description"></p></div>
  <div class="controls"><button class="prev" aria-label="${tr('Previous image','上一张')}">${icon('go')}</button>
  <span id="count"></span><button class="next" aria-label="${tr('Next image','下一张')}">${icon('go')}</button></div></div>`;
  drawGallery(n);
  $('.prev').onclick = () => stepGallery(-1);
  $('.next').onclick = () => stepGallery(1);
  let start;
  const picture = $('.gallery-image');
  picture.ontouchstart = e => start = e.touches[0].clientX;
  picture.ontouchend = e => {
    const shift = e.changedTouches[0].clientX - start;
    if (Math.abs(shift) > 50) stepGallery(-Math.sign(shift));
  };
}
function menuView() {
  inside.innerHTML = `<div class="drawer"><a href="#home" id="popupTitle" class="brand" aria-label="VERTA">${$('.brand').innerHTML}</a>
  <nav aria-label="${tr('All sections','所有章节')}">${$('header nav').innerHTML}</nav>
  <button class="text-link" data-dialog="film">${icon('play')}${tr('Watch tests','观看实验')}</button>
  <button class="text-link" data-gallery="1">${icon('expand')}${tr('Prototype gallery','原型机相册')}</button>
  <button class="text-link" data-dialog="credits">${tr('Sources & imagery','资料与图像说明')}${icon('go')}</button></div>`;
}
function filmView() {
  const clips = [
    [0,'00:00',tr('Across a joint','单腔跨缝装置'),tr('A single centrifugal module sits over the joint in the acrylic test surface.','单个离心负压模块放置在亚克力测试面接缝上。')],
    [6,'00:06',tr('Pull-off trial','跨缝拉脱试验'),tr('The gauge pulls perpendicular to the plate. The reported mean comes from five trials under this condition.','测力计垂直于板面施力。论文中该工况的均值来自五次测试。')],
    [14,'00:14',tr('Early K210 demo','早期 K210 演示'),tr('The K210 screen marks possible stains. The paper reports separate computer-based detection results. We later installed a K230.','K210 屏幕标出疑似污渍。论文中的算法数据来自独立的电脑端实验，实物随后升级到 K230。')]
  ];
  inside.innerHTML = `<div class="film">
    <video src="assets/experiments.mp4" poster="assets/gap.jpg" playsinline controls muted aria-label="${tr('Silent bench-test footage','实验实拍，无声')}" aria-describedby="filmText"></video>
    <div><div class="label">${tr('Lab footage','实验实拍')}</div><h2 id="popupTitle">${tr('Bench tests','台架实验')}</h2>
    <div class="chapters">${clips.map(c=>'<button><span>'+c[1]+'</span>'+c[2]+'</button>').join('')}</div>
    <p id="filmText" aria-live="polite"></p></div></div>`;
  const vid = $('video',modal);
  const buttons = $$('.chapters button');
  let active = -1;
  function showChapter() {
    const i = clips.filter(c => c[0] <= vid.currentTime).length-1;
    if (active === i) return;
    active = i;
    buttons.forEach((el,k) => el.classList.toggle('active',i===k));
    $('#filmText').textContent = clips[i][3];
  }
  vid.ontimeupdate = showChapter;
  showChapter();
  buttons.forEach((b,i) => b.onclick = () => {
    vid.currentTime = clips[i][0];
    showChapter();
    vid.play().catch(()=>{});
  });
  vid.play().catch(()=>{});
}
function demoView() {
  inside.innerHTML = `<div class="dialog-copy demo">
    <figure><div class="window" role="img" aria-label="${tr('A simulated streak on the upper right corner of B7','模拟 B7 窗右上角的残留水痕')}">
    <svg class="streak" viewBox="0 0 400 400" preserveAspectRatio="none" aria-hidden="true">
      <g fill="none" stroke="#edece4" stroke-linecap="round">
      <path d="M264 98Q302 70 331 96T326 173" opacity=".35" stroke-width="20"/>
      <path d="M261 93Q306 58 341 100Q357 132 326 171" opacity=".7" stroke-width="3"/>
      <path d="M270 99Q314 67 338 112Q346 139 317 165M267 102Q321 72 333 122L324 145" opacity=".5" stroke-width="4"/>
      <path d="M273 83L274 119M346 112L347 157M324 170L325 179" opacity=".7" stroke-width="2"/></g>
    </svg><span class="target"></span><i class="wipe-line"></i><span class="label">B7</span></div>
    <figcaption>${tr('Simulated inspection, same camera position','同位置复拍模拟示例')}</figcaption></figure>
    <div><div class="label">${tr('Proposed workflow','拟议复检流程')}</div><h2 id="popupTitle">${tr('Pane B7','B7 窗')}</h2>
    <div class="demo-status" aria-live="polite"><h3></h3><p></p></div>
    <button class="button" id="wipe"></button></div></div>`;
  let clean = false;
  const change = () => {
    const pane = $('.window');
    pane.classList.toggle('clean',clean);
    pane.setAttribute('aria-label', clean ? tr('Pane B7 after a second pass, no streak visible','模拟补擦后 B7 窗无明显水痕') : tr('Simulated streak at the upper right of B7','模拟 B7 窗右上角的残留水痕'));
    $('.demo-status h3').textContent = clean ? tr('Second pass','第二次清洁') : tr('First pass','第一次清洁');
    $('.demo-status p').textContent = clean ? tr('The streak is gone in this example. Both photos stay with B7 so the manager can review the result.','示例中，水痕已消失。两次拍摄的图像都保存在 B7 的记录里，供物业复核。') : tr('A streak remains at the top right. The crew can request another pass on B7. If glare makes the photo unclear, a person reviews it first.','右上角仍有水痕。班组可以让机器人对 B7 补擦一次。如果存在反光干扰，则先由人判断。');
    $('#wipe').textContent = clean ? tr('Replay example','重新查看示例') : tr('Run second pass','模拟补擦一次');
  };
  change();
  $('#wipe').onclick = () => {clean=!clean;change();};
}
function planView() {
  inside.innerHTML = `<div class="dialog-copy">
    <div class="label">${tr('Proposed pilot','拟议试点')}</div>
    <h2 id="popupTitle">${tr('One glass section','先试一片玻璃')}</h2>
    <h3>${tr('Before a customer trial','进入客户场地前')}</h3>
    <p>${tr('On a protected low wall with an independent tether, test the complete robot for slip, joint crossings and recovery after power loss. Use dyed markers to measure actual coverage against a target of at least 95%.','先在有独立安全绳保护的低矮试验墙上测试整机打滑、跨缝和断电回收。用染色标记测量清洁覆盖率，目标为至少 95%。')}</p>
    <h3>${tr('What the customer would buy','客户购买什么服务')}</h3>
    <p>${tr('A fixed pilot fee would cover setup, supervised cleaning and a report for each pane. We’d compare it with the contractor’s current method on similar glass. If results hold up, we’d charge by the accepted square metre, with a minimum setup fee.','固定试点费包含现场准备、监督下的清洁和逐窗报告。我们将选取相似玻璃与承包商现行方法做对照。若表现稳定，后续按客户验收通过的平方米数收费，设置最低进场费。')}</p>
    <h3>${tr('Initial parts estimate of ¥813','初版零件预算约 ¥813')}</h3>
    <p>${tr('The Conrad brief estimates parts only. We’ll update this estimate for the final assembly before the pilot. Pricing must also account for crew time, fall protection, consumables, transport, equipment wear, insurance and repeat visits.','康莱德简报中的估算仅覆盖零件，试点前还需按最终装配重新核价。实际服务定价还要计入安装、人工、防坠设备、耗材、交通、设备损耗、保险与返工。')}</p>
    <h3>${tr('Proposed first budget of ¥20,000','拟申请首期经费 ¥20,000')}</h3>
    <div class="budget">${[['8,000','Prototype and rig','样机及试验台'],['6,000','Site trial','现场试点'],['4,000','Vision and review','视觉验证与评审'],['2,000','Contingency','备用金']].map(([sum,en,zh])=>'<div><strong>¥'+sum+'</strong>'+tr(en,zh)+'</div>').join('')}</div>
    <p>${tr('We’re seeking supervised access to one ground-floor site and a baseline job record from a cleaning contractor.','我们希望与能提供一楼试点场地、现场监督及常规清洁作业记录的合作方一起验证方案。')}</p>
  </div>`;
}
function creditView() {
  inside.innerHTML = `<div class="dialog-copy">
    <h2 id="popupTitle">${tr('Sources & imagery','资料与图像说明')}</h2>
    <h3>${tr('Research and planning','研究与规划')}</h3>
    <p>${tr('The full model uses the 44 visible part instances in our final SolidWorks assembly. We illustrate the finishes and exploded positions. The electronics, wiring, tether and stationary cup appear separately in photos or descriptions.','整机模型使用最终 SolidWorks 总装的 44 个可见零件实例，材质与分解位置用于说明。电子元件、接线、安全绳和驻位吸盘另以照片或文字展示。')}</p>
    <p>${tr('In the suction demo we added curved blades inside the simplified CAD envelope, using our underside photo as a guide. The motion, tracking stripes, air paths and water routes illustrate how the parts work. We did not measure rotation speeds or flow rates for these animations.','负压演示参照底盘实拍，在简化叶轮外形内补绘了弧形叶片。动画速度、跟踪条纹、气流与水路均用于解释原理。动画未采用实测转速或流量。')}</p>
    <p>${tr('Our final English paper documents the prototype and mechanisms on pp. 5–7, the experiments on pp. 9–13 and results on pp. 14–19. The team roles, Shanghai pilot and proposed funding come from our Conrad brief.','工程内容依据最终英文论文。第 5–7 页介绍实物与机构，第 9–13 页说明实验，第 14–19 页报告结果。团队分工、上海试点和经费计划来自康莱德简报。')}</p>
    <h3>${tr('Images and footage','图像与录像')}</h3>
    <p>${tr('We used figures from the final paper, our own underside photograph, bench footage and team portraits. The suction cup readings come from our original trial log. We used AI to illustrate the high-rise concept, the cleaner on ropes, the street-level tablet inspection and the Shanghai streetscape. Pane B7 simulates our proposed recheck. High-rise cleaning and automatic rework have yet to be validated.','图片来自最终论文、团队拍摄的底盘照片和实验录像，以及三位成员提供的个人照片。吸盘逐次读数来自原始实验记录。玻璃外墙作业、悬绳清洁工、地面平板复查与上海街景为 AI 概念图。B7 是复检流程模拟。整机高空清洁与自动补擦仍待验证。')}</p>
    <p>${tr('AI assisted with the bilingual text, translation and web development.','双语文案、翻译和网页开发使用了 AI 辅助。')}</p>
    <button class="text-link" data-gallery="1">${tr('Original project photos','查看项目实拍')}${icon('go')}</button>
  </div>`;
}
function openView(kind, index=0) {
  modal.dataset.kind = kind;
  ({gallery:galleryView, menu:menuView, panel:demoView, credits:creditView, film:filmView, plan:planView, turns:turnsView, cups:cupsView})[kind](index);
  if (!modal.open) modal.showModal();
  else $('.dismiss').focus({preventScroll:true});
  modal.scrollTop = 0;
}
document.addEventListener('click', event => {
  const link = event.target.closest('[data-dialog],[data-gallery]');
  if (link) {
    if (link.dataset.dialog) openView(link.dataset.dialog);
    else openView('gallery', Number(link.dataset.gallery));
  } else if (event.target.closest('dialog a[href^="#"]')) {
    modal.close();
  }
});
modal.addEventListener('click', event => {
  if (event.target !== modal) return;
  const r = modal.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) modal.close();
});
modal.onkeydown = e => {
  if (modal.dataset.kind !== 'gallery') return;
  if (e.key === 'ArrowLeft') stepGallery(-1);
  if (e.key === 'ArrowRight') stepGallery(1);
};
modal.onclose = () => {
  if ($('video',modal)) $('video',modal).pause();
  inside.replaceChildren();
};
$('.dismiss').onclick = () => modal.close();
