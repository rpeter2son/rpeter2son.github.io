
(function(){
  "use strict";

  /* 移动端导航折叠 */
  var navToggle = document.getElementById('navToggle');
  var mainnav = document.getElementById('mainnav');
  navToggle.addEventListener('click', function(){
    var open = mainnav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.textContent = open ? '✕ 收起' : '☰ 栏目';
  });
  mainnav.addEventListener('click', function(e){
    if(e.target.tagName === 'A' && window.innerWidth < 1024){
      mainnav.classList.remove('open');
      navToggle.setAttribute('aria-expanded','false');
      navToggle.textContent = '☰ 栏目';
    }
  });

  /* Toast */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function toast(msg){
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toastEl.classList.remove('show'); }, 2200);
  }

  /* 搜索 + 标签筛选 */
  var q = document.getElementById('q');
  var clearBtn = document.getElementById('clearBtn');
  var chips = Array.prototype.slice.call(document.querySelectorAll('#chips .chip'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('#cards .card'));
  var note = document.getElementById('note');
  var empty = document.getElementById('empty');
  var currentTag = 'all';

  function applyFilter(){
    var kw = q.value.trim().toLowerCase();
    var shown = 0;
    cards.forEach(function(card){
      var title = (card.getAttribute('data-title') || '').toLowerCase();
      var tags = (card.getAttribute('data-tags') || '');
      var text = card.textContent.toLowerCase();
      var matchKw = !kw || title.indexOf(kw) > -1 || text.indexOf(kw) > -1;
      var matchTag = currentTag === 'all' || tags.indexOf(currentTag) > -1;
      var ok = matchKw && matchTag;
      card.style.display = ok ? '' : 'none';
      if(ok) shown++;
    });
    note.innerHTML = '共 <strong>' + shown + '</strong> 条条目' +
      (kw ? '，关键词“' + q.value.trim().replace(/[<>&]/g,'') + '”' : '') +
      (currentTag !== 'all' ? '，标签“' + currentTag + '”' : '') + '。';
    empty.hidden = shown !== 0;
  }

  q.addEventListener('input', applyFilter);
  clearBtn.addEventListener('click', function(){
    q.value = '';
    currentTag = 'all';
    chips.forEach(function(c){ c.setAttribute('aria-pressed', c.dataset.tag === 'all' ? 'true' : 'false'); });
    applyFilter();
    q.focus();
    toast('已重置筛选条件');
  });
  chips.forEach(function(chip){
    chip.addEventListener('click', function(){
      currentTag = chip.dataset.tag;
      chips.forEach(function(c){ c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
      applyFilter();
    });
  });
  applyFilter();

  /* 点赞 / 收藏 */
  document.getElementById('cards').addEventListener('click', function(e){
    var btn = e.target.closest('.act');
    if(!btn) return;
    if(btn.classList.contains('like')){
      var pressed = btn.getAttribute('aria-pressed') === 'true';
      var numEl = btn.querySelector('.num');
      var n = parseInt(numEl.textContent, 10);
      numEl.textContent = pressed ? (n - 1) : (n + 1);
      btn.setAttribute('aria-pressed', pressed ? 'false' : 'true');
      toast(pressed ? '已取消点赞' : '已点赞，感谢反馈');
    } else if(btn.classList.contains('fav')){
      var on = btn.getAttribute('aria-pressed') === 'true';
      btn.setAttribute('aria-pressed', on ? 'false' : 'true');
      btn.textContent = on ? '☆ 收藏' : '★ 已收藏';
      toast(on ? '已取消收藏' : '已加入收藏夹');
    }
  });

  /* FAQ 折叠 */
  document.getElementById('faqList').addEventListener('click', function(e){
    var btn = e.target.closest('button');
    if(!btn) return;
    var qa = btn.closest('.qa');
    var expanded = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
    qa.classList.toggle('open', !expanded);
  });

  /* 订阅表单 */
  var subForm = document.getElementById('subForm');
  var email = document.getElementById('email');
  var subMsg = document.getElementById('subMsg');
  subForm.addEventListener('submit', function(e){
    e.preventDefault();
    var v = email.value.trim();
    if(!v){ subMsg.textContent = '请先填写邮箱地址。'; email.focus(); return; }
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)){
      subMsg.textContent = '邮箱格式看起来不太对，请再检查一次。';
      email.focus(); return;
    }
    subMsg.textContent = '订阅信息已记录，简报将于下月批次发送至 ' + v + '。';
    subForm.reset();
    toast('订阅成功');
  });

  /* 弹窗（线索入口） */
  var modal = document.getElementById('modal');
  var modalTitle = document.getElementById('modalTitle');
  var modalText = document.getElementById('modalText');
  var modalClose = document.getElementById('modalClose');
  function openModal(title, text){
    modalTitle.textContent = title;
    modalText.textContent = text;
    modal.classList.add('open');
    modalClose.focus();
  }
  function closeModal(){ modal.classList.remove('open'); }
  modalClose.addEventListener('click', closeModal);
  modal.addEventListener('click', function(e){
    if(e.target === modal) closeModal();
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });
  var ctaLinks = document.querySelectorAll('.cta .btn-primary');
  ctaLinks.forEach(function(a){
    a.addEventListener('click', function(e){
      e.preventDefault();
      openModal('线索提交说明', '请准备载体形态、年份线索、来源渠道与可核验照片四项材料，发送至整理组邮箱后进入待核验区，通常七个工作日内回信。');
    });
  });

  /* 回到顶部 */
  var toTop = document.getElementById('toTop');
  window.addEventListener('scroll', function(){
    toTop.classList.toggle('show', window.scrollY > 420);
  }, {passive:true});
  toTop.addEventListener('click', function(){
    window.scrollTo({top:0, behavior:'smooth'});
    document.querySelector('.logo').focus && document.querySelector('.logo').focus();
  });
})();
