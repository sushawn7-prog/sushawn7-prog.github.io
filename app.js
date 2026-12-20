'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
// 对三次贝塞尔曲线采样，以卡片自身宽高为单位。末端用衰减摆动模拟回弹。
function floatIn(){
  const arrival=$('.arrival');
  if(motion.matches || !arrival.animate)return;
  const start=-Math.max(155,100*(arrival.getBoundingClientRect().left/arrival.offsetWidth+1.2));
  const frames=Array.from({length:81},(_,i)=>{
    const t=i/80, u=1-(1-t)**2.3, v=1-u;
    const wave=Math.sin(t*3.4*Math.PI)*Math.sin(t*Math.PI)*(1-t)**1.6;
    const x=start*v**3 - 3*135*v*v*u + 3*28*v*u*u;
    const y=-97*v**3 + 3*49*v*v*u - 3*13*v*u*u + 16*wave;
    const angle=-29*v**2 - 21*wave;
    const zoom=1-.22*v-.05*wave;
    return { transform:`translate3d(${x}%,${y}%,0) rotate(${angle}deg) scale(${zoom})`,opacity:Math.min(1,.3+t*2.3) };
  });
  const animation=arrival.animate(frames,{duration:1950,delay:80,fill:'backwards'});
  const cancel=()=>animation.cancel();
  motion.addEventListener('change',cancel,{once:true});
  animation.onfinish=()=>motion.removeEventListener('change',cancel);
}
floatIn();
const icon = (id, cls='') => `<svg aria-hidden="true" class="icon ${cls}"><use href="#${id}"/></svg>`;

