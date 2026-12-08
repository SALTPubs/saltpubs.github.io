/* 右侧章节导航：深度刻度 + 盐晶整页进度标记 + 盐晶移动时的短尾迹光点。
   章节高亮 = 当前栏目；盐晶位置 = 整页滚动进度，两者分开计算。桌面右侧留白不足时收起为 Sections 按钮。 */
(() => {
  'use strict';
  const nav = document.getElementById('depth-nav');
  if (!nav) return;
  // 集中参数：尺寸与位置的视觉部分在 salt-home.css 的 .depth-nav 变量（--nav-h、--nav-right 等）
  const NAV = {
    crystal: 14,          // 盐晶尺寸（px，与 SVG 多边形坐标一致）
    follow: .08,          // 跟随时间常数（s）：越小越紧跟，越大越“慢半拍”
    minItem: 44,          // 每项点击区域高度，也是标签之间的最小间距
    activeLine: .35,      // 视口高度的这一比例处所在的栏目为当前栏目
    hysteresis: 24,       // 栏目边界附近的防抖距离（px）
    ticks: 13,            // 短刻度数量
    safety: 24,           // 判断桌面留白是否足够时额外保留的距离（px）
    railOnly: 8,          // 只显示刻度（标签悬停浮现）时额外保留的距离（px）
    trail: { max: 6, every: 70, minMove: 6, life: [350, 650], radius: [.6, 1], spread: 3, alpha: .75 },  // 光点：上限、生成间隔 ms、最小移动 px、寿命 ms、半径 px、侧向散开 px、初始透明度
  };
  const svgNS = 'http://www.w3.org/2000/svg';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const rail = nav.querySelector('.depth-rail'), crystal = nav.querySelector('.depth-crystal');
  const ticksG = nav.querySelector('.depth-ticks'), nodesG = nav.querySelector('.depth-nodes'), dotsG = nav.querySelector('.depth-dots');
  const list = nav.querySelector('.depth-nav-list'), toggle = nav.querySelector('.depth-nav-toggle');
  const links = [...list.querySelectorAll('a')];
  const sections = links.map(a => document.getElementById(a.hash.slice(1)));
  if (sections.some(s => !s)) return;
  const line = document.createElementNS(svgNS, 'line'); line.setAttribute('class', 'rail-line'); rail.prepend(line);
  const nodes = links.map(() => { const c = document.createElementNS(svgNS, 'circle'); c.setAttribute('class', 'depth-node'); nodesG.append(c); return c; });
  const dots = Array.from({ length: NAV.trail.max }, () => { const c = document.createElementNS(svgNS, 'circle'); c.setAttribute('r', '0'); dotsG.append(c); return { el: c, alive: false }; });

  let mode = '', H = 300, cx = 15, top0 = 14, tops = [], maxScroll = 0, active = -1, shown = 0, target = 0, dir = 0;
  let raf = 0, lastT = 0, lastEmitY = 0, lastEmitT = 0, detailOpen = false;

  // ---------- 测量（只在布局变化时进行，滚动时只读 scrollY） ----------
  function measure() {
    nav.hidden = false;
    maxScroll = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    tops = sections.map((s, i) => i === 0 ? 0 : Math.round(s.getBoundingClientRect().top + scrollY));
    // 桌面留白是否容纳“标签 + 刻度”：按正文实际右缘与标签实际宽度判断，不足则提前收起
    nav.dataset.mode = 'rail';
    const cs = getComputedStyle(nav);
    H = parseFloat(cs.getPropertyValue('--nav-h')) || 300;
    const labelW = Math.max(...links.map(a => a.querySelector('.depth-label').getBoundingClientRect().width));
    const railW = parseFloat(cs.getPropertyValue('--nav-rail')) || 30, gap = parseFloat(cs.getPropertyValue('--nav-gap')) || 12, right = parseFloat(cs.getPropertyValue('--nav-right')) || 28;
    const contentRight = Math.max(...['.home-reading', '.atlas-cards'].map(sel => document.querySelector(sel)?.getBoundingClientRect().right || 0));
    const need = labelW + gap + railW + right + NAV.safety;
    // 放得下标签：常显；只放得下刻度：仍显示刻度与节点，标签悬停/聚焦时浮现；都放不下：收起为 Sections 按钮
    const room = innerWidth - contentRight, labelsFit = room >= need;
    mode = labelsFit || room >= railW + right + NAV.railOnly ? 'rail' : 'compact';
    nav.dataset.mode = mode;
    nav.dataset.labels = labelsFit ? 'always' : 'hover';
    if (mode === 'rail') { nav.style.width = `${Math.ceil(labelW + gap + railW)}px`; list.hidden = false; layoutRail(railW); }
    else { nav.style.width = ''; closeMenu(false); }
    sync(true);
  }
  const fraction = y => maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;   // 无法滚动时安全处理
  function layoutRail(railW) {
    cx = railW / 2;
    line.setAttribute('x1', cx); line.setAttribute('x2', cx); line.setAttribute('y1', top0); line.setAttribute('y2', top0 + H);
    ticksG.replaceChildren();
    for (let i = 0; i < NAV.ticks; i++) {
      const y = top0 + H * i / (NAV.ticks - 1), long = i % 4 === 0, t = document.createElementNS(svgNS, 'line');
      t.setAttribute('x1', cx + 3); t.setAttribute('x2', cx + (long ? 9 : 6)); t.setAttribute('y1', y); t.setAttribute('y2', y); ticksG.append(t);
    }
    // 节点：按栏目在可滚动范围中的真实位置；标签：从节点位置出发做防重叠（最小间距 = 点击区域高度）
    const ys = tops.map(t => fraction(t) * H);
    nodes.forEach((n, i) => { n.setAttribute('cx', cx); n.setAttribute('cy', top0 + ys[i]); });
    const labelY = ys.slice();
    for (let i = 1; i < labelY.length; i++) labelY[i] = Math.max(labelY[i], labelY[i - 1] + NAV.minItem);
    const overflow = labelY.at(-1) - (H + NAV.minItem / 2);
    if (overflow > 0) for (let i = labelY.length - 1; i >= 0; i--) labelY[i] = i === labelY.length - 1 ? labelY[i] - overflow : Math.min(labelY[i], labelY[i + 1] - NAV.minItem);
    links.forEach((a, i) => { a.style.top = `${labelY[i] - NAV.minItem / 2}px`; });
  }

  // ---------- 当前栏目（带防抖）与盐晶目标位置 ----------
  function currentIndex(y) {
    if (y >= maxScroll - 2 && maxScroll > 0) return tops.length - 1;              // 页面到底：Funding
    const probe = y + innerHeight * NAV.activeLine;
    let idx = 0; for (let i = 0; i < tops.length; i++) if (tops[i] <= probe) idx = i;
    if (active >= 0 && idx !== active) {                                            // 边界附近保持原栏目，避免反复闪换
      const boundary = tops[Math.max(idx, active)];
      if (Math.abs(probe - boundary) < NAV.hysteresis) return active;
    }
    return idx;
  }
  function setActive(idx) {
    if (idx === active) return;
    active = idx;
    links.forEach((a, i) => { if (i === idx) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    nodes.forEach((n, i) => { n.classList.toggle('is-active', i === idx); n.setAttribute('r', i === idx ? 3.6 : 2.4); });
  }
  function sync(snap) {
    const y = window.scrollY;
    setActive(currentIndex(y));
    target = fraction(y) * H;
    if (snap || reduce.matches || mode !== 'rail') { shown = target; lastEmitY = shown; clearDots(); render(); return; }
    if (!raf && !detailOpen && !document.hidden) { lastT = 0; raf = requestAnimationFrame(frame); }
  }
  const render = () => crystal.setAttribute('transform', `translate(${cx - NAV.crystal / 2} ${top0 + shown - NAV.crystal / 2})`);

  // ---------- 跟随与尾迹（仅在移动或光点存在时运行，之后停止） ----------
  function frame(t) {
    raf = 0;
    const dt = lastT ? Math.min(.05, (t - lastT) / 1000) : 1 / 60; lastT = t;
    const prev = shown;
    shown += (target - shown) * (1 - Math.exp(-dt / NAV.follow));
    if (Math.abs(target - shown) < .15) shown = target;
    const moved = shown - prev;
    if (Math.abs(moved) > .02) {
      const d = Math.sign(moved);
      if (dir && d !== dir) for (const p of dots) if (p.alive) p.life = Math.min(p.life, (t - p.born) + 120);   // 反向：旧光点很快消失
      dir = d;
      const T = NAV.trail;
      if (Math.abs(shown - lastEmitY) >= T.minMove && t - lastEmitT >= T.every) {   // 按时间与距离限频，与滚动事件频率、刷新率无关
        const p = dots.find(q => !q.alive);
        if (p) {
          Object.assign(p, { alive: true, born: t, life: T.life[0] + Math.random() * (T.life[1] - T.life[0]), y: prev, side: (Math.random() - .5) * 2,
            r: T.radius[0] + Math.random() * (T.radius[1] - T.radius[0]) });
          lastEmitY = shown; lastEmitT = t;
        }
      }
    }
    let alive = false;
    for (const p of dots) {
      if (!p.alive) continue;
      const k = (t - p.born) / p.life;
      if (k >= 1) { p.alive = false; p.el.setAttribute('r', '0'); continue; }
      alive = true;
      p.el.setAttribute('cx', (cx + p.side * NAV.trail.spread * k).toFixed(2)); p.el.setAttribute('cy', (top0 + p.y).toFixed(2));
      p.el.setAttribute('r', (p.r * (1 - .5 * k)).toFixed(2)); p.el.setAttribute('opacity', (NAV.trail.alpha * (1 - k) ** 1.5).toFixed(3));
    }
    render();
    if ((shown !== target || alive) && !detailOpen && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function clearDots() { for (const p of dots) { p.alive = false; p.el.setAttribute('r', '0'); } }

  // ---------- 点击：真实锚点；平滑滚动（减少动态时直接定位）；不新增历史记录 ----------
  links.forEach((a, i) => {
    a.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      window.scrollTo({ top: Math.min(tops[i], maxScroll), behavior: reduce.matches ? 'auto' : 'smooth' });
      history.replaceState(history.state, '', `${location.pathname}${location.search}${i === 0 ? '' : a.hash}`);
      const wasMenu = mode === 'compact';
      if (wasMenu) closeMenu(false);
      // 焦点移到目标栏目（不额外滚动），键盘用户可从该处继续阅读
      const s = sections[i];
      if (!s.hasAttribute('tabindex')) s.setAttribute('tabindex', '-1');
      s.focus({ preventScroll: true });
    });
    const hover = on => nodes[i].classList.toggle('is-hover', on);
    a.addEventListener('mouseenter', () => hover(true)); a.addEventListener('mouseleave', () => hover(false));
    a.addEventListener('focus', () => hover(true)); a.addEventListener('blur', () => hover(false));
  });

  // ---------- 收起模式：Sections 按钮 ----------
  function closeMenu(returnFocus) {
    if (mode !== 'compact') return;
    list.hidden = true; toggle.setAttribute('aria-expanded', 'false');
    if (returnFocus) toggle.focus();
  }
  toggle.addEventListener('click', () => {
    const open = list.hidden;
    list.hidden = !open; toggle.setAttribute('aria-expanded', String(open));
    if (open) (links[active] || links[0]).focus();
  });
  document.addEventListener('click', event => { if (mode === 'compact' && !list.hidden && !nav.contains(event.target)) closeMenu(false); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && mode === 'compact' && !list.hidden) closeMenu(true); });

  // ---------- 事件：滚动只读 scrollY；布局变化时重新测量 ----------
  window.addEventListener('scroll', () => sync(false), { passive: true });
  let queued = 0;
  const remeasure = () => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; measure(); }); };
  window.addEventListener('resize', remeasure);
  window.addEventListener('load', remeasure);
  document.fonts?.ready.then(remeasure);
  new ResizeObserver(remeasure).observe(document.querySelector('.home-reading') || document.body);
  reduce.addEventListener('change', () => sync(true));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(true); });
  // 详情打开：导航隐藏（CSS）并停止绘制；关闭后按当前滚动位置恢复
  document.addEventListener('salt:detail', event => {
    detailOpen = event.detail.open;
    if (detailOpen) { cancelAnimationFrame(raf); raf = 0; clearDots(); } else remeasure();
  });
  measure();
})();
