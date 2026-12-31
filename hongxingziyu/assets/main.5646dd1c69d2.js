
(function(){
  "use strict";

  /* ---------- 移动端导航折叠 ---------- */
  var navToggle = document.getElementById('navToggle');
  var siteNav = document.getElementById('siteNav');
  navToggle.addEventListener('click', function(){
    var expanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!expanded));
    siteNav.classList.toggle('open', !expanded);
  });
  siteNav.addEventListener('click', function(e){
    if(e.target.tagName === 'A' && window.innerWidth < 768){
      siteNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded','false');
    }
  });

  /* ---------- 搜索 + 标签筛选 ---------- */
  var cards = Array.prototype.slice.call(document.querySelectorAll('#cardGrid .card'));
  var searchInput = document.getElementById('searchInput');
  var searchBtn = document.getElementById('searchBtn');
  var tagRow = document.getElementById('tagRow');
  var resultCount = document.getElementById('resultCount');
  var emptyState = document.getElementById('emptyState');
  var currentTag = '全部';

  function normalize(str){
    return (str || '').toLowerCase().replace(/\s+/g,'');
  }

  function applyFilter(){
    var q = normalize(searchInput.value);
    var shown = 0;
    cards.forEach(function(card){
      var tags = (card.getAttribute('data-tags') || '').split(' ');
      var text = normalize(card.textContent + ' ' + (card.getAttribute('data-keywords') || ''));
      var tagOk = currentTag === '全部' || tags.indexOf(currentTag) !== -1;
      var textOk = q === '' || text.indexOf(q) !== -1;
      var ok = tagOk && textOk;
      card.style.display = ok ? '' : 'none';
      if(ok) shown++;
    });
    resultCount.textContent = '共 ' + shown + ' 个条目';
    emptyState.classList.toggle('show', shown === 0);
  }

  searchInput.addEventListener('input', applyFilter);
  searchBtn.addEventListener('click', function(){
    applyFilter();
    showToast('已按“' + (searchInput.value.trim() || '全部') + '”筛选');
  });
  searchInput.addEventListener('keydown', function(e){
    if(e.key === 'Enter'){ e.preventDefault(); applyFilter(); }
  });

  tagRow.addEventListener('click', function(e){
    var btn = e.target.closest('button.tag');
    if(!btn) return;
    currentTag = btn.getAttribute('data-tag');
    Array.prototype.forEach.call(tagRow.querySelectorAll('button.tag'), function(b){
      b.setAttribute('aria-pressed', String(b === btn));
    });
    applyFilter();
  });

  /* ---------- 点赞 / 收藏 ---------- */
  var favState = {};
  try{
    favState = JSON.parse(localStorage.getItem('ht_fav') || '{}') || {};
  }catch(err){ favState = {}; }

  document.getElementById('cardGrid').addEventListener('click', function(e){
    var likeBtn = e.target.closest('.like-btn');
    if(likeBtn){
      var numEl = likeBtn.querySelector('.like-num');
      var current = parseInt(numEl.textContent, 10);
      var on = likeBtn.getAttribute('aria-pressed') === 'true';
      if(on){
        numEl.textContent = String(current - 1);
        likeBtn.setAttribute('aria-pressed','false');
        likeBtn.classList.remove('active');
        likeBtn.querySelector('span').textContent = '♡';
      }else{
        numEl.textContent = String(current + 1);
        likeBtn.setAttribute('aria-pressed','true');
        likeBtn.classList.add('active');
        likeBtn.querySelector('span').textContent = '♥';
        showToast('已点赞，感谢支持');
      }
      return;
    }

    var favBtn = e.target.closest('.fav-btn');
    if(favBtn){
      var key = favBtn.closest('.card').querySelector('h3').textContent.trim();
      var isFav = !!favState[key];
      if(isFav){
        delete favState[key];
        favBtn.setAttribute('aria-pressed','false');
        favBtn.classList.remove('active');
        favBtn.querySelector('span').textContent = '☆';
        favBtn.lastChild.textContent = ' 收藏';
        showToast('已取消收藏');
      }else{
        favState[key] = true;
        favBtn.setAttribute('aria-pressed','true');
        favBtn.classList.add('active');
        favBtn.querySelector('span').textContent = '★';
        favBtn.lastChild.textContent = ' 已收藏';
        showToast('已收藏到本地');
      }
      try{ localStorage.setItem('ht_fav', JSON.stringify(favState)); }catch(err){}
    }
  });

  /* 恢复收藏状态 */
  cards.forEach(function(card){
    var favBtn = card.querySelector('.fav-btn');
    if(!favBtn) return;
    var key = card.querySelector('h3').textContent.trim();
    if(favState[key]){
      favBtn.setAttribute('aria-pressed','true');
      favBtn.classList.add('active');
      favBtn.querySelector('span').textContent = '★';
      favBtn.lastChild.textContent = ' 已收藏';
    }
  });

  /* ---------- FAQ 折叠 ---------- */
  document.getElementById('faqList').addEventListener('click', function(e){
    var btn = e.target.closest('.faq-q');
    if(!btn) return;
    var panel = btn.nextElementSibling;
    var expanded = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!expanded));
    panel.classList.toggle('open', !expanded);
  });

  /* ---------- Toast ---------- */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg){
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    if(toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){
      toastEl.classList.remove('show');
    }, 1900);
  }

  /* ---------- 分享 ---------- */
  document.getElementById('shareBtn').addEventListener('click', function(){
    var link = window.location.href;
    if(navigator.share){
      navigator.share({title: document.title, url: link}).catch(function(){});
      return;
    }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(link).then(function(){
        showToast('链接已复制，可粘贴分享');
      }).catch(function(){
        showToast('分享链接：' + link);
      });
    }else{
      showToast('请复制地址栏链接进行分享');
    }
  });

  /* ---------- 回到顶部 ---------- */
  var toTop = document.getElementById('toTop');
  function onScroll(){
    if(window.scrollY > 420){ toTop.classList.add('show'); }
    else{ toTop.classList.remove('show'); }
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();
  toTop.addEventListener('click', function(){
    window.scrollTo({top:0, behavior:'smooth'});
  });

})();
