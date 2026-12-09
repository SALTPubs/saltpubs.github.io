/* 首页统一详情层：研究主题、成员、论文、新闻、资助与合作共用同一个 <dialog>。
   状态写在 ?view= 中，可分享、刷新恢复，并与浏览器后退同步；各入口的 href 保留为独立页面后备路径。 */
(() => {
  'use strict';
  const layer = document.getElementById('detail-layer');
  if (!layer || typeof layer.showModal !== 'function') return; // 不支持 dialog 时，入口按原链接打开独立页面
  const scroller = layer.querySelector('.detail-scroll');
  const body = layer.querySelector('.detail-body');
  const closeButton = layer.querySelector('.detail-close');
  const themes = window.researchThemes || [];
  const team = window.SALTPeople;
  const funding = window.fundingData || { grants: [], sponsors: [], currentCollaborators: [], pastCollaborators: [] };
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const researchVideo = {
    'human-ai': { src: 'images/ocean-atlas/videos/web/human-ai-motion.mp4', position: '50% 48%' },
    privacy: { src: 'images/ocean-atlas/videos/web/privacy-motion.mp4', position: '49% 48%' },
    past: { src: 'images/ocean-atlas/videos/web/past-projects-motion.mp4', position: '52% 46%' }
  };
  const detailPlaybackRate = .6;

  const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const head = (eyebrow, title, extra = '') =>
    `<header class="detail-head"><p class="eyebrow">${eyebrow}</p><h2 id="detail-title" tabindex="-1">${title}</h2>${extra}</header>`;
  // 只列出有内容的分组，作为详情内的跳转目录。
  const jumps = groups => groups.length > 1
    ? `<nav class="detail-jumps" aria-label="On this page">${groups.map(([id, label]) => `<a href="#${id}">${label}</a>`).join('')}</nav>` : '';

  const scripts = new Map();
  function loadScript(src) {
    if (!scripts.has(src)) scripts.set(src, new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src; script.onload = resolve; script.onerror = () => { scripts.delete(src); reject(new Error(src)); };
      document.head.append(script);
    }));
    return scripts.get(src);
  }

  // ---------- Research ----------
  // 与 research.html 原有 “Related publications” 的拼接格式一致。
  const citation = p => [p.entryTags.AUTHOR, p.entryTags.TITLE, p.entryTags.BOOKTITLE || p.entryTags.JOURNAL, p.entryTags.YEAR].filter(Boolean).join(', ');
  const publicationsFor = key => key ? (window.publicationsL || []).filter(p => p.publicationKey === key) : [];
  const memberList = members => `<ul class="detail-list">${members.map(m => `<li>${m.url ? `<a href="${esc(m.url)}">${esc(m.name)}</a>` : esc(m.name)}${m.note ? ` (${esc(m.note)})` : ''}</li>`).join('')}</ul>`;
  const researchCover = theme => {
    const motion = researchVideo[theme.id];
    const video = motion ? `<video class="research-cover-video" muted loop playsinline preload="none" poster="${esc(theme.cover)}" data-src="${esc(motion.src)}" style="object-position:${motion.position}" aria-hidden="true"></video>` : '';
    return `<div class="research-cover-media"><img src="${esc(theme.cover)}" alt="" width="1122" height="1402" draggable="false">${video}</div>`;
  };
  function researchView(theme) {
    return {
      layout: 'split',
      async render() {
        await loadScript('json/publications.json').catch(() => {}); // 论文数据缺失时仍显示项目，只省略论文模块
        const past = theme.status === 'past';
        const eyebrow = `${theme.number} / ${past ? 'Past Projects · Historical record' : 'Research'}`;
        const projects = theme.projects.map(project => {
          const pubs = publicationsFor(project.publicationKey);
          return `<article class="detail-project" id="d-${esc(project.id)}"><h4>${project.title}</h4>
            <p>${project.image ? `<img class="wrap-image" src="${esc(project.image)}" alt="${esc(project.imageAlt || '')}">` : ''}${project.body}</p>
            ${project.members?.length ? `<h5>Members</h5>${memberList(project.members)}` : ''}
            ${pubs.length ? `<h5>Related publications</h5><ul class="detail-pubs">${pubs.map(p => `<li>${citation(p)}</li>`).join('')}</ul>` : ''}</article>`;
        }).join('');
        const themePubs = theme.publications.map(key => publicationsFor(key)).flat();
        return `<div class="research-detail"><div class="research-cover">${researchCover(theme)}</div><div class="research-text" tabindex="0" role="region" aria-labelledby="detail-title">` +
          head(eyebrow, esc(theme.title), theme.intro ? `<p class="detail-intro">${theme.intro}</p>` : '') +
          `<section class="detail-group" aria-labelledby="d-projects"><h3 id="d-projects">${past ? 'Past projects' : 'Projects'}</h3>${projects}</section>` +
          (theme.members.length ? `<section class="detail-group" aria-labelledby="d-members"><h3 id="d-members">Members</h3>${memberList(theme.members)}</section>` : '') +
          (themePubs.length ? `<section class="detail-group" aria-labelledby="d-pubs"><h3 id="d-pubs">Related publications</h3><ul class="detail-pubs">${themePubs.map(p => `<li>${citation(p)}</li>`).join('')}</ul></section>` : '') +
          `</div></div>`;
      }
    };
  }

  // ---------- People：渲染逻辑在 salt-people.js（与 people.html 共用） ----------
  const peopleView = {
    render: () => head('SALT Lab / People', 'People') + team.directory({ directors: 'd-directors', current: 'd-current', alumni: 'd-alumni' }),
    after: root => team.fixAvatars(root)
  };

  // ---------- Publications：载入 publications.html 的同一段内容与筛选脚本 ----------
  const publicationsView = {
    fallback: 'publications.html',
    async render() {
      const [response] = await Promise.all([fetch('publications.html'), loadScript('json/publications.json'), loadScript('salt-publications.js')]);
      if (!response.ok) throw new Error(response.status);
      const layout = new DOMParser().parseFromString(await response.text(), 'text/html').querySelector('.reading-layout');
      if (!layout || !window.initPublicationList) throw new Error('Publications unavailable');
      const wrap = document.createElement('div');
      wrap.innerHTML = head('SALT Lab / Publications', 'Publications');
      wrap.append(document.importNode(layout, true));
      return wrap;
    },
    after(root) { window.initPublicationList(root); }
  };

  // ---------- News ----------
  const newsView = {
    render() {
      const list = document.createElement('div');
      list.innerHTML = head('SALT Lab / News', 'News archive', '<p class="muted">From the lab archive</p>');
      const entries = document.createElement('div'); entries.className = 'detail-news';
      if (Array.isArray(window.newsList) && window.renderNewsEntry) entries.append(...window.newsList.map(window.renderNewsEntry));
      else entries.textContent = 'Lab news could not be loaded. Please refresh the page.';
      list.append(entries);
      return list;
    }
  };

  // ---------- Funding & Partnerships：资助与合作关系分开呈现 ----------
  const logos = (list, cls = 'partner-logos') => `<ul class="${cls}">${list.map(item => `<li><a href="${esc(item.url)}">${item.logo
    ? `<img src="${esc(item.logo)}" height="${item.height}" alt="${esc(item.name)}" loading="lazy">` : `<span class="partner-wordmark">${esc(item.name)}</span>`}</a></li>`).join('')}</ul>`;
  const fundingView = {
    render() {
      const partnerGroups = [['Current Collaborators', funding.currentCollaborators], ['Past Collaborators', funding.pastCollaborators]].filter(([, list]) => list.length);
      return head('SALT Lab / Support', 'Funding &amp; Partnerships') + jumps([['d-funding', 'Grants &amp; Funding'], ['d-partners', 'Partners &amp; Collaborators']]) +
        `<section class="detail-group" id="d-funding" aria-labelledby="d-funding-title"><h3 id="d-funding-title">Grants &amp; Funding</h3>
          ${funding.sponsors.length ? `<h4 class="detail-subhead">Sponsors</h4>${logos(funding.sponsors, 'sponsor-logos')}` : ''}
          <h4 class="detail-subhead">Award history</h4><p class="muted">Dates as recorded</p>
          <div class="grant-list">${funding.grants.map(g => `<p>${g}</p>`).join('')}</div></section>` +
        `<section class="detail-group" id="d-partners" aria-labelledby="d-partners-title"><h3 id="d-partners-title">Partners &amp; Collaborators</h3>
          ${partnerGroups.map(([label, list]) => `<h4 class="detail-subhead">${label}</h4>${logos(list)}`).join('')}</section>`;
    }
  };

  const views = { people: peopleView, publications: publicationsView, news: newsView, funding: fundingView };
  themes.forEach(theme => { views[`research/${theme.id}`] = researchView(theme); });

  // ---------- 首页概览（依赖同一份数据） ----------
  const homeDirectors = document.getElementById('directors');
  if (homeDirectors) { homeDirectors.innerHTML = team.people.directors.map(d => team.directorCard(d, false)).join(''); team.fixAvatars(homeDirectors); }
  const homeMembers = document.getElementById('home-members');
  if (homeMembers && team.students.length) {
    // 按姓氏顺序输出：从左到右、从上到下。
    homeMembers.innerHTML = `<div class="student-grid" role="list" aria-labelledby="students-label">${team.students.map(m => team.gridCard(m).replace('<article class="member', '<article role="listitem" class="member')).join('')}</div>`;
    homeMembers.hidden = false;
    team.fixAvatars(homeMembers);
  }
  const grants = document.getElementById('grants');
  if (grants && funding.grants.length) {
    // Use featured grants for homepage overview (hand-picked, not auto-generated)
    const featuredGrants = funding.featured || funding.grants.slice(0, 3);
    const items = featuredGrants.map(html => {
      const holder = document.createElement('div'); holder.innerHTML = html;
      const text = holder.textContent.trim();
      
      // Extract date
      const date = text.match(/^\([^)]*\)/)?.[0] || '';
      
      // For featured entries, render the HTML after the date as-is to preserve links
      if (funding.featured && funding.featured.includes(html)) {
        // Extract everything after the date from the original HTML
        const dateMatch = html.match(/^\([^)]*\)/);
        const afterDateHtml = dateMatch ? html.substring(dateMatch[0].length).trim() : html;
        
        // Sanitize: allow only <a> tags with href and class attributes
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = afterDateHtml;
        
        // Process links: keep href and class, remove other attributes
        const links = tempDiv.querySelectorAll('a');
        links.forEach(link => {
          const href = link.getAttribute('href');
          const cls = link.getAttribute('class');
          const text = link.textContent;
          link.outerHTML = `<a href="${esc(href || '')}" class="${esc(cls || 'text_href')}">${esc(text)}</a>`;
        });
        
        // Get sanitized HTML and style links as bold like sponsor names
        const sanitizedHtml = tempDiv.innerHTML
          .replace(/<a /g, '<a style="font-weight:600" ') // Make links bold like sponsors
          .replace(/&lt;/g, '<').replace(/&gt;/g, '>'); // Unescape for rendering
        
        return `<li><span class="overview-date">${esc(date)}</span> ${sanitizedHtml}</li>`;
      }
      
      // For non-featured entries, use the existing parser
      // Extract first amount only - must end with digit, not comma
      const amountMatch = text.match(/\$\d{1,3}(?:,\d{3})*(?:\s*\([^)]*\))?/);
      const amount = amountMatch ? amountMatch[0] : '';
      
      // Get text between date and amount, stopping before ", $amount" or ", PI"
      const afterDate = text.substring(date.length).trim();
      let beforeAmount = afterDate;
      if (amount) {
        const amountIdx = afterDate.indexOf(amount);
        if (amountIdx > 0) {
          // Take text up to amount, strip trailing comma/comma-space
          beforeAmount = afterDate.substring(0, amountIdx).replace(/,\s*$/, '').trim();
        }
      } else {
        // No amount found, stop at ", PI" if present
        const piIdx = afterDate.indexOf(', PI');
        if (piIdx > 0) {
          beforeAmount = afterDate.substring(0, piIdx).trim();
        }
      }
      
      const firstLink = holder.querySelector('a');
      let sponsor = '';
      let title = '';
      
      if (firstLink && (afterDate.startsWith('<') || html.trim().substring(date.length).trim().startsWith('<'))) {
        // Old format: starts with linked program name (e.g. <a>NSF AI Institute...</a>, $amount, PI, ...)
        sponsor = firstLink.textContent.trim();
        // Check if there's a colon IMMEDIATELY after the link (before amount)
        const afterLinkHtml = html.substring(html.indexOf('</a>') + 4).trim();
        const colonBeforeAmount = afterLinkHtml.startsWith(':');
        
        if (colonBeforeAmount) {
          // There's a title after the colon
          const afterLinkText = beforeAmount.substring(beforeAmount.indexOf(sponsor) + sponsor.length).trim();
          if (afterLinkText.startsWith(':')) {
            title = afterLinkText.substring(1).trim();
          }
        }
        // If no immediate colon, the linked text is the full title - leave title empty to avoid duplication
      } else {
        // New format: plain text, possibly with links later (e.g. "Program: Title, $amount, PI, Name")
        const colonIdx = beforeAmount.indexOf(':');
        if (colonIdx >= 0) {
          sponsor = beforeAmount.substring(0, colonIdx).trim();
          title = beforeAmount.substring(colonIdx + 1).trim();
        } else {
          title = beforeAmount.trim();
        }
      }
      
      // Truncate title if too long
      if (title.length > 100) title = title.substring(0, 97) + '...';
      
      // Format: "date SPONSOR: title" (no amount on homepage overview)
      return `<li><span class="overview-date">${esc(date)}</span> <strong>${esc(sponsor || 'Grant')}</strong>${title ? `: ${esc(title)}` : ''}</li>`;
    }).join('');
    const more = funding.grants.length - 3;
    grants.insertAdjacentHTML('beforeend', `<ul class="overview-list">${items}</ul>${more > 0 ? `<p class="muted">+ ${more} more award records</p>` : ''}`);
  }
  const sponsors = document.getElementById('sponsors');
  if (sponsors && funding.sponsors.length) sponsors.insertAdjacentHTML('beforeend', logos(funding.sponsors, 'sponsor-logos'));

  // ---------- 打开、切换、关闭与历史记录 ----------
  let isOpen = false, closing = false, current = null, token = 0, restore = null, stopDetailVideo = null;
  const viewFromURL = () => new URLSearchParams(location.search).get('view');
  function urlFor(view) {
    const url = new URL(location.href);
    url.searchParams.delete('view');
    // view 只含字母、数字、- 和 /，直接写入，分享的地址保持可读（不转义 /）。
    if (view) url.search = `${url.search ? `${url.search}&` : '?'}view=${view}`;
    url.hash = '';
    return url;
  }
  const depth = () => history.state?.saltDepth || 0;

  function openLayer(trigger, direct) {
    restore = { scroll: window.scrollY, focus: trigger || document.activeElement, direct };
    isOpen = true;
    document.documentElement.classList.add('detail-open');
    layer.showModal();
    document.dispatchEvent(new CustomEvent('salt:detail', { detail: { open: true } }));
  }
  function startDetailVideo() {
    stopDetailVideo?.(); stopDetailVideo = null;
    const video = body.querySelector('.research-cover-video');
    if (!video) return;
    let failed = false, sourceAttached = false;
    const fallback = () => { failed = true; video.dataset.ready = 'false'; video.pause(); };
    const play = () => {
      if (failed || reduceMotion.matches || document.hidden || !isOpen || !video.isConnected) { video.pause(); return; }
      if (!sourceAttached) { sourceAttached = true; video.src = video.dataset.src; video.load(); }
      video.defaultMuted = true; video.muted = true; video.playsInline = true; video.playbackRate = detailPlaybackRate;
      const result = video.play();
      if (result) result.catch(error => { if (error.name !== 'AbortError' && !reduceMotion.matches && !document.hidden) fallback(); });
    };
    const onPlaying = () => {
      if (reduceMotion.matches || document.hidden || !isOpen) { video.pause(); return; }
      video.playbackRate = detailPlaybackRate; video.dataset.ready = 'true';
    };
    const onVisibility = () => document.hidden ? video.pause() : play();
    const onReduceMotion = () => {
      if (reduceMotion.matches) { video.dataset.ready = 'false'; video.pause(); }
      else play();
    };
    const onRateChange = () => {
      if (Math.abs(video.playbackRate - detailPlaybackRate) > .001) video.playbackRate = detailPlaybackRate;
    };
    video.addEventListener('playing', onPlaying);
    video.addEventListener('error', fallback);
    video.addEventListener('loadedmetadata', onRateChange);
    video.addEventListener('ratechange', onRateChange);
    document.addEventListener('visibilitychange', onVisibility);
    reduceMotion.addEventListener('change', onReduceMotion);
    stopDetailVideo = () => {
      video.pause(); video.dataset.ready = 'false';
      document.removeEventListener('visibilitychange', onVisibility);
      reduceMotion.removeEventListener('change', onReduceMotion);
    };
    play();
  }
  function closeLayer() {
    if (!isOpen) return;
    const view = current;
    isOpen = false; closing = false; current = null; token++;
    stopDetailVideo?.(); stopDetailVideo = null;
    if (layer.open) layer.close();
    document.documentElement.classList.remove('detail-open');
    body.replaceChildren();
    window.scrollTo(0, restore.scroll);
    // 恢复到打开前的入口；直接链接进入时，聚焦首页上对应的入口。
    const target = restore.focus?.isConnected && restore.focus !== document.body ? restore.focus
      : document.querySelector(`main [data-view="${CSS.escape(view || '')}"]`);
    target?.focus({ preventScroll: !restore.direct });
    document.dispatchEvent(new CustomEvent('salt:detail', { detail: { open: false } }));
  }
  async function show(view, trigger, direct) {
    const definition = views[view];
    if (!definition) return;
    if (!isOpen) openLayer(trigger, direct);
    closing = false;
    if (current === view) return;
    stopDetailVideo?.(); stopDetailVideo = null;
    current = view;
    const id = ++token;
    body.setAttribute('aria-busy', 'true');
    body.innerHTML = '<p class="muted detail-loading">Loading…</p>';
    layer.dataset.layout = definition.layout || 'single';
    scroller.scrollTop = 0;
    let content;
    try { content = await definition.render(); }
    catch {
      // 本地以 file:// 打开等无法载入时，转到对应的独立页面。
      if (definition.fallback) { location.assign(definition.fallback); return; }
      content = '<p>This section could not be loaded. Please refresh the page.</p>';
    }
    if (id !== token) return;
    if (typeof content === 'string') body.innerHTML = content; else body.replaceChildren(content);
    body.removeAttribute('aria-busy');
    definition.after?.(body);
    startDetailVideo();
    scroller.scrollTop = 0; // 每次切换内容都回到详情顶部（split 布局下右侧正文是新建元素，天然在顶部）
    body.querySelector('#detail-title')?.focus({ preventScroll: true });
  }
  function navigate(view, trigger) {
    if (!views[view]) return;
    if (view === current) { scroller.scrollTop = 0; body.querySelector('.research-text')?.scrollTo(0, 0); return; }
    history.pushState({ saltDepth: depth() + 1, view }, '', urlFor(view));
    show(view, trigger);
  }
  function requestClose() {
    if (closing) return; // 连按 Esc 时只后退一次
    closing = true;
    if (depth() > 0) history.go(-depth()); // 回到打开详情前的那条记录，popstate 中关闭
    else { history.replaceState(null, '', urlFor(null)); closeLayer(); }
  }

  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-view]');
    if (!trigger || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(trigger.dataset.view, trigger);
  });
  // 详情内的页内锚点（如论文年份）只在详情内滚动，不改动地址栏。
  body.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    const target = link && document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!target || !body.contains(target)) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
  });
  closeButton.addEventListener('click', requestClose);
  layer.addEventListener('cancel', event => { event.preventDefault(); requestClose(); }); // Esc
  layer.addEventListener('close', () => { if (isOpen) requestClose(); }); // 浏览器强制关闭时同步地址
  window.addEventListener('popstate', () => {
    const view = viewFromURL();
    if (view && views[view]) show(view); else closeLayer();
  });

  // Logo：首页上直接回到顶部。
  document.querySelector('.atlas-brand')?.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  });

  const initial = viewFromURL();
  if (initial && views[initial]) {
    history.replaceState({ saltDepth: 0, view: initial }, '', location.href);
    show(initial, null, true);
  } else if (initial) history.replaceState(null, '', urlFor(null));
})();
