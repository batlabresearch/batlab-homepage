// BAT Lab — 모든 페이지가 함께 쓰는 코드입니다.
// 메뉴는 아래 MENU에서 고치고, 내용은 data/*.json (또는 관리자 화면)에서 고칩니다.
{
  // ── 메뉴 구성: [화면에 보일 이름, 연결할 페이지] ──
  const MENU = [
    { label: 'About BAT', items: [['About BAT', 'about.html'], ['Contact Us', 'contact.html']] },
    { label: 'Member', items: [['Professor', 'professor.html'], ['Researchers', 'members.html']] },
    { label: 'Research', items: [['Special Projects', 'projects.html'], ['Research Areas', 'research.html']] },
    { label: 'Publication', items: [['International Journals', 'publications.html#intl'], ['Patents', 'publications.html#patent'], ['Conferences', 'publications.html#conf']] },
    { label: 'Board', items: [['News', 'news.html'], ['Gallery', 'gallery.html']] },
  ];
  // 실적 종류: [data의 type 값, 버튼 이름, 주소(#) 이름]
  const TYPES = [['International Journal', 'International Journals', 'intl'], ['Patent', 'Patents', 'patent'], ['Conference', 'Conferences', 'conf']];
  // Researchers 페이지에 보일 직위 순서 (목록에 없는 직위는 맨 뒤에 나옵니다)
  const ROLES = ['박사후연구원', '연구교수', '박사과정', '석박통합과정', '석사과정', '연구원', '학부연구생', '전문위원', '인턴', '졸업생'];

  // ── 작은 도구들 ──
  const $ = (s) => document.querySelector(s);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const img = (p) => esc(String(p || '').replace(/^\/+/, '')); // "/assets/..." → "assets/..." (하위 경로에서도 동작)
  const link = (u) => (/^https?:\/\//i.test(u || '') ? esc(u) : '');
  const mail = (m) => (m ? `<a href="mailto:${esc(m)}">${esc(m)}</a>` : '');
  const paras = (t) => String(t || '').split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean)
    .map((s) => `<p>${esc(s).replace(/\n/g, '<br>')}</p>`).join('');
  const first = (n) => [...String(n || '').trim()][0] || '';
  const avatar = (photo, name, cls) => (photo
    ? `<img class="${cls}" src="${img(photo)}" alt="${esc(name)} 사진" loading="lazy">`
    : `<span class="${cls} mono" aria-hidden="true">${esc(first(name))}</span>`);
  const fmtDate = (d) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(d || ''));
    return m ? `${m[1]}. ${Number(m[2])}. ${Number(m[3])}.` : String(d || '');
  };
  const byDate = (a, b) => String(b.date || '').localeCompare(String(a.date || ''));
  const empty = (what) => `<p class="empty">아직 등록된 ${what}이 없습니다.</p>`;
  const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const LOCK = icon('<rect x="5" y="11" width="14" height="10" rx="1.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>');

  const page = document.body.dataset.page;
  const here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const file = (h) => h.split('#')[0];
  const group = MENU.find((g) => g.items.some(([, h]) => file(h) === here));

  // ── 머리글(메뉴) ──
  $('#site-header').outerHTML = `
  <header class="top" id="top">
    <div class="wrap top-in">
      <a class="brand" href="index.html">
        <img src="assets/logo/shield.png" alt="" width="122" height="160">
        <span class="brand-t">
          <span class="brand-n" data-f="name">BAT Lab</span>
          <span class="brand-f" data-f="full_name" data-initials>Biomedical Applied Technology Lab</span>
        </span>
      </a>
      <button type="button" class="menu-btn pill" id="menu-btn" aria-expanded="false" aria-controls="gnb">Menu</button>
      <nav class="gnb" id="gnb" aria-label="Main menu">
        <ul>${MENU.map((g) => `
          <li class="${g === group ? 'cur' : ''}">
            <a href="${g.items[0][1]}">${esc(g.label)}</a>
            ${g.items.length > 1 ? `<ul class="sub">${g.items.map(([t, h]) => `<li><a href="${h}">${esc(t)}</a></li>`).join('')}</ul>` : ''}
          </li>`).join('')}
        </ul>
        <a class="admin" id="admin-link" href="https://app.pagescms.org" target="_blank" rel="noopener">${LOCK}Admin</a>
      </nav>
    </div>
  </header>`;
  $('#menu-btn').onclick = () => {
    const open = $('#top').classList.toggle('open');
    $('#menu-btn').setAttribute('aria-expanded', String(open));
  };
  // 같은 페이지 안의 하위 메뉴(#)를 누르면 메뉴를 닫습니다
  $('#gnb').addEventListener('click', (e) => { if (e.target.closest('a')) $('#top').classList.remove('open'); });

  // ── 하위 페이지 제목과 탭 ──
  if (page !== 'home') {
    const title = document.body.dataset.title || '';
    const seen = new Map(); // 같은 페이지로 가는 메뉴는 첫 번째 이름만 탭으로 씁니다
    (group ? group.items : []).forEach(([t, h]) => { if (!seen.has(file(h))) seen.set(file(h), t); });
    const pages = [...seen.entries()];
    const tabs = pages.length > 1
      ? `<nav class="tabs" aria-label="${esc(group.label)}"><div class="wrap">${pages.map(([f, t]) => `<a href="${f}"${f === here ? ' aria-current="page"' : ''}>${esc(t)}</a>`).join('')}</div></nav>`
      : '';
    $('#main').insertAdjacentHTML('afterbegin', `
      <div class="phead"><div class="wrap">
        ${group && group.label !== title ? `<p class="crumb">${esc(group.label)}</p>` : ''}
        <h1>${esc(title)}</h1>
      </div></div>${tabs}`);
  }

  // ── 바닥글 ──
  $('#site-footer').outerHTML = `
  <footer class="foot"><div class="wrap foot-in">
    <div>
      <img class="foot-logo" src="assets/logo/logo-white.png" alt="Biomedical Applied Technology Lab" width="922" height="507">
      <p class="foot-sub" data-f="affiliation"></p>
    </div>
    <ul class="foot-links">${MENU.map((g) => `<li><a href="${g.items[0][1]}">${esc(g.label)}</a></li>`).join('')}</ul>
    <p class="foot-info" id="foot-info"></p>
    <p class="foot-copy">© ${new Date().getFullYear()} <span data-f="name">BAT Lab</span></p>
  </div></footer>`;

  // 영문 이름의 머리글자(B, A, T, L)를 로고처럼 강조
  const initials = () => document.querySelectorAll('[data-initials]').forEach((el) => {
    el.innerHTML = esc(el.textContent).replace(/(^|\s)([A-Za-z])/g, '$1<b>$2</b>');
  });
  initials();

  // ── 연구실 정보: 모든 페이지 공통 ──
  function lab(d) {
    document.querySelectorAll('[data-f]').forEach((el) => { if (d[el.dataset.f]) el.textContent = d[el.dataset.f]; });
    initials();
    const name = d.name || 'BAT Lab';
    document.title = page === 'home' ? `${name}${d.affiliation ? ` | ${d.affiliation}` : ''}` : `${document.body.dataset.title} | ${name}`;
    if (d.notice) { $('#notice').textContent = d.notice; $('#notice').hidden = false; }
    if (link(d.admin_url)) $('#admin-link').href = d.admin_url;
    $('#foot-info').innerHTML = [esc(d.address), mail(d.email), esc(d.phone)].filter(Boolean).join('<br>');
    if (page === 'about') about(d);
    if (page === 'contact') contact(d);
  }

  // About BAT
  function about(d) {
    $('#intro').innerHTML = paras(d.intro);
    $('#facts').innerHTML = [['소속', esc(d.affiliation)], ['대표 이메일', mail(d.email)]]
      .filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  }

  // Contact Us
  function contact(d) {
    const rows = [['주소', esc(d.address)], ['전화', esc(d.phone)], ['이메일', mail(d.email)], ['교통', paras(d.directions)]].filter(([, v]) => v);
    $('#contact-b').innerHTML = `<dl class="cfacts">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      ${link(d.map_url) ? `<a class="btn" href="${link(d.map_url)}" target="_blank" rel="noopener">지도에서 보기</a>` : ''}`;
  }

  // ── News ──
  const newsItem = (n, full) => {
    const t = link(n.link) ? `<a href="${link(n.link)}" target="_blank" rel="noopener">${esc(n.title)}</a>` : esc(n.title);
    return `<li class="news-item${n.image ? ' has-img' : ''}">
      ${n.image ? `<img src="${img(n.image)}" alt="" loading="lazy">` : ''}
      <div>
        <p class="n-meta">${esc(fmtDate(n.date))}${n.source ? `<span>${esc(n.source)}</span>` : ''}</p>
        <p class="n-title">${t}</p>
        ${full ? `<div class="n-body prose">${paras(n.summary)}</div>` : (n.summary ? `<p class="n-sum">${esc(n.summary)}</p>` : '')}
      </div>
    </li>`;
  };
  const newsList = (list) => (list || []).filter((n) => n && n.title).sort(byDate);
  function homeNews(list) { $('#home-news').innerHTML = newsList(list).slice(0, 3).map((n) => newsItem(n, false)).join('') || empty('소식'); }
  function newsPage(list) { $('#news-b').innerHTML = newsList(list).map((n) => newsItem(n, true)).join('') || empty('소식'); }

  // ── Gallery ──
  const albums = (list) => (list || []).filter((g) => g && (g.images || []).filter(Boolean).length)
    .map((g) => ({ ...g, images: g.images.filter(Boolean) })).sort(byDate);
  function homeGallery(list) {
    $('#home-gallery').innerHTML = albums(list).slice(0, 2).map((g) => `
      <li><a href="gallery.html">
        <img src="${img(g.images[0])}" alt="" loading="lazy">
        <span class="at">${esc(g.title)}</span><span class="ad">${esc(fmtDate(g.date))}</span>
      </a></li>`).join('') || empty('사진');
  }
  function gallery(list) {
    const items = albums(list);
    $('#gallery-b').innerHTML = items.length ? `<ul class="albums">${items.map((g, i) => `
      <li><button type="button" class="album" data-i="${i}">
        <img src="${img(g.images[0])}" alt="" loading="lazy">
        <span class="at">${esc(g.title)}</span>
        <span class="ad">${esc(fmtDate(g.date))}${g.images.length > 1 ? `, 사진 ${g.images.length}장` : ''}</span>
      </button></li>`).join('')}</ul>` : empty('사진');
    const dlg = $('#viewer');
    const slides = $('#viewer-slides');
    const step = (dir) => slides.scrollBy({ left: dir * slides.clientWidth, behavior: 'smooth' });
    $('#gallery-b').onclick = (e) => {
      const b = e.target.closest('.album');
      if (!b) return;
      const g = items[Number(b.dataset.i)];
      $('#viewer-title').textContent = g.title || '';
      $('#viewer-desc').textContent = [fmtDate(g.date), g.description].filter(Boolean).join(' ');
      slides.innerHTML = g.images.map((s, k) => `<figure><img src="${img(s)}" alt="${esc(g.title)} 사진 ${k + 1}"></figure>`).join('');
      $('#viewer-nav').hidden = g.images.length < 2;
      dlg.showModal();
      slides.scrollLeft = 0;
    };
    $('#viewer-close').onclick = () => dlg.close();
    $('#viewer-prev').onclick = () => step(-1);
    $('#viewer-next').onclick = () => step(1);
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    });
  }

  // ── Publication ──
  const pubs = (list) => (list || []).filter((p) => p && p.title)
    .map((p, i) => ({ ...p, year: Number(p.year) || 0, i })).sort((a, b) => b.year - a.year || a.i - b.i);
  const pubTitle = (p) => (link(p.link) ? `<a href="${link(p.link)}" target="_blank" rel="noopener">${esc(p.title)}</a>` : esc(p.title));
  function homePubs(list) {
    const all = pubs(list);
    const short = (p) => `<li>
      <p class="ttl">${pubTitle(p)}</p>
      ${p.authors ? `<p class="src">${esc(p.authors)}</p>` : ''}
      <p class="src">${[p.venue, p.detail, p.year || ''].filter(Boolean).map(esc).join(', ')}</p>
    </li>`;
    $('#home-intl').innerHTML = all.filter((p) => p.type === 'International Journal').slice(0, 4).map(short).join('') || empty('논문');
    $('#home-patent').innerHTML = all.filter((p) => p.type === 'Patent').slice(0, 4).map(short).join('') || empty('특허');
  }
  function publications(list) {
    const types = TYPES;
    const items = pubs(list);
    const known = types.map(([v]) => v);
    const label = (v) => (v === 'All' ? 'All' : (types.find(([t]) => t === v) || [v, v])[1]);
    const fromHash = () => (types.find(([, , h]) => `#${h}` === location.hash) || ['All'])[0];
    let current = fromHash();
    const opts = ['All', ...known.filter((t) => items.some((p) => p.type === t) || t === current),
      ...new Set(items.map((p) => p.type).filter((t) => t && !known.includes(t)))];
    const bar = $('#pub-filters');
    bar.innerHTML = opts.map((t) => {
      const n = t === 'All' ? items.length : items.filter((p) => p.type === t).length;
      return `<button type="button" data-t="${esc(t)}">${esc(label(t))}<span>${n}</span></button>`;
    }).join('');
    const entry = (p) => `<li>
      <span class="kind">${esc(p.type)}</span>
      <p class="ttl">${pubTitle(p)}</p>
      ${p.authors ? `<p class="by">${esc(p.authors)}</p>` : ''}
      ${p.venue || p.detail ? `<p class="src">${[p.venue, p.detail].filter(Boolean).map(esc).join(', ')}</p>` : ''}
    </li>`;
    const draw = () => {
      const shown = items.filter((p) => current === 'All' || p.type === current);
      const years = [...new Set(shown.map((p) => p.year))];
      $('#publications-b').innerHTML = years.map((y) => `
        <div class="yr"><h2>${y || '연도 미상'}</h2><ol>${shown.filter((p) => p.year === y).map(entry).join('')}</ol></div>`).join('')
        || empty('실적');
      bar.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.t === current)));
    };
    bar.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      current = b.dataset.t;
      const h = (types.find(([t]) => t === current) || [])[2];
      try { history.replaceState(null, '', h ? `#${h}` : location.pathname); } catch (err) { /* 미리보기 등에서는 주소를 못 바꿀 수 있음 */ }
      draw();
    };
    addEventListener('hashchange', () => { current = fromHash(); draw(); });
    draw();
  }

  // ── Professor ──
  function professor(d) {
    const rows = (title, list) => {
      const items = (list || []).filter((x) => x && x.content);
      return items.length
        ? `<div class="tl"><h2>${title}</h2><ul>${items.map((x) => `<li><span>${esc(x.period)}</span><span>${esc(x.content)}</span></li>`).join('')}</ul></div>`
        : '';
    };
    const links = (d.links || []).filter((l) => l && link(l.url))
      .map((l) => `<a href="${link(l.url)}" target="_blank" rel="noopener">${esc(l.label || l.url)}</a>`).join('');
    $('#professor-b').innerHTML = `
      <div class="prof">
        <div>${avatar(d.photo, d.name, 'portrait')}</div>
        <div>
          <p class="pname">${esc(d.name)}${d.name_en ? `<span>${esc(d.name_en)}</span>` : ''}</p>
          ${d.position ? `<p class="ppos">${esc(d.position)}</p>` : ''}
          <p class="pcontact">${mail(d.email)}${d.office ? `<span>${esc(d.office)}</span>` : ''}</p>
          ${links ? `<p class="plinks">${links}</p>` : ''}
          <div class="prose">${paras(d.bio)}</div>
          <div class="tls">${rows('학력', d.education)}${rows('경력', d.career)}${rows('주요 활동', d.activities)}</div>
        </div>
      </div>`;
  }

  // ── Researchers: 모든 구성원을 직위 순서대로 한곳에 ──
  function researchers(list) {
    const rank = (r) => (ROLES.includes(r) ? ROLES.indexOf(r) : ROLES.length);
    const items = (list || []).filter((m) => m && m.name).map((m, i) => ({ ...m, i }))
      .sort((a, b) => rank(a.role) - rank(b.role) || a.i - b.i);
    $('#members-b').innerHTML = items.length ? `<ul class="people">${items.map((m) => `
      <li class="person">
        ${avatar(m.photo, m.name, 'face')}
        ${m.role ? `<p class="rl">${esc(m.role)}</p>` : ''}
        <p class="nm">${esc(m.name)}</p>
        ${m.name_en ? `<p class="en">${esc(m.name_en)}</p>` : ''}
        ${m.affiliation ? `<p class="af">${esc(m.affiliation)}</p>` : ''}
        ${m.interests ? `<p class="int">${esc(m.interests)}</p>` : ''}
        ${m.note ? `<p class="int">${esc(m.note)}</p>` : ''}
        ${m.email ? `<p class="em">${mail(m.email)}</p>` : ''}
      </li>`).join('')}</ul>` : empty('구성원');
  }

  // ── Special Projects ──
  function projects(list) {
    const order = (s) => (s === '완료' ? 1 : 0);
    const items = (list || []).filter((p) => p && p.title).map((p, i) => ({ ...p, i })).sort((a, b) => order(a.status) - order(b.status) || a.i - b.i);
    $('#projects-b').innerHTML = items.length ? `<ul class="projects">${items.map((p) => `
      <li class="proj${p.status === '완료' ? ' done' : ''}">
        ${p.status ? `<span class="kind">${esc(p.status)}</span>` : ''}
        <h2>${esc(p.title)}</h2>
        <dl class="pmeta">
          ${[['지원기관', p.funder], ['기간', p.period], ['역할', p.role]].filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}
        </dl>
        ${p.summary ? `<div class="prose">${paras(p.summary)}</div>` : ''}
      </li>`).join('')}</ul>` : empty('과제');
  }

  // ── Research Areas ──
  function research(list) {
    const items = (list || []).filter((a) => a && a.title);
    $('#research-b').innerHTML = items.map((a) => `
      <article class="area${a.image ? ' has-img' : ''}">
        ${a.image ? `<img src="${img(a.image)}" alt="${esc(a.title)}" loading="lazy">` : ''}
        <div>
          <h2>${esc(a.title)}</h2>
          ${a.summary ? `<p class="sum">${esc(a.summary)}</p>` : ''}
          <div class="prose">${paras(a.description)}</div>
          ${(a.keywords || []).filter(Boolean).length ? `<p class="kw">키워드: ${a.keywords.filter(Boolean).map(esc).join(', ')}</p>` : ''}
        </div>
      </article>`).join('') || empty('연구분야');
  }

  // ── 페이지별로 필요한 파일만 불러오기 ──
  const load = (name) => fetch(`data/${name}.json`, { cache: 'no-cache' })
    .then((r) => { if (!r.ok) throw new Error(`${name}.json ${r.status}`); return r.json(); });
  const run = (name, fn, box) => load(name).then(fn).catch((err) => {
    console.error(err);
    const el = box && $(box);
    if (el) el.innerHTML = `<p class="err">내용을 불러오지 못했습니다. data/${name}.json 파일 형식을 확인해 주세요.</p>`;
  });
  const JOBS = {
    home: [['news', homeNews, '#home-news'], ['gallery', homeGallery, '#home-gallery'], ['publications', homePubs, '#home-intl']],
    professor: [['professor', professor, '#professor-b']],
    members: [['members', researchers, '#members-b']],
    projects: [['projects', projects, '#projects-b']],
    research: [['research', research, '#research-b']],
    publications: [['publications', publications, '#publications-b']],
    news: [['news', newsPage, '#news-b']],
    gallery: [['gallery', gallery, '#gallery-b']],
  };
  run('lab', lab, { about: '#intro', contact: '#contact-b' }[page]);
  (JOBS[page] || []).forEach(([name, fn, box]) => run(name, fn, box));
}
