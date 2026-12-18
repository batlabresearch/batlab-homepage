// 첫 화면 연구 흐름 그래픽: 신경망 불빛, 기어 가속, 배경 연결망
// (lab_landing_bg2_plexus_focus.html의 스크립트를 첫 화면 영역 안에서만 돌도록 옮김)
{
  const hero = document.querySelector('.lab-hero');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let onScreen = true; // 화면에서 벗어나면 그리기를 멈춥니다
  const gearWin = { IN: 0.721, OUT: 0.881 }; // 신호가 톱니를 지나는 구간 (8초 주기 중 비율)

  if (hero) {
    // 움직임 줄이기 설정이면 SVG 애니메이션도 멈춤
    if (still) hero.querySelectorAll('.signal svg').forEach((svg) => svg.pauseAnimations && svg.pauseAnimations());

    // 넓은 화면: 그림 크기는 그대로 두고 단계 사이 간격만 넓힘
    (() => {
      const sig = hero.querySelector('.signal');
      const svg = sig && sig.querySelector('svg');
      if (!svg) return;
      const BASE_W = 1200, SCALE = 1160 / 1200, MAX_PX = 1800, SIDE = 40, GAP_K = 0.8; // GAP_K: 넓힌 간격의 비율
      const BOX = [[20, 258], [284, 441], [478, 728], [799, 917], [983, 1151]]; // 기본 배치에서 각 단계의 좌우 끝
      const GAPS = BOX.slice(1).map((b, i) => b[0] - BOX[i][1]);
      const waves = [...svg.querySelectorAll('path.wave-glow, path.wave-base, path.wave-pulse')];
      const D0 = waves[0].getAttribute('d');
      const cut = (s) => { const i = D0.indexOf(s); if (i < 0) throw new Error('wave: ' + s); return i; };
      const iChip = cut(' L312,150 V150'), iNN = cut(' H732 H732.0'), iLoop = cut(' C908,150');
      const P0 = D0.slice(0, iChip);                       // 심전도
      const P1 = D0.slice(iChip + ' L312,150'.length, iNN); // 칩 안의 계단 신호
      const P3 = D0.slice(iNN + ' H732'.length, iLoop);     // 톱니 앞 PWM과 톱니 통과 구간
      const shiftH = (seg, o) => seg.replace(/H(-?[\d.]+)/g, (m, x) => 'H' + (+x + o).toFixed(1));
      const loop = (S, E) => { // 거의 직선 + 가운데 필기체 고리 하나
        const c = (S + E) / 2 - 2, a = c - 12, f = (n) => n.toFixed(1);
        return ` C${f(S + (a - S) * 0.35)},150 ${f(S + (a - S) * 0.7)},149.2 ${f(a)},145.6`
          + ` C${f(c - 1)},142.2 ${f(c + 11)},140 ${f(c + 11)},134 C${f(c + 11)},128 ${f(c + 6)},124 ${f(c)},124`
          + ` C${f(c - 7)},124 ${f(c - 11)},129 ${f(c - 11)},134 C${f(c - 11)},142 ${f(c - 5)},148 ${f(c + 4)},149.4`
          + ` C${f(c + 16)},151 ${f(E - 14)},150 ${f(E)},150`;
      };
      const build = (o) => `${P0} L${(312 + o[1]).toFixed(1)},150${shiftH(P1, o[1])} H${(732 + o[3]).toFixed(1)}${shiftH(P3, o[3])}${loop(894 + o[3], 994 + o[4])}`;
      // 남는 폭을 가장 좁은 간격부터 채워 간격을 고르게
      const spread = (g, E) => {
        const out = g.slice(); let rem = E;
        while (rem > 0.01) {
          const lo = Math.min(...out), idx = out.map((v, i) => (v <= lo + 1e-6 ? i : -1)).filter((i) => i >= 0);
          const next = Math.min(...out.filter((v) => v > lo + 1e-6));
          const need = (next - lo) * idx.length;
          if (!isFinite(next) || need >= rem) { idx.forEach((i) => { out[i] += rem / idx.length; }); rem = 0; }
          else { idx.forEach((i) => { out[i] = next; }); rem -= need; }
        }
        return out;
      };
      // 신호가 각 단계에 닿는 지점 (경로 길이를 1000으로 본 값)
      const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      probe.style.visibility = 'hidden';
      svg.appendChild(probe);
      const arrive = (d, xs) => {
        probe.setAttribute('d', d);
        const T = probe.getTotalLength();
        return xs.map((x) => { let lo = 0, hi = T; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (probe.getPointAtLength(m).x < x) lo = m; else hi = m; } return (1000 * lo) / T; });
      };
      const base = arrive(D0, [360, 613, 855]);
      const delay0 = new Map();
      const nudge = (els, dt) => els.forEach((el) => {
        if (!delay0.has(el)) delay0.set(el, parseFloat(getComputedStyle(el).animationDelay) || 0);
        el.style.animationDelay = `${(delay0.get(el) + dt).toFixed(3)}s`;
      });
      const parts = {
        chip: [...svg.querySelectorAll('.chip-lit, circle[data-st="1"]')],
        nn: [...svg.querySelectorAll('.nn-lit, .nn-lit-node, circle[data-st="2"]')],
        gear: [...svg.querySelectorAll('.mech-lit, circle[data-st="3"]')],
      };
      let lastV = 0;
      function layout() {
        const parentW = sig.parentElement.clientWidth - 40; // .lh-in 안쪽 폭
        const avail = Math.max(0, Math.min(MAX_PX, hero.clientWidth - SIDE));
        const wide = avail > parentW;
        const px = wide ? avail : sig.clientWidth;
        const V0 = Math.max(BASE_W, px / SCALE);
        // 넓힌 간격을 20% 줄이되, 원래 디자인 간격보다 좁아지지는 않게
        const g = spread(GAPS, V0 - BASE_W).map((v, i) => Math.max(GAPS[i], v * GAP_K));
        const V = BASE_W + g.reduce((a, v, i) => a + v - GAPS[i], 0);
        const w = V * SCALE;
        sig.style.width = wide ? `${w.toFixed(1)}px` : '';
        sig.style.marginLeft = wide ? `${((parentW - w) / 2).toFixed(1)}px` : '';
        if (Math.abs(V - lastV) < 1) return;
        lastV = V;
        const o = [0]; g.forEach((v, i) => o.push(o[i] + v - GAPS[i]));
        svg.setAttribute('viewBox', `0 0 ${V.toFixed(1)} 260`);
        svg.querySelectorAll('g[data-st]').forEach((el) => el.setAttribute('transform', `translate(${o[+el.dataset.st].toFixed(1)},0)`));
        svg.querySelectorAll('circle[data-x]').forEach((el) => {
          const x = +el.dataset.x + o[+el.dataset.st];
          el.setAttribute('cx', x.toFixed(1));
          el.style.transformOrigin = `${x.toFixed(1)}px ${el.getAttribute('cy')}px`;
        });
        const st = o.map((v, i) => i); // 단계 이름은 같은 순서
        sig.querySelectorAll('.stage[data-x]').forEach((el, i) => { el.style.left = `${(((+el.dataset.x + o[st[i]]) / V) * 100).toFixed(2)}%`; });
        const d = build(o);
        waves.forEach((w) => w.setAttribute('d', d));
        // 길이가 바뀐 만큼 깜빡임 시점을 다시 맞춤
        const now = arrive(d, [360 + o[1], 613 + o[2], 855 + o[3]]);
        const dt = now.map((v, i) => ((v - base[i]) / 1000) * 8);
        nudge(parts.chip, dt[0]); nudge(parts.nn, dt[1]); nudge(parts.gear, dt[2]);
        gearWin.IN = 0.721 + dt[2] / 8; gearWin.OUT = 0.881 + dt[2] / 8;
      }
      layout();
      new ResizeObserver(layout).observe(hero);
    })();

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
      const RAMP = 0.04, BOOST = 1.5;
      function tick() {
        const c = onScreen && clock.getAnimations()[0];
        if (c && c.currentTime != null) {
          const f = (c.currentTime % 8000) / 8000;
          const { IN, OUT } = gearWin;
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
        // 제목 바로 아래에도 작은 연결망 몇 개
        const h = Z.text[0], sg = Z.avoid[0];
        if (h && sg) {
          const y0 = h.y1 + 10, y1 = Math.min(h.y1 + 64, sg.y0 - 20);
          if (y1 > y0) for (const fx of [0.14, 0.5, 0.82]) {
            const cx = h.x0 + (h.x1 - h.x0) * fx + (Math.random() - 0.5) * 60;
            const cy = y0 + Math.random() * (y1 - y0);
            const n = 3 + Math.floor(Math.random() * 2);
            for (let k = 0; k < n; k++) {
              const x = cx + (Math.random() - 0.5) * 120, y = Math.max(y0, Math.min(y1, cy + (Math.random() - 0.5) * 40));
              pts.push({ x, y, hx: x, hy: y, vx: 0, vy: 0, hub: k === 0 });
            }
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
