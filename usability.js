/* Design B: presentation and interaction improvements. Same mock exam and grading rules. */
(function () {
  'use strict';
  const App = window.App, D = window.DATA, A = App.act;
  const S = () => App.state, t = App.t, esc = App.esc;
  const tr = (en, de) => S().lang === 'de' ? de : en;
  const $ = (q, root = document) => root.querySelector(q);
  const all = (q, root = document) => Array.from(root.querySelectorAll(q));
  function insert(el, pos, html) { if (el) el.insertAdjacentHTML(pos, html); }
  function note(el, text, id) {
    insert(el, 'beforebegin', '<p class="ux-note"'+(id ? ' id="'+id+'"' : '')+'>'+esc(text)+'</p>');
    if (id && el) el.setAttribute('aria-describedby', id);
  }
  const countPending = () => D.exam.questions.reduce((n, q, i) =>
    n + Object.keys(q.conf).filter(k => !S().verify.resolved[i+':'+k]).length +
    Number(!!q.decimal && !S().verify.resolved[i+':dec']), 0);
  function flow() {
    const s = S();
    const stage = s.released ? 4 : s.grade.confirmed ? 3 : s.exam.status === 'verified' ? 2 : s.exam.status === 'sent' ? 1 : 0;
    const names = [tr('Submit exam','Prüfung senden'),tr('Verify text','Text prüfen'),tr('Review grades','Noten prüfen'),tr('Release feedback','Feedback freigeben'),tr('Results ready','Ergebnis bereit')];
    return '<section class="ux-flow" aria-label="'+tr('Assessment progress','Prüfungsfortschritt')+'"><ol>'+names.map((n,i) =>
      '<li class="'+(i<stage?'complete':i===stage?'current':'')+'"'+(i===stage?' aria-current="step"':'')+'><span aria-hidden="true">'+(i<stage?'✓':i+1)+'</span><b>'+esc(n)+'</b></li>').join('')+'</ol></section>';
  }
  function checklist(items) {
    return '<ul class="ux-checklist">'+items.map(([ok,label])=>'<li class="'+(ok?'complete':'pending')+'"><span aria-hidden="true">'+(ok?'✓':'○')+'</span>'+esc(label)+'<small>'+tr(ok?'Done':'Pending',ok?'Erledigt':'Offen')+'</small></li>').join('')+'</ul>';
  }
  let lastRoute, focusInfo;
  App.beforeRender = r => {
    const el = document.activeElement;
    focusInfo = r === lastRoute && el && el.closest && el.closest('#app') ?
      {id:el.id, tag:el.tagName, attrs:Array.from(el.attributes).filter(a=>a.name.startsWith('data-') || a.name==='href').map(a=>[a.name,a.value])} : null;
  };
  App.enhance = r => {
    const s = S(), main = $('#main'), heading = $('h1');
    document.body.classList.add('design-b');
    if (heading) document.title = heading.textContent.trim()+' | LernStar';
    if (main) {
      main.tabIndex = -1;
      insert($('#app'),'afterbegin','<a class="ux-skip" href="#main">'+tr('Skip to content','Zum Inhalt')+'</a>');
      $('.ux-skip').addEventListener('click',e=>{e.preventDefault();main.focus();main.scrollIntoView({block:'start'});});
    }
    all('.side a.on').forEach(el=>el.setAttribute('aria-current','page'));
    all('.seg button,.seg2 button,.bigseg button,.langsw button,.tabs button,.qchip,.choice,.chips button').forEach(el=>el.setAttribute('aria-pressed',String(el.classList.contains('on'))));
    all('.stepper li.on').forEach(el=>el.setAttribute('aria-current','step'));
    all('[data-act="prevQ"],[data-act="nextQ"]').forEach(el=>el.setAttribute('aria-label',el.dataset.act==='prevQ'?tr('Previous question','Vorherige Frage'):tr('Next question','Nächste Frage')));
    if (r.startsWith('s/') && r !== 's/login') {
      const links = [['home',t('back.home'),'home'],['send',t('s.tile.send'),'camera'],['results',t('s.tile.results'),'star'],['practice',t('s.tile.practice'),'target'],['progress',t('s.tile.progress'),'bars']];
      insert(main,'afterbegin','<nav class="ux-student-nav" aria-label="'+tr('Student menu','Schülermenü')+'">'+links.map(([path,label,icon])=>'<a href="#/s/'+path+'"'+(r==='s/'+path?' aria-current="page"':'')+'>'+App.icon(icon,20)+'<span>'+esc(label)+'</span></a>').join('')+'</nav>');
    }
    if (['s/home','s/results','t/dashboard','t/verify','t/confirm','t/review'].includes(r) && main) {
      const anchor = $('.titlebar',main) || $('h1',main);
      insert(anchor,'afterend',flow());
    }
    if (r==='s/send' && s.exam.status==='notsent') {
      if (s.sendStep===2) {
        const pages=s.exam.pages, blur=pages.some(p=>p.blurry);
        const next=$('[data-act="step"][data-n="3"]');
        note(next,!pages.length?tr('Add at least one page to continue.','Füge mindestens eine Seite hinzu.') : blur?tr('Retake the blurry page before continuing.','Fotografiere die unscharfe Seite erneut.') : tr('All pages are clear. You can continue.','Alle Seiten sind klar. Du kannst fortfahren.'),'upload-status');
        all('.pages .page:not(.add)').forEach((el,i)=>insert(el,'beforeend','<button class="ux-text-btn" data-act="uxRemovePage" data-i="'+i+'" aria-label="'+tr('Remove page','Seite entfernen')+' '+(i+1)+'">'+tr('Remove','Entfernen')+'</button>'));
        const shot=$('[data-act="shot"]'), input=$('[data-in="studentFile"]');
        if (pages.length>=6) { if(shot) shot.disabled=true; if(input) input.disabled=true; note($('.pages'),tr('6 of 6 pages added. Remove a page to add another.','6 von 6 Seiten hinzugefügt. Entferne eine Seite.')); }
        if(input){const label=input.closest('label'); if(label){label.tabIndex=input.disabled?-1:0; label.setAttribute('role','button');label.setAttribute('aria-disabled',String(input.disabled)); label.addEventListener('keydown',e=>{if(!input.disabled && (e.key==='Enter'||e.key===' ')){e.preventDefault();input.click();}});}}
      }
    }
    if (r==='t/verify' && s.exam.status==='sent') {
      const n=countPending(), foot=$('.footbar'), btn=$('[data-act="verified"]');
      const ready=n===0 && !s.exam.rescanPending;
      if(btn){btn.disabled=!ready; btn.setAttribute('aria-describedby','verify-ready');}
      insert(foot,'beforebegin','<section class="ux-status" id="verify-ready" role="status"><strong>'+tr('Verification readiness','Prüfstatus')+'</strong><span>'+esc(s.exam.rescanPending?tr('Waiting for a new scan.','Warten auf einen neuen Scan.'):n?tr(n+' unresolved checks. Use Next uncertain to review them.',n+' offene Prüfungen. Nutze „Nächste unsichere Stelle“.'):tr('All flagged items checked. Ready for grading.','Alle markierten Stellen geprüft. Bereit zur Bewertung.'))+'</span></section>');
      all('.qchip').forEach(el=>{const i=Number(el.dataset.i),q=D.exam.questions[i]; if(!q)return;const pending=Object.keys(q.conf).some(k=>!s.verify.resolved[i+':'+k]) || (q.decimal&&!s.verify.resolved[i+':dec']);el.setAttribute('aria-label',tr('Question','Frage')+' '+(i+1)+' — '+tr(pending?'Needs review':'No outstanding flags',pending?'Prüfung nötig':'Keine offenen Markierungen'));});
    }
    if (r==='t/confirm' && $('.grade')) {
      const headers=all('.grade th').map(el=>el.textContent.trim());
      all('.grade tbody tr').forEach(row=>all('td',row).forEach((cell,i)=>cell.dataset.label=headers[i]||''));
      note($('.grade').closest('.tablewrap'),tr('Review each marking step. Your total updates as you change a mark.','Prüfe jeden Bewertungsschritt. Die Summe aktualisiert sich bei Änderungen.'));
    }
    if (r==='t/review' && $('.fbcard')) {
      const b=$('[data-act="release"]');
      const checks=[[s.grade.confirmed,tr('Grades confirmed','Noten bestätigt')],[s.review.gap!==null,tr('Learning gap decided','Lernlücke entschieden')],[s.review.flag!==null,tr('Support flag decided','Förderhinweis entschieden')],[!s.exam.rescanPending,tr('No pending rescan','Kein neuer Scan ausstehend')]];
      if(b){insert(b,'beforebegin','<div class="ux-release-check" id="release-check"><strong>'+tr('Before releasing','Vor der Freigabe')+'</strong>'+checklist(checks)+'</div>');b.disabled=!checks.every(([ok])=>ok);b.setAttribute('aria-describedby','release-check');}
    }
    if(r==='p/home' && main) {
      const h=$('h1',main); insert(h,'afterend','<div class="ux-status" role="status"><strong>'+tr('Sharing status','Freigabestatus')+'</strong><span>'+esc(s.released&&s.review.toParent?tr('The teacher has shared this exam result.','Die Lehrkraft hat dieses Ergebnis freigegeben.'):tr('No shared result for the current exam yet.','Noch kein freigegebenes Ergebnis für diese Prüfung.'))+'</span></div>');
    }
    if(r==='t/dashboard'||r==='t/queue') {
      all('table.q tbody tr.live').forEach(el=>{if(el.cells[0])insert(el.cells[0],'beforeend','<span class="ux-live">'+tr('Current exam','Aktuelle Prüfung')+'</span>');});
      if(r==='t/queue' && !$('.q tbody tr')){note($('.t-main .card:last-child'),tr('No matching exams. Change the filters to see more.','Keine passenden Prüfungen. Ändere die Filter.'));}
    }
    if(lastRoute!==undefined && lastRoute!==r && heading && !r.startsWith('w/')) {heading.tabIndex=-1;heading.focus({preventScroll:true});}
    else if(focusInfo && (!document.activeElement || document.activeElement===document.body)) {
      const f=focusInfo.id?document.getElementById(focusInfo.id):focusInfo.attrs.length?all(focusInfo.tag.toLowerCase()).find(el=>focusInfo.attrs.every(([k,v])=>el.getAttribute(k)===v)):null;
      if(f&&!f.disabled)f.focus({preventScroll:true});
    }
    lastRoute=r;
  };
  A.uxRemovePage = el => { const s=S(),i=Number(el.dataset.i);if(s.exam.status==='notsent'&&s.sendStep===2&&s.exam.pages[i]){s.exam.pages.splice(i,1);App.rerender();} };
  const reset=A.reset; A.reset=el=>{if(window.confirm(tr('Reset this demo? Your current progress will be cleared.','Demo zurücksetzen? Dein Fortschritt wird gelöscht.')))reset(el);};
  const accept=A.acceptAll; A.acceptAll=el=>{if(App.steps().every((steps,i)=>steps.every((value,j)=>value===D.exam.questions[i].steps[j].ai))||window.confirm(tr('Replace your marking changes with the AI suggestions?','Deine Bewertungsänderungen durch KI-Vorschläge ersetzen?')))accept(el);};
  const qfilter=A.qfilter; A.qfilter=el=>{qfilter(el);App.go('t/queue');};
  const send=A.send; A.send=el=>{const s=S();if(s.exam.status==='notsent'&&s.exam.pages.length>0&&!s.exam.pages.some(p=>p.blurry))send(el);};
})();