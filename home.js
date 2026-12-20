'use strict';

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
introDone.then(floatIn);
// 悬停暂停微风，用一次逆变换让卡片回到原有的水平悬浮位置。
$('.arrival').addEventListener('pointerenter',()=>{
  if(!matchMedia('(hover:hover)').matches)return;
  const matrix=getComputedStyle($('.breeze')).transform;
  const inverse=matrix==='none' ? '' : new DOMMatrix(matrix).inverse().toString();
  $('.hold').style.setProperty('--level',inverse+' translateY(-7px)');
});

// 每次点击独立生成一组错落的拟声词，连续点击只重播字标自身的脉冲。
const trigger=$('.title-trigger'), effects=$('.effects');
const glyphs=[
  [93,30,14,12], [9,81,12,-16], [106,16,17,20],
  [-5,98,16,-12], [110,45,10,9], [15,104,9,-6]
];
let pulse;
$('.brand').addEventListener('click', () => trigger.click());
trigger.addEventListener('click',()=>{
  if(motion.matches)return notify('ゴゴゴ');
  pulse?.cancel();
  pulse=trigger.animate([
    {transform:'none'}, {transform:'scale(.96) rotate(-1deg)'},
    {transform:'scale(1.06) rotate(1.5deg)'}, {transform:'translateX(-3px) scale(1.02)'},
    {transform:'translateX(2px) rotate(-.6deg)'}, {transform:'none'}
  ],{duration:350,easing:'ease-out'});
  effects.replaceChildren();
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
// 仅在尺寸变化时测量路口和站牌，滚动帧只读取滚动位置。
const stops=$$('.stop'), navLinks=$$('.navbar nav a');
const sections=stops.map(stop=>({stop,href:stop.querySelector('a').href}));
let queued=false, endY=Infinity, current, previousDrift;
const roadSize=new ResizeObserver(entries=>{
  if(entries.some(({target})=>target===scene || target===hero || target===junction))drawRoad();
  measure();
});
[scene,hero,junction,$('.route'),...stops].forEach(element=>roadSize.observe(element));
function measure(){
  const offset=scrollY-innerHeight*.4;
  for(const section of sections)section.start=section.stop.getBoundingClientRect().top+offset;
  endY=document.documentElement.scrollHeight-innerHeight-2;
  schedule();
}
function sync(){
  queued=false;
  const y=scrollY, drift=motion.matches?0:Math.min(y*.09,48);
  if(drift!==previousDrift){
    sky.style.transform=`translate3d(0,${drift}px,0)`;
    previousDrift=drift;
  }
  // 滚动仅改变下划线，导航本身始终指向独立页面。
  const active=y>=endY?sections.at(-1):sections.findLast(section=>section.start<y);
  if(active===current)return;
  current=active;
  for(const link of navLinks)link.classList.toggle('in-view',link.href===active?.href);
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(sync);}}
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',measure);
motion.addEventListener('change',schedule);
