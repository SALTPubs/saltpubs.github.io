/* Home-only People: shared normalized geometry; animation is driven by salt-home.js. */
(() => {
  'use strict';
  const section = document.querySelector('.site-home #people'), team = window.SALTPeople;
  if (!section || !team) return;
  // 开放螺旋（“蚊香”）：从中央内端起步，顺时针向外展开约 1.3 圈后在右下外侧结束；起点与终点不相连。
  // 节点与曲线共用这一份参数。cx/cy 为中心（宽高比例），sx/sy 为外圈半轴（宽高比例），r0 为内端半径（相对外圈），
  // turns 为圈数，start 为内端角度（度，0 = 右，顺时针为正），wobble 为有机起伏；stops 为沿曲线长度的位置（内 → 外），与当前成员人数一致。
  const LAYOUT = { minWidth:900, height:636, cx:.5, cy:.5, sx:.5, sxNarrow:.46, sy:.42, r0:.24, turns:1.4, start:-105, wobble:.04,
    stops:[0, .10, .21, .325, .44, .555, .67, .79, .905],
    filaments:[[.08, .5, 6, .3], [.56, .97, -7, .24]],             // [起, 止, 平均偏移 px, 透明度]：更淡、略分离的细丝
    ext:.18,                                                       // 两端各延伸的长度（相对螺旋参数），渐变淡出到透明
    particles:{ count:44, speed:[.009, .02], size:[1, 2.5], bubble:.5, champagne:.12, groups:9, jitter:1.3, drifters:10 } };   // size 为直径 px
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const members = [...team.people.directors, ...team.students];
  const graph = document.createElement('div'); graph.className = 'people-graph'; graph.setAttribute('role','list');
  const pathCanvas = document.createElement('canvas'); pathCanvas.className = 'people-current'; pathCanvas.setAttribute('aria-hidden','true'); graph.append(pathCanvas);
  members.forEach((m,i) => {
    const node = document.createElement('article'); node.className = 'person-node'; node.dataset.director = String(i<2); node.setAttribute('role','listitem');
    node.style.setProperty('--float-delay', i < 2 ? '0s' : `${(-i * 1.7) % 9}s`); node.style.setProperty('--float-dur', i < 2 ? '8s' : `${7 + (i * 1.3) % 3}s`);
    const photo = m.photo ? `<img src="${esc(m.photo)}" alt="" width="100" height="100" style="object-position:${esc(m.photoPosition || '50% 50%')}" loading="lazy">` : `<span class="person-missing" aria-hidden="true">${esc(m.name.split(' ').map(s=>s[0]).join(''))}</span>`;
    const links = m.website ? [{label:'Website',url:m.website}] : (m.links || []);
    node.innerHTML = `<button class="person-trigger" aria-expanded="false" aria-controls="person-panel-${i}"><span class="person-photo">${photo}</span><span class="person-name">${esc(m.name)}</span></button><section class="person-panel" id="person-panel-${i}" aria-label="${esc(m.name)} details" hidden><button class="person-close" aria-label="Back from ${esc(m.name)} details"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button><h3>${esc(m.name)}</h3><p class="person-role">${esc(m.role)}</p>${m.bio ? `<p>${esc(m.bio)}</p>` : ''}${m.keywords?.length ? `<p class="person-keywords">${m.keywords.map(esc).join(' · ')}</p>` : ''}${links.length ? `<div class="person-links">${links.map(l=>`<a href="${esc(l.url)}">${esc(l.label)} ↗</a>`).join('')}</div>` : ''}</section>`;
    graph.append(node);
  });
  section.querySelector('.people-directors')?.remove(); section.querySelector('.people-students')?.remove();
  section.querySelector('.people-actions').before(graph);
  const nodes = [...graph.querySelectorAll('.person-node')], ctx = pathCanvas.getContext('2d');
  let active = null, timer = 0, suppressed = null, map = false, visible = false, w=1,h=1, points=[];
  const coarse = matchMedia('(hover: none)');
  function close(restore=false) {
    clearTimeout(timer); if (!active) return;
    const node=active; active=null; node.querySelector('.person-panel').hidden=true; node.querySelector('button').setAttribute('aria-expanded','false'); node.classList.remove('is-open');
    if (restore) { suppressed=node; node.querySelector('button').focus({preventScroll:true}); }
  }
  // 面板紧邻当前头像：以头像实际边界为基准，距离 PANEL.gap；只在头像左右（及上下备选）就近放置，
  // 优先可用空间更大的一侧，不遮挡当前头像与姓名；越界时翻转或在视口内平移，不会跳到页面角落。
  const PANEL = { gap: 16, pad: 16 };   // gap 从头像边缘算起（悬停放大 7% 后视觉约 13px）
  function positionPanel(node) {
    const panel = node.querySelector('.person-panel'), ph = node.querySelector('.person-photo').getBoundingClientRect(), nm = node.querySelector('.person-name').getBoundingClientRect();
    const pw = panel.offsetWidth, pH = panel.offsetHeight, { gap, pad } = PANEL;
    const own = { left: Math.min(ph.left, nm.left), right: Math.max(ph.right, nm.right), top: ph.top, bottom: nm.bottom };
    const others = nodes.filter(n => n !== node).flatMap(n => [...n.querySelectorAll('.person-photo,.person-name')].map(el => el.getBoundingClientRect()));
    const overlap = (x, y, b) => Math.max(0, Math.min(x + pw, b.right) - Math.max(x, b.left)) * Math.max(0, Math.min(y + pH, b.bottom) - Math.max(y, b.top));
    const clampX = x => Math.max(pad, Math.min(innerWidth - pw - pad, x)), clampY = y => Math.max(pad, Math.min(innerHeight - pH - pad, y));
    const roomRight = innerWidth - ph.right, roomLeft = ph.left, cy = ph.top + ph.height / 2;
    const preferRight = roomRight >= roomLeft;
    const cands = [];
    // 左右两侧：紧贴头像；若会盖住较宽的姓名，则改为贴着“头像＋姓名”整体的外缘
    for (const [side, x0] of [['right', ph.right + gap], ['left', ph.left - gap - pw], ['right', own.right + gap], ['left', own.left - gap - pw]])
      for (const dy of [0, -.3, .3]) cands.push({ side, x: x0, y: cy - pH / 2 + dy * pH });
    cands.push({ side: 'below', x: ph.left + ph.width / 2 - pw / 2, y: own.bottom + gap }, { side: 'above', x: ph.left + ph.width / 2 - pw / 2, y: ph.top - gap - pH });
    let best = null;
    for (const c of cands) {
      const x = clampX(c.x), y = clampY(c.y), moved = Math.abs(x - c.x) + Math.abs(y - c.y);
      const ownHit = overlap(x, y, ph) + overlap(x, y, nm);
      const cost = ownHit * 400 + others.reduce((t, b) => t + overlap(x, y, b), 0) * 8 + moved * 30
        + (c.side === 'right' ? (preferRight ? 0 : 4000) : c.side === 'left' ? (preferRight ? 4000 : 0) : 12000);
      if (!best || cost < best.cost) best = { x, y, cost, side: c.side };
    }
    panel.style.left = `${Math.round(best.x)}px`; panel.style.top = `${Math.round(best.y)}px`; panel.dataset.side = best.side;
  }
  function open(node) {
    clearTimeout(timer); if(active!==node) close(); active=node;
    node.querySelector('.person-panel').hidden=false; node.querySelector('button').setAttribute('aria-expanded','true'); node.classList.add('is-open'); positionPanel(node);
  }
  nodes.forEach(node=> {
    const trigger=node.querySelector('.person-trigger'), panel=node.querySelector('.person-panel');
    trigger.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse' && suppressed!==node) open(node);});
    trigger.addEventListener('focus',()=>{if(suppressed!==node && !coarse.matches) open(node);});
    trigger.addEventListener('click',()=>{suppressed=null;open(node);});
    node.addEventListener('pointerenter',()=>clearTimeout(timer));
    node.addEventListener('pointerleave',()=>{suppressed=null;timer=setTimeout(()=>{if(active===node && !node.contains(document.activeElement)) close();},600);});
    panel.addEventListener('pointerenter',()=>clearTimeout(timer));
    node.addEventListener('focusout',()=>{setTimeout(()=>{if(active===node && !node.contains(document.activeElement) && !node.matches(':hover'))close();},0);});
    node.querySelector('.person-close').addEventListener('click',()=>close(true));
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape' && active){e.preventDefault();close(true);}});
  document.addEventListener('pointerdown',e=>{if(active && !active.contains(e.target))close();});
  document.addEventListener('salt:detail',()=>close());
  window.addEventListener('scroll',()=>{if(active)positionPanel(active);},{passive:true});
  window.addEventListener('resize',()=>{if(active)positionPanel(active);});
  // ---------- 螺旋几何：参数曲线 → 按弧长等距重采样，节点与粒子共用 ----------
  let path = [], total = 1, nameBoxes = [];
  function spiralPoint(t) {
    const L = LAYOUT, a = (L.start + t * L.turns * 360) * Math.PI / 180;
    const tt = t < 0 ? -((-t) ** .92) : t ** .92;              // 允许向内、向外延伸（t < 0 或 t > 1）
    const r = (L.r0 + (1 - L.r0) * tt) * (1 + L.wobble * Math.sin(a * 2.6 + .8));
    const sx = w >= 1100 ? L.sx : L.sxNarrow;   // 容器较窄时收窄横向半轴，避免外圈节点溢出
    return { x: (L.cx + sx * r * Math.cos(a)) * w, y: (L.cy + L.sy * r * Math.sin(a)) * h };
  }
  let coreA = 0, coreB = 1;                                   // 主体段（t ∈ [0,1]）在整条路径中的起止比例
  function buildPath() {
    const E = LAYOUT.ext, raw = [];
    for (let i = 0; i <= 1600; i++) raw.push(spiralPoint(-E + (1 + 2 * E) * i / 1600));
    const cum = [0]; for (let i = 1; i < raw.length; i++) cum.push(cum[i - 1] + Math.hypot(raw[i].x - raw[i - 1].x, raw[i].y - raw[i - 1].y));
    total = cum.at(-1); path = [];
    const iA = Math.round(1600 * E / (1 + 2 * E)), iB = Math.round(1600 * (1 + E) / (1 + 2 * E));
    coreA = cum[iA] / total; coreB = cum[iB] / total;
    for (let d = 0, j = 0; d <= total; d += 3) {            // 每 3px 一个点
      while (cum[j + 1] < d) j++;
      const k = (d - cum[j]) / Math.max(1e-6, cum[j + 1] - cum[j]), A = raw[j], B = raw[j + 1] || A;
      path.push({ x: A.x + (B.x - A.x) * k, y: A.y + (B.y - A.y) * k });
    }
    for (let i = 0; i < path.length; i++) { const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1; path[i].nx = -dy / l; path[i].ny = dx / l; }
  }
  // 整条路径上的位置（u ∈ [0,1]）；节点与细丝使用主体段比例 f ∈ [0,1]
  const atU = u => path[Math.max(0, Math.min(path.length - 1, Math.round(u * (path.length - 1))))];
  const coreU = f => coreA + f * (coreB - coreA);
  const at = f => atU(coreU(f));
  // 延伸段的透明度：主体段为 1，向两端平滑降到 0
  const extFade = u => { const s0 = Math.min(1, u / coreA), s1 = Math.min(1, (1 - u) / (1 - coreB)); const k = Math.min(s0, s1); return k * k * (3 - 2 * k); };
  // 主任一对在最上方；学生在下方两行交错（第一行 3 人，其余在第二行），带轻微有机偏移
  const ROWS = { directors:{ y:84, xs:[.39, .61] }, students:[{ y:300, n:3 }, { y:492 }], jitter:[22, 16] };
  function floatPoint(i) {
    const jx = (hash(i + 3.1) - .5) * 2 * ROWS.jitter[0], jy = (hash(i + 7.7) - .5) * 2 * ROWS.jitter[1];
    if (i < 2) return { x: ROWS.directors.xs[i] * w, y: ROWS.directors.y };
    const s = i - 2, total = members.length - 2, first = Math.min(ROWS.students[0].n, total);
    const row = s < first ? 0 : 1, k = row ? s - first : s, n = row ? total - first : first;
    const span = row ? .76 : .56, x = .5 - span / 2 + span * (n > 1 ? k / (n - 1) : .5);
    return { x: x * w + jx, y: ROWS.students[row].y + jy };
  }
  function layout(){
    w=graph.clientWidth; map=w>=LAYOUT.minWidth; graph.dataset.map=String(map); h=LAYOUT.height;
    graph.style.height=map ? `${h}px` : '';
    if (map) buildPath();
    points=members.map((_,i)=>map ? floatPoint(i) : {x:0,y:0});
    nodes.forEach((n,i)=>{
      // 头像圆心落在曲线上：节点宽 210，头像在节点内距顶部 8px
      const photo = i < 2 ? 104 : 90;
      n.style.left=map?`${points[i].x}px`:''; n.style.top=map?`${points[i].y}px`:'';
      n.style.marginTop=map?`${-(8 + photo / 2)}px`:''; n.style.marginLeft=map?'-105px':'';
    });
    const g = graph.getBoundingClientRect();
    nameBoxes = map ? nodes.map(n => { const r = n.querySelector('.person-name').getBoundingClientRect(); return { x0: r.left - g.left - 10, y0: r.top - g.top - 6, x1: r.right - g.left + 10, y1: r.bottom - g.top + 6 }; }) : [];
    const dpr=Math.min(devicePixelRatio||1,1.5); pathCanvas.width=Math.round(w*dpr);pathCanvas.height=Math.round(h*dpr);ctx?.setTransform(dpr,0,0,dpr,0,0);
    seedParticles();
    if(active)positionPanel(active);draw(lastT);
  }
  // 粒子：一半“气泡”（中心通透、细高光环），一半“海雪”（柔和微光点）；成组沿曲线前进，速度不完全一致，带轻微垂直抖动。
  // 另有少量“脱轨”粒子：从曲线上缓慢上浮（气泡）或下沉（海雪）后淡出。
  let parts = [], drifters = [], lastT = 0;
  function seedParticles() {
    let sd = 7331; const rnd = () => (sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296;
    const P = LAYOUT.particles; parts = []; drifters = [];
    for (let g = 0; g < P.groups; g++) {
      const base = g / P.groups + rnd() * .05, speed = P.speed[0] + rnd() * (P.speed[1] - P.speed[0]), n = Math.round(P.count / P.groups);
      for (let k = 0; k < n; k++) parts.push({ s0: base + k * (.006 + rnd() * .012), speed: speed * (.82 + rnd() * .36), d: P.size[0] + rnd() * (P.size[1] - P.size[0]),
        alpha: .45 + rnd() * .5, bubble: rnd() < P.bubble, warm: rnd() < P.champagne, side: (rnd() - .5) * 2.4, phase: rnd() * 6.28, jf: 1.2 + rnd() * 1.4 });
    }
    for (let i = 0; i < P.drifters; i++) drifters.push({ period: 7 + rnd() * 6, dur: 3.5 + rnd() * 2, phase: rnd() * 12, seed: rnd() * 100, bubble: i % 2 === 0, d: 1.4 + rnd() * 1.1 });
  }
  const hash = n => { const v = Math.sin(n * 91.7 + 13.1) * 43758.5; return v - Math.floor(v); };
  function dot(x, y, d, a, bubble, warm) {
    const c = warm ? '240,214,170' : '214,246,250', r = d / 2;
    if (bubble) {   // 气泡：中心几乎透明，边缘一圈细高光
      ctx.fillStyle = `rgba(${c},${(a * .12).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, r + .6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(${c},${a.toFixed(3)})`; ctx.lineWidth = .55; ctx.beginPath(); ctx.arc(x, y, r + .6, 0, Math.PI * 2); ctx.stroke();
    } else {        // 海雪：柔和微光点
      ctx.fillStyle = `rgba(${c},${(a * .22).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, d * 1.7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(${c},${a.toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
  }
  const nearName = (x, y) => { let v = 1; for (const b of nameBoxes) { const dx = Math.max(b.x0 - x, 0, x - b.x1), dy = Math.max(b.y0 - y, 0, y - b.y1); v = Math.min(v, Math.min(1, Math.hypot(dx, dy) / 14)); } return v; };
  // 沿整条路径（u0–u1）分段描边：每段透明度 = 基础透明度 × 延伸段淡出；姓名附近断开
  function strokeRange(u0, u1, offset, alpha, width, t, wave, color) {
    const i0 = Math.floor(u0 * (path.length - 1)), i1 = Math.floor(u1 * (path.length - 1)), step = 5;
    ctx.lineWidth = width;
    for (let i = i0; i < i1; i += step) {
      const j = Math.min(i1, i + step), fade = extFade(i / (path.length - 1));
      if (fade < .01) continue;
      ctx.strokeStyle = `rgba(${color},${(alpha * fade).toFixed(3)})`; ctx.beginPath();
      let drawing = false;
      for (let k = i; k <= j; k++) {
        const p = path[k], o = offset + (wave ? Math.sin(k * .045 + t * .35) * wave : 0), x = p.x + p.nx * o, y = p.y + p.ny * o;
        if (nearName(x, y) < .5) { drawing = false; continue; }
        if (!drawing) { ctx.moveTo(x, y); drawing = true; } else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
  function draw(t){
    if(!ctx||!map||!visible||!path.length)return;
    lastT = t || 0;
    ctx.clearRect(0,0,w,h);
    // 不画连线：只在头像附近偶尔有气泡上浮、海雪下沉后淡出，每个周期换一位成员
    for (const q of drifters) {
      const cyc = Math.floor((t + q.phase) / q.period), k = (((t + q.phase) % q.period) + q.period) % q.period / q.dur;
      if (k >= 1) continue;
      const p = points[Math.floor(hash(q.seed + cyc) * points.length)], dir = q.bubble ? -1 : 1;
      const ox = (hash(q.seed + cyc + .5) - .5) * 110, oy = (hash(q.seed + cyc + .7) - .5) * 60;
      const x = p.x + ox + Math.sin(t * .9 + q.seed) * 4, y = p.y + oy + dir * k * 40;
      const a = .7 * Math.sin(Math.PI * k) * nearName(x, y);
      if (a > .02) dot(x, y, q.d, a, q.bubble, false);
    }
  }
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)draw(lastT);}).observe(graph);
  new ResizeObserver(layout).observe(graph);document.fonts.ready.then(layout);
  window.SALTPeopleGraph={draw,layout,config:LAYOUT};
  layout();
})();
