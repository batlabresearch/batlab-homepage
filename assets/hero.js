// 첫 화면 연구 흐름 그래픽: 신경망 불빛, 기어 가속, 배경 연결망
// (lab_landing_bg2_plexus_focus.html의 스크립트를 첫 화면 영역 안에서만 돌도록 옮김)
{
  const hero = document.querySelector('.lab-hero');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let onScreen = true; // 화면에서 벗어나면 그리기를 멈춥니다

  if (hero) {
    // 움직임 줄이기 설정이면 SVG 애니메이션도 멈춤
    if (still) hero.querySelectorAll('.signal svg').forEach((svg) => svg.pauseAnimations && svg.pauseAnimations());

    // 신경망: 매번 다른 경로의 2/9~1/3 연결선이 켜짐
    (() => {
      const sizes = [4, 5, 5, 4, 3];
      const edges = [...hero.querySelectorAll('.nn-lit line')];
      const nodes = [...hero.querySelectorAll('.nn-lit-node circle')];
      if (!edges.length) return;
      const total = edges.length, lo = Math.ceil(total * 2 / 9), hi = Math.floor(total / 3);
      const rnd = (n) => Math.floor(Math.random() * n);
      function pick() {
        const target = lo + rnd(hi - lo + 1);
        const keep = [2 + rnd(2), 3, 3, 2 + rnd(2), 2];
        const pool = sizes.map((n, l) => [...Array(n).keys()].sort(() => Math.random() - 0.5).slice(0, keep[l]));
        const onE = new Set(), onN = new Set(), want = keep.reduce((a, b) => a + b, 0);
        for (let tries = 0; (onE.size < target || onN.size < want) && tries < 400; tries++) {
          const route = pool.map((ids) => ids[rnd(ids.length)]);
          const add = [];
          for (let l = 0; l < 4; l++) add.push(`${l}-${route[l]}-${route[l + 1]}`);
          const fresh = add.filter((k) => !onE.has(k)).length;
          if (onE.size + fresh > hi) continue;
          add.forEach((k) => onE.add(k));
          route.forEach((i, l) => onN.add(`${l}-${i}`));
        }
        edges.forEach((e) => e.classList.toggle('on', onE.has(`${e.dataset.l}-${e.dataset.i}-${e.dataset.j}`)));
        nodes.forEach((c) => c.classList.toggle('on', onN.has(`${c.dataset.l}-${c.dataset.i}`)));
      }
      pick();
      const lead = hero.querySelector('.nn-lit-node');
      if (lead) lead.addEventListener('animationiteration', pick);
    })();

    // 기어: 큰 신호가 지나갈 때 잠깐 빨라짐 (세 기어의 맞물림 비율은 유지)
    (() => {
      if (still) return;
      const clock = hero.querySelector('.c-head');
      const gears = [...hero.querySelectorAll('.gear-b,.gear-m,.gear-s')];
      if (!clock || !gears.length) return;
      const IN = 0.746, OUT = 0.906, RAMP = 0.04, BOOST = 1.5;
      function tick() {
        const c = onScreen && clock.getAnimations()[0];
        if (c && c.currentTime != null) {
          const f = (c.currentTime % 8000) / 8000;
          let w = 0;
          if (f > IN - RAMP && f < OUT + RAMP) w = Math.max(0, Math.min(1, (f - (IN - RAMP)) / RAMP, ((OUT + RAMP) - f) / RAMP));
          w = w * w * (3 - 2 * w);
          const rate = 1 + BOOST * w;
          gears.forEach((g) => g.getAnimations().forEach((a) => { if (Math.abs(a.playbackRate - rate) > 0.005) a.playbackRate = rate; }));
        }
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    })();

    // 배경 연결망: 제목과 빈 여백 주변에 모이고, 신호 그래픽 위에는 그리지 않음
    (() => {
      const cv = hero.querySelector('.plexus');
      if (!cv) return;
      const ctx = cv.getContext('2d');
      const dpr = Math.min(2, window.devicePixelRatio || 1), LINK = 130;
      let W = 0, H = 0, pts = [];
      const rel = (el, pad = 0) => {
        if (!el) return null;
        const r = el.getBoundingClientRect(), h = hero.getBoundingClientRect();
        return { x0: r.left - h.left - pad, y0: r.top - h.top - pad, x1: r.right - h.left + pad, y1: r.bottom - h.top + pad };
      };
      const zones = () => ({
        avoid: [rel(hero.querySelector('.signal'), 30)].filter(Boolean),
        text: [rel(hero.querySelector('h1'))].filter(Boolean),
        col: rel(hero.querySelector('.lh-in')),
      });
      const inside = (z, x, y) => x > z.x0 && x < z.x1 && y > z.y0 && y < z.y1;
      const gap = (z, x, y) => Math.hypot(Math.max(z.x0 - x, 0, x - z.x1), Math.max(z.y0 - y, 0, y - z.y1));
      function density(Z, x, y) {
        for (const a of Z.avoid) if (inside(a, x, y)) return 0;
        let d = 0.2;
        for (const t of Z.text) { const k = gap(t, x, y); if (k < 180) d = Math.max(d, inside(t, x, y) ? 0.55 : 1 - 0.45 * k / 180); }
        if (Z.col && (x < Z.col.x0 + 28 || x > Z.col.x1 - 28)) d = Math.max(d, 0.75);
        return d;
      }
      function weight(Z, x, y) {
        let w = 1;
        for (const a of Z.avoid) w = Math.min(w, inside(a, x, y) ? 0 : Math.min(1, gap(a, x, y) / 45));
        for (const t of Z.text) if (inside(t, x, y)) w = Math.min(w, 0.45);
        return w;
      }
      function init() {
        W = hero.clientWidth; H = hero.clientHeight;
        cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const Z = zones();
        const n = Math.max(40, Math.min(130, Math.round(W * H / 19000)));
        pts = [];
        let guard = 0;
        while (pts.length < n && guard++ < 30000) {
          const x = Math.random() * W, y = Math.random() * H;
          if (Math.random() < density(Z, x, y)) {
            pts.push({ x, y, hx: x, hy: y, vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25, hub: Math.random() < 0.12 });
          }
        }
      }
      function frame(move) {
        const Z = zones();
        if (move) for (const p of pts) {
          p.vx += (p.hx - p.x) * 0.0006 + (Math.random() - 0.5) * 0.02;
          p.vy += (p.hy - p.y) * 0.0006 + (Math.random() - 0.5) * 0.02;
          p.vx *= 0.985; p.vy *= 0.985;
          for (const a of Z.avoid) if (inside(a, p.x, p.y)) {
            const m = Math.min(p.x - a.x0, a.x1 - p.x, p.y - a.y0, a.y1 - p.y);
            if (m === p.y - a.y0) p.vy -= 0.08; else if (m === a.y1 - p.y) p.vy += 0.08; else if (m === p.x - a.x0) p.vx -= 0.08; else p.vx += 0.08;
          }
          const v = Math.hypot(p.vx, p.vy);
          if (v > 0.45) { p.vx *= 0.45 / v; p.vy *= 0.45 / v; }
          p.x += p.vx; p.y += p.vy;
        }
        ctx.clearRect(0, 0, W, H);
        const vis = [];
        for (const p of pts) { const w = weight(Z, p.x, p.y); if (w > 0) vis.push({ p, w }); }
        for (let i = 0; i < vis.length; i++) {
          const a = vis[i];
          for (let j = i + 1; j < vis.length; j++) {
            const b = vis[j];
            const d = Math.hypot(a.p.x - b.p.x, a.p.y - b.p.y);
            if (d >= LINK) continue;
            const al = (1 - d / LINK) * 0.2 * Math.min(a.w, b.w, weight(Z, (a.p.x + b.p.x) / 2, (a.p.y + b.p.y) / 2));
            if (al < 0.005) continue;
            ctx.strokeStyle = `rgba(47,111,180,${al})`; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.p.x, a.p.y); ctx.lineTo(b.p.x, b.p.y); ctx.stroke();
          }
        }
        for (const { p, w } of vis) {
          ctx.fillStyle = p.hub ? `rgba(91,69,230,${0.5 * w})` : `rgba(47,111,180,${0.42 * w})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.hub ? 2.4 : 1.7, 0, Math.PI * 2); ctx.fill();
        }
      }
      function loop() { if (onScreen) frame(true); requestAnimationFrame(loop); }
      init();
      const sizeWatch = new ResizeObserver(() => { init(); if (still) frame(false); });
      sizeWatch.observe(hero);
      const seen = new IntersectionObserver((es) => { onScreen = es[0].isIntersecting; });
      seen.observe(hero);
      if (still) frame(false); else requestAnimationFrame(loop);
    })();
  }
}
