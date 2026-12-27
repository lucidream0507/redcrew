/* 수강권 알림 (2026-12-27): 수강권이 들어오면 위쪽에 배너가 뜨고, '알림' 버튼으로 다시 볼 수 있어요.
   index.html, mypage.html 이 함께 써요. '확인'을 누르면 서버에 회원별로 기억해서, 새 수강권이 들어올 때까지 배너가 뜨지 않아요. */
(function(){
  var KEY='redcrew_news_seen', mem=[], list=[], tell=null, btn, num, bar, txt, panel, open=false;
  function seen(){ try{ var a=JSON.parse(localStorage.getItem(KEY)||'[]'); return Array.isArray(a)?a.concat(mem):mem; }catch(e){ return mem; } }
  function unread(){ var s=seen(); return list.filter(function(n){ return !n.seen && s.indexOf(n.key)<0; }); }
  function markRead(){
    var s=seen(), u=unread();
    if(u.length && tell) tell(u[0].key);   // 목록은 새것부터라 맨 앞이 가장 새 수강권이에요
    list.forEach(function(n){ if(s.indexOf(n.key)<0){ s=s.concat(n.key); mem.push(n.key); } });
    try{ localStorage.setItem(KEY,JSON.stringify(s.slice(-60))); }catch(e){}
  }
  function el(t,c,x){ var e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; }
  function say(n){ var d=/^\d{4}-(\d\d)-(\d\d)$/.exec(n.pay||''); return (d?(+d[1])+'월 '+(+d[2])+'일에 결제하신 ':'')+what(n); }
  function what(n){ return /회권$/.test(n.product) ? n.product+'이 등록됐어요' : (n.product==='직접 입력'?'수강 횟수':n.product)+' '+n.count+'회가 등록됐어요'; }
  function build(){
    var head=document.querySelector('header.bar'), box=head.querySelector('.in').lastElementChild, st=el('style');
    st.textContent='.newsbtn{gap:6px}.newsnum{display:inline-block;min-width:20px;padding:0 5px;border-radius:10px;background:var(--point);color:#fff;font-size:13px;line-height:20px;text-align:center}'
      +'.newsbar{background:var(--point);color:#fff}.newsbar .nin{display:flex;align-items:center;gap:6px 14px;flex-wrap:wrap;max-width:1200px;margin:0 auto;padding:10px 16px;font-size:16px;line-height:1.5}'
      +'.newsbar p{margin:0;flex:1 1 220px;font-weight:700}.newsbar a,.newsbar button,.newspanel button{font:inherit;font-weight:700;display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border:1px solid #fff;background:transparent;color:#fff;text-decoration:none;cursor:pointer}'
      +'.newspanel{position:absolute;top:100%;right:max(12px,calc((100% - 1200px)/2 + 16px));width:min(360px,calc(100% - 24px));max-height:70vh;overflow:auto;background:#111;border:1px solid #fff;padding:16px;color:#fff}'
      +'.newspanel h2{font-size:18px;margin:0 0 6px}.newspanel ul{list-style:none;margin:0 0 12px;padding:0}.newspanel li{padding:10px 0;border-bottom:1px solid var(--line-soft)}.newspanel li b{display:block;font-weight:700}.newspanel small,.newspanel p{color:var(--muted);font-size:14px;margin:0 0 10px}'
      +'@media(max-width:560px){.newsbar p{flex-basis:100%}}'
      +'header.bar:has(+ .menu:not([hidden])) .newsbar,header.bar:has(+ .menu:not([hidden])) .newspanel{display:none}';
    document.head.appendChild(st);
    btn=el('button','mini newsbtn','알림'); btn.type='button'; btn.setAttribute('aria-expanded','false'); num=el('span','newsnum'); btn.appendChild(num); box.insertBefore(btn,box.firstChild);
    bar=el('div','newsbar'); var i=el('div','nin'); txt=el('p'); txt.setAttribute('role','status');
    var go=el('a',null,'수업 고르기'), x=el('button',null,'확인'); go.href='index.html#recruit'; x.type='button';
    if(document.getElementById('recruit')) go.href='#recruit';
    [txt,go,x].forEach(function(n){ i.appendChild(n); }); bar.appendChild(i); head.appendChild(bar);
    panel=el('div','newspanel'); panel.hidden=true; panel.setAttribute('role','region'); panel.setAttribute('aria-label','알림'); head.appendChild(panel);
    go.addEventListener('click',function(){ markRead(); draw(); });
    x.addEventListener('click',function(){ markRead(); draw(); btn.focus(); });
    btn.addEventListener('click',function(){ toggle(!open); });
    document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&open){ toggle(false); btn.focus(); } });
    document.addEventListener('click',function(e){ if(open && !panel.contains(e.target) && !btn.contains(e.target)) toggle(false); });
  }
  function toggle(v){ open=v; if(v) markRead(); draw(); }
  function draw(){
    var u=unread(), n=u.length;
    num.textContent=n; num.hidden=!n; num.style.display=n?'':'none';
    btn.setAttribute('aria-label',n?'알림, 새 소식 '+n+'개':'알림'); btn.setAttribute('aria-expanded',String(open));
    bar.hidden=!n; bar.style.display=n?'':'none';
    if(n) txt.textContent='🎉 '+say(u[0])+(n>1?' (외 '+(n-1)+'건)':'')+'.';
    panel.hidden=!open; panel.style.display=open?'':'none'; panel.textContent='';
    if(!open) return;
    panel.appendChild(el('h2',null,'알림'));
    if(!list.length) panel.appendChild(el('p',null,'새로운 알림이 없어요.'));
    else { var ul=el('ul'); list.forEach(function(x){ var li=el('li'); li.appendChild(el('b',null,say(x))); li.appendChild(el('small',null,'등록일 '+x.date)); ul.appendChild(li); }); panel.appendChild(ul); panel.appendChild(el('p',null,'최근 30일 동안의 알림이에요.')); }
    var c=el('button',null,'닫기'); c.type='button'; c.addEventListener('click',function(e){ e.stopPropagation(); toggle(false); btn.focus(); }); panel.appendChild(c);
  }
  // news: 서버가 준 목록. 로그인하지 않았거나 서버가 아직 예전 것이면 아무것도 보이지 않아요
  window.RCNews={ set:function(news,onSeen){
    if(!Array.isArray(news)){ if(btn){ list=[]; open=false; draw(); btn.style.display='none'; } return; }
    if(!btn) build(); btn.style.display=''; list=news; tell=onSeen||null; draw();
  } };
})();