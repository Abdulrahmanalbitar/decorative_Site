(function () {
  const WA = '966557257771';
  const T = window.DECO_T, IC = window.DECO_ICONS, SVC = window.DECO_SVC, S = window.DecoScene;
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  let lang = store.get('deco-lang') || 'ar';
  let mode = store.get('deco-mode') || 'light';   // the site opens white
  let svcIdx = 0;
  root.classList.add('js');

  const wa = t => 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t);
  const icon = k => '<svg class="ic" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.2">' + IC[k] + '</svg>';
  const arNum = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const PCT = [10, 25, 45, 65, 85, 100];

  function setMode(m) {
    mode = m; root.setAttribute('data-mode', m); store.set('deco-mode', m);
    $('modeIc').innerHTML = m === 'dark'
      ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'
      : '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/>';
    $('mode').setAttribute('aria-label', m === 'dark' ? T[lang].modeLight : T[lang].modeDark);
  }

  function hero(first) {
    const L = T[lang], st = $('stage'), pal = mode === 'dark' ? 'hotel' : 'classic';
    S.build($('heroR'), 'render', pal, { photo: mode === 'dark' ? 'hotel' : 'hero', big: true });
    S.build($('heroI'), 'ink', pal, { labels: L.scene });
    $('heroCap').textContent = mode === 'dark' ? L.heroCapDark : L.heroCapLight;
    if (first) {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) st.classList.add('lit');
      else setTimeout(() => st.classList.add('lit'), 1500);
    }
  }

  function showService(i, focus) {
    const L = T[lang], s = SVC[i], d = L.svc[s.k];
    svcIdx = i;
    document.querySelectorAll('#svcList button').forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; if (focus && j === i) b.focus(); });
    const box = $('svcShow');
    box.innerHTML = '<div class="pic">' + (s.mode === 'ink' ? '<div class="grid"></div>' : '') + '<svg id="svcPic" aria-hidden="true"></svg><span class="badge">' + L.badge + '</span></div>' +
      '<div><div class="kicker">' + d[1] + '</div><h3 style="margin-top:6px">' + d[0] + '</h3></div><p>' + d[2] + '</p>' +
      '<div><div class="kicker" style="margin-bottom:10px">' + L.svcDel + '</div><ul class="del">' + d[3].map(x => '<li>' + x + '</li>').join('') + '</ul></div>' +
      '<div class="row"><a class="btn primary" target="_blank" rel="noopener" href="' + wa(L.msgs.service + d[0]) + '">' + L.svcAsk + '</a></div>';
    box.classList.remove('fade'); void box.offsetWidth; box.classList.add('fade');
    S.build($('svcPic'), s.mode, s.pal, { labels: L.scene, photo: s.photo });
  }

  function render() {
    const L = T[lang];
    root.lang = lang; root.dir = L.dir;
    document.querySelectorAll('[data-t]').forEach(e => { const v = L[e.dataset.t]; if (typeof v === 'string') e.textContent = v; });
    document.querySelectorAll('[data-t-html]').forEach(e => { e.innerHTML = L[e.dataset.tHtml]; });
    $('lang').textContent = L.langBtn;
    $('baRange').setAttribute('aria-label', L.baRange);
    document.querySelectorAll('a.wa').forEach(a => a.href = wa(L.msgs[a.dataset.msg] || L.msgs.consult));
    $('ticker').innerHTML = [...L.ticker, ...L.ticker].map(s => '<span>' + s + '</span>').join('');
    $('story').innerHTML = L.story.map(p => '<p>' + p + '</p>').join('');
    $('values').innerHTML = L.values.map(v => '<div class="value rv in">' + icon(v[0]) + '<h3>' + v[1] + '</h3><p>' + v[2] + '</p></div>').join('');
    $('sectors').innerHTML = '<span class="lbl">' + L.sectorsL + '</span>' + L.sectors.map(s => '<span class="s">' + s + '</span>').join('');
    $('svcList').innerHTML = SVC.map((s, i) => '<li role="presentation"><button type="button" role="tab" data-i="' + i + '">' + icon(s.k) + '<span class="t">' + L.svc[s.k][0] + '</span><svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></li>').join('');
    showService(svcIdx);
    $('steps').innerHTML = L.steps.map((s, i) => '<li><div class="track"><i style="--w:' + PCT[i] + '%"></i></div><div class="meta"><span class="n">' + (lang === 'ar' ? arNum('0' + (i + 1)) : '0' + (i + 1)) + '</span><span class="pct">' + (lang === 'ar' ? arNum(PCT[i]) + '٪' : PCT[i] + '%') + '</span></div><h3>' + s[0] + '</h3><p>' + s[1] + '</p><span class="out">' + s[2] + '</span></li>').join('');
    $('appList').innerHTML = L.appList.map(s => '<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 12l5 5L20 6"/></svg><span>' + s + '</span></li>').join('');
    $('rail').innerHTML = L.styles.map(s => '<article class="card"><div class="pic"><svg data-pal="' + s[0] + '" aria-hidden="true"></svg><span class="badge">' + L.badge + '</span></div><h3>' + s[1] + '</h3><p>' + s[2] + '</p><div class="swatches">' + s[3].map(w => '<span class="sw"><i style="background:' + w[0] + '"></i>' + w[1] + '</span>').join('') + '</div></article>').join('');
    $('rail').querySelectorAll('svg[data-pal]').forEach(sv => S.build(sv, 'render', sv.dataset.pal));
    $('typeChips').innerHTML = L.types.map((t, i) => '<label><input type="radio" name="ptype" value="' + t + '"' + (i === 0 ? ' checked' : '') + '><span>' + t + '</span></label>').join('');
    $('fScope').innerHTML = L.scopes.map((s, i) => '<option' + (i === 1 ? ' selected' : '') + '>' + s + '</option>').join('');
    $('fHint').textContent = L.fHint; $('sendLink').classList.remove('on');
    S.build($('baI'), 'ink', 'najdi', { labels: L.scene, inkImg: 'najdi-ink.png' });
    S.build($('abInk'), 'ink', 'minimal', { labels: L.scene });
    setMode(mode);
  }

  // services: click, hover and arrow keys
  $('svcList').addEventListener('click', e => { const b = e.target.closest('button'); if (b) showService(+b.dataset.i); });
  $('svcList').addEventListener('keydown', e => {
    if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault(); showService((svcIdx + (e.key === 'ArrowDown' ? 1 : SVC.length - 1)) % SVC.length, true);
  });

  // static scenes
  S.build($('baR'), 'render', 'najdi', { big: true });
  S.build($('abBig'), 'render', 'minimal');

  // before/after
  $('baRange').addEventListener('input', e => $('compare').style.setProperty('--p', e.target.value + '%'));

  // styles rail
  const rail = $('rail');
  const slide = d => { const c = rail.querySelector('.card'); if (!c) return; rail.scrollBy({ left: d * (c.getBoundingClientRect().width + 22) * (lang === 'ar' ? -1 : 1), behavior: 'smooth' }); };
  $('prev').onclick = () => slide(-1); $('next').onclick = () => slide(1);
  rail.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { slide(lang === 'ar' ? -1 : 1); e.preventDefault(); } if (e.key === 'ArrowLeft') { slide(lang === 'ar' ? 1 : -1); e.preventDefault(); } });

  // brief form -> WhatsApp
  $('brief').addEventListener('submit', e => {
    e.preventDefault();
    const L = T[lang], B = L.brief, f = e.target, hint = $('fHint'), link = $('sendLink');
    const name = f.name.value.trim();
    if (!name) { hint.textContent = L.fNeed; f.name.focus(); link.classList.remove('on'); return; }
    const type = (f.querySelector('input[name=ptype]:checked') || {}).value || '';
    const lines = [B.title + ' — decorative.sa', B.name + ': ' + name];
    if (f.district.value.trim()) lines.push(B.district + ': ' + f.district.value.trim());
    lines.push(B.type + ': ' + type);
    if (f.area.value.trim()) lines.push(B.area + ': ' + f.area.value.trim() + ' m²');
    lines.push(B.scope + ': ' + f.scope.value);
    if (f.msg.value.trim()) lines.push(B.msg + ': ' + f.msg.value.trim());
    link.href = wa(lines.join('\n')); link.classList.add('on'); hint.textContent = L.fReady; link.focus();
  });

  $('lang').onclick = () => { lang = lang === 'ar' ? 'en' : 'ar'; store.set('deco-lang', lang); render(); hero(false); watch(); };
  $('mode').onclick = () => { setMode(mode === 'dark' ? 'light' : 'dark'); hero(false); };

  const dr = $('drawer');
  $('menuBtn').onclick = () => { dr.hidden = false; };
  $('drawerX').onclick = () => { dr.hidden = true; };
  dr.querySelectorAll('a').forEach(a => a.onclick = () => { dr.hidden = true; });

  const top = $('top');
  const onS = () => top.classList.toggle('solid', scrollY > 30);
  addEventListener('scroll', onS, { passive: true }); onS();

  // reveal + method bars fill when seen
  let io;
  function watch() {
    const els = [...document.querySelectorAll('.rv:not(.in)'), ...document.querySelectorAll('.steps:not(.go)')];
    const done = el => el.classList.add(el.classList.contains('steps') ? 'go' : 'in');
    if (!('IntersectionObserver' in window)) { els.forEach(done); return; }
    io = io || new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { done(x.target); io.unobserve(x.target); } }), { rootMargin: '0px 0px -12% 0px' });
    els.forEach(e => io.observe(e));
  }

  $('yr').textContent = new Date().getFullYear();
  root.setAttribute('data-mode', mode);
  render(); hero(true); watch();
})();