// 示例项目。替换 title、summary、detail 和 url，可放相对路径或 https 链接。
const works = [
  { category:'电机控制', title:'电机里的旋转磁场', tag:'FOC · PMSM', image:'motor',
    summary:'从三相电流出发，画出转子眼中的磁场。',
    detail:'把三相绕组的电流投影到同一个平面，三支箭头合成一支旋转的矢量。再让坐标轴跟着转子走，就能看清 d 轴和 q 轴上的分量。这份学习笔记从图形直觉讲到 Clarke 和 Park 变换。', url:'' },
  { category:'电力电子', title:'桌面的恒流电源', tag:'BUCK-BOOST · LM5175', image:'board',
    summary:'沿着电流的方向，读懂升降压电路和反馈回路。',
    detail:'一块恒流电源板可以拆成输入保护、四开关功率级、采样反馈和辅助供电几部分。这里用电感两端的电压解释升压、降压两种状态，再讨论怎样把采样电阻上的压降反馈给控制器。', url:'' },
  { category:'嵌入式', title:'全向轮小车手记', tag:'STM32 · C', image:'rover',
    summary:'让三只轮子配合，完成平移、转弯与原地旋转。',
    detail:'把车体的前进速度、横移速度和角速度换算成三台电机的目标转速，再用编码器读出实际转速。调试时先分开观察每个轮子的正方向，最后组合出小车的完整运动。', url:'' }
];
const colors = {banana:'柠檬黄',rose:'樱花粉',mint:'薄荷绿',blue:'晴空蓝'};
// 初始示例便签，可将数组清空。
const samples = [
  {words:'这条路没有终点。\n坐下来，看一会儿云吧。',author:'小镇广播',color:'banana'},
  {words:'我会蹦起来！\n来名片上戳戳我。',author:'小绿',color:'mint'},
  {words:'今日份好天气，适合出门，也适合调通第一行代码。',author:'Su shawn',color:'blue'},
  {words:'想把回家的晚霞\n夹进明天的书里。',author:'公路日记',color:'rose'}
];
const storageKey = 'subsite.town.v1';
let posts = [], toastTimer;
function storageWarning(){
  $('#storage-info').textContent = '浏览器无法保存，本次新内容仅在当前页面可见。';
}
try {
  const data = JSON.parse(localStorage.getItem(storageKey) || '{}');
  if (Array.isArray(data.posts)) posts=data.posts.filter(n=>n && typeof n.words==='string' && Object.hasOwn(colors,n.color));
} catch { storageWarning(); }
function persist(){
  try { localStorage.setItem(storageKey, JSON.stringify({posts})); }
  catch { storageWarning(); }
}
function notify(text){
  const toast = $('.toast');
  clearTimeout(toastTimer);
  toast.textContent = text;
  toast.classList.add('visible');
  toastTimer=setTimeout(()=>toast.classList.remove('visible'),2600);
}
// 每次点击独立生成一组错落的拟声词，连续点击只重播字标自身的脉冲。
const trigger=$('.title-trigger'), effects=$('.effects');
const glyphs=[
  [93,30,14,12], [9,81,12,-16], [106,16,17,20],
  [-5,98,16,-12], [110,45,10,9], [15,104,9,-6]
];
let pulse;
trigger.addEventListener('click',()=>{
  if(motion.matches)return;
  pulse?.cancel();
  pulse=trigger.animate([
    {transform:'none'}, {transform:'scale(.96) rotate(-1deg)'},
    {transform:'scale(1.06) rotate(1.5deg)'}, {transform:'translateX(-3px) scale(1.02)'},
    {transform:'translateX(2px) rotate(-.6deg)'}, {transform:'none'}
  ],{duration:350,easing:'ease-out'});
  const count=4+Math.floor(Math.random()*3);
  for(const [i,[x,y,size,tilt]] of glyphs.slice(0,count).entries()){
    const glyph=document.createElement('span');
    glyph.className='glyph';
    glyph.style.left=(x+Math.random()*4-2)+'%';
    glyph.style.top=(y+Math.random()*6-3)+'%';
    glyph.style.width=size+'%';
    glyph.style.setProperty('--tilt',tilt+'deg');
    glyph.style.animationDelay=(i*68)+'ms';
    glyph.innerHTML='<svg viewBox="0 0 120 120"><use href="#rumble" width="120" height="120"/></svg>';
    const remove=()=>glyph.remove();
    glyph.addEventListener('animationend',remove,{once:true});
    glyph.addEventListener('animationcancel',remove,{once:true});
    effects.append(glyph);
  }
});
motion.addEventListener('change',()=>{
  if(!motion.matches)return;
  pulse?.cancel();
  effects.replaceChildren();
  $('.avatar img').getAnimations().forEach(animation=>animation.cancel());
});

// 3D 翻面只允许当前面接受键盘或触摸操作。
const card = $('.id-card');
$$('[data-turn]').forEach(btn=>btn.addEventListener('click',event=>{
  const turned=card.classList.toggle('turned');
  const sides=[$('.front'),$('.back')];
  const next=sides[Number(turned)];
  for(const face of sides){
    face.inert=face!==next;
    face.setAttribute('aria-hidden',String(face!==next));
  }
  if(event.detail===0) next.querySelector('button').focus({preventScroll:true});
}));
$('.avatar').addEventListener('click',()=>{
  if(!motion.matches) $('.avatar img').animate([
    {transform:'scale(1.08,.87)'},{transform:'translateY(-20%) rotate(-9deg)'},
    {transform:'translateY(-5%) rotate(5deg)'},{transform:'none'}
  ],{duration:560,easing:'ease-out'});
  notify('小绿和你打了个招呼！');
});

const dialog=$('dialog');
function display(content){
  $('#detail').innerHTML=content;
  dialog.showModal();
  dialog.scrollTop=0;
}
$('.dismiss').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
});
$('.contact').onclick=()=>display(`<div class="detail-body contact-body">
  <div class="eyebrow">SU SHAWN · CONTACT</div>
  <h2 id="dialog-title">联系我</h2>
  <p>邮箱 ${$('.id-card a[href^="mailto:"]').outerHTML}</p>
  <p>GitHub <a href="${$('.github').href}" target="_blank" rel="noopener noreferrer">前往个人主页 ↗</a></p>
  <!-- 微信或其他社交账号：把下方“暂未公开”替换为真实账号。 -->
  <p>微信 <span>暂未公开</span></p>
</div>`);

function cover(work){return `<img class="cover" src="assets/${work.image}.svg" alt="" width="460" height="295">`;}
function renderWorks(category){
  $$('.filters button').forEach(button=>button.setAttribute('aria-pressed',String(button.textContent===category)));
  const grid=$('.projects');
  grid.replaceChildren();
  for(const w of works){
    if(category!=='全部' && category!==w.category)continue;
    const button=document.createElement('button');
    button.className='project panel';
    button.setAttribute('aria-haspopup','dialog');
    button.innerHTML=cover(w)+`<span class="info"><small>${w.tag}</small><strong>${w.title}${icon('arrow','ne')}</strong><em>${w.summary}</em></span>`;
    button.onclick=()=>display(cover(w)+`<div class="detail-body"><div class="eyebrow">${w.tag}</div><h2 id="dialog-title">${w.title}</h2>
      <p>${w.detail}</p>${w.url?`<a href="${w.url}" rel="noopener noreferrer" target="_blank">查看项目 ↗</a>`:''}</div>`);
    grid.append(button);
  }
}
for(const name of new Set(['全部',...works.map(w=>w.category)])){
  const button=document.createElement('button');
  button.textContent=name;
  button.onclick=()=>renderWorks(name);
  $('.filters').append(button);
}
renderWorks('全部');

// 留言按纯文本渲染，避免把访客输入当作 HTML 执行。
const words=$('#words'),author=$('#author');
function updateLength(){
  words.setCustomValidity('');
  $('#length').textContent=words.value.length+' / 140';
}
words.addEventListener('input',updateLength);
for(const [color,name] of Object.entries(colors)){
  const radio=document.createElement('input');
  radio.type='radio';radio.name='color';radio.value=color;
  radio.title=name;radio.setAttribute('aria-label',name);
  radio.style.setProperty('--swatch',`var(--${color})`);
  radio.checked=color==='banana';
  radio.onchange=()=>words.style.setProperty('--note',`var(--${color})`);
  $('fieldset').append(radio);
}
function addNote(data,i,first=false){
  const note=document.createElement('article');
  note.className='note';
  note.style.setProperty('--note',`var(--${data.color})`);
  note.style.setProperty('--tilt',[-2.6,2.4,1.2,-1.8][i%4]+'deg');
  const text=document.createElement('p'),by=document.createElement('div'),date=document.createElement('time');
  text.textContent=data.words;
  by.textContent='— '+data.author;
  date.textContent=data.date || '';
  by.append(date);note.append(text,by);
  if(first) $('.notes').prepend(note);
  else $('.notes').append(note);
  return note;
}
[...posts,...samples].forEach((n,i)=>addNote(n,i));
$('#composer').onsubmit=e=>{
  e.preventDefault();
  const text=words.value.trim();
  if(!text){words.setCustomValidity('写点什么再贴上去吧。');words.reportValidity();return;}
  const data={words:text,author:author.value.trim()||'路过的旅人',color:$('input[name=color]:checked').value,
    date:new Date().toLocaleDateString('zh-CN',{month:'2-digit',day:'2-digit'})};
  posts.unshift(data);
  const note=addNote(data,posts.length,true);
  words.value='';updateLength();
  persist();
  notify('纸条贴好啦！');
  if(note.getBoundingClientRect().bottom>innerHeight)note.scrollIntoView({block:'center'});
};

// 原画 2720×1530。按照实际缩放和居中裁切映射底边，再用三次曲线接到竖直路段。
const hero=$('.hero'),sky=$('.sky'),scene=$('.landscape'),junction=$('.junction');
function drawRoad(){
  const scale=scene.getBoundingClientRect().width/hero.clientWidth;
  const x=n=>1360+(n-1360)*scale;
  // 将原图底边切线换算到 SVG 坐标。窄屏右侧先略向外，再平缓收拢。
  const rise=junction.getBoundingClientRect().height*2720/hero.clientWidth*.23;
  function curve(origin,end){
    const slope=origin<1200?-1.72:origin>1800?1.9:-.55;
    const distance=(end-x(origin))*Math.sign(slope);
    const travel=Math.min(Math.abs(slope)*rise,Math.max(48,distance*.86));
    return [x(origin), x(origin)+Math.sign(slope)*travel];
  }
  function band(a,b,c,d,color){
    const [l,p]=curve(a,c), [r,q]=curve(b,d);
    return `<path fill="${color}" d="M${l} 0 C${p} 133 ${c} 286 ${c} 580 H${d} C${d} 286 ${q} 133 ${r} 0Z"/>`;
  }
  const curb=['#403934','#d9c3b9','#716b67','#3d3936'];
  const edge=(start,end)=>curb.map((color,i)=>band(start[i],start[i+1],end[i],end[i+1],color)).join('');
  const rail=(a,b,side)=>band(a+side*15,a+side*30,b+side*15,b+side*36,'#87663f88')
    +band(a-8,a+8,b-11,b+11,'#393135')+band(a-4,a+4,b-6,b+6,'#f1e3cd');
  junction.innerHTML=`<defs>
    <linearGradient id="light" gradientUnits="userSpaceOnUse" x1="${x(900)}" x2="${x(2160)}">
      <stop stop-color="#aad98f"/><stop offset=".24" stop-color="#b7df97"/>
      <stop offset=".43" stop-color="#b6dc96"/><stop offset=".61" stop-color="#bbdf9c"/>
      <stop offset=".82" stop-color="#b3dc94"/><stop offset="1" stop-color="#a7d88d"/>
    </linearGradient>
    <linearGradient id="fade" x2="0" y2="1"><stop stop-color="white"/><stop offset=".91" stop-color="white" stop-opacity="0"/></linearGradient>
    <mask id="shade"><rect width="2720" height="580" fill="url(#fade)"/></mask>
    <linearGradient id="sand" x2="0" y2="1"><stop stop-color="#c1a56f"/><stop offset="1" stop-color="var(--paving)"/></linearGradient>
  </defs>
  <rect width="2720" height="580" fill="url(#sand)"/>
  ${band(900,2168,277,2443,'var(--road)')}
  <g mask="url(#shade)">${band(900,2168,277,2443,'url(#light)')}</g>
  ${edge([843,849,876,899,906],[221,227,249,275,280])}
  ${edge([2229,2223,2193,2166,2159],[2499,2493,2471,2445,2440])}
  ${band(1440,1461,1347.76,1372.24,'var(--line)')}
  <g fill="none">
    <path stroke="#57554a" stroke-width="3" opacity=".39" d="M14 361l250-2m2420-4 48 3M700 112l301 2m784 55 380-2M550 324l235-3m1020 95 289 3M965 441l491-2M1844 63h50"/>
  </g>
  ${rail(761,114,1)}${rail(2290,2606,-1)}`;
}
const roadSize=new ResizeObserver(drawRoad);
[scene,hero,junction].forEach(element=>roadSize.observe(element));
drawRoad();
let queued=false;
function sync(){
  queued=false;
  sky.style.setProperty('--drift',motion.matches?'0px':Math.min(scrollY*.09,48)+'px');
  const current=['social','projects','experience'].find(id=>
    $('#'+id).getBoundingClientRect().top<Math.max(106,innerHeight*.36) ||
    scrollY+innerHeight>=document.documentElement.scrollHeight-2);
  for(const a of $$('nav a')){
    if(a.hash==='#'+current)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(sync);}}
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',schedule);
motion.addEventListener('change',schedule);
sync();
