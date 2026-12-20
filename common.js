'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

document.body.insertAdjacentHTML('beforeend', `
  <dialog aria-labelledby="dialog-title" class="panel">
    <button aria-label="关闭" class="dismiss">×</button>
    <div id="detail"></div>
  </dialog>
  <div role="status" class="toast"></div>`);

let toastTimer;
function notify(text){
  const toast = $('.toast');
  clearTimeout(toastTimer);
  toast.textContent = text;
  toast.classList.add('visible');
  toastTimer=setTimeout(()=>toast.classList.remove('visible'),2600);
}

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
  <p>邮箱 <a href="mailto:sushawn7@gmail.com">sushawn7@gmail.com ↗</a></p>
  <p>GitHub <a href="${$('.github').href}" target="_blank" rel="noopener noreferrer">前往个人主页 ↗</a></p>
  <!-- 微信或其他社交账号：把下方“暂未公开”替换为真实账号。 -->
  <p>微信 <span>暂未公开</span></p>
</div>`);
