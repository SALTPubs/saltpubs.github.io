/* 成员渲染：首页、详情窗口与 people.html 共用 json/people.js，避免维护两份名单。
   头像统一为正方形容器内的圆形裁剪；不绑定详情入口；照片缺失或载入失败时显示姓名首字母。 */
window.SALTPeople = (() => {
  'use strict';
  const people = window.peopleData || { directors: [], advisors: [], current: [], alumni: [] };
  const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const surname = m => m.name.trim().split(/\s+/).pop();
  const students = [...people.current].sort((a, b) => surname(a).localeCompare(surname(b)));
  const initials = name => { const parts = name.trim().split(/\s+/); return (parts[0][0] + (parts.length > 1 ? parts.at(-1)[0] : '')).toUpperCase(); };
  // name 仅用于首字母占位；头像为装饰（姓名紧随其后），alt 为空。
  const avatar = (photo, position, name, extra = '') => photo
    ? `<img class="member-photo${extra}" src="${esc(photo)}" alt="" width="96" height="96" loading="lazy" draggable="false" data-initials="${esc(initials(name))}"${position ? ` style="object-position:${esc(position)}"` : ''}>`
    : `<span class="member-photo member-initials${extra}" aria-hidden="true">${esc(initials(name))}</span>`;
  const memberLinks = m => m.links?.length ? `<p class="member-links">${m.links.map(l => `<a href="${esc(l.url)}">${esc(l.label)}</a>`).join('')}</p>` : '';
  const studentCard = (m, full) => `<article class="member">${avatar(m.photo, m.photoPosition, m.name)}<div class="member-text">
      <h4>${esc(m.name)}</h4><p class="member-role">${esc(m.role)}</p>
      ${full ? (m.bio ? `<p class="member-bio">${esc(m.bio)}</p>` : '') + (m.keywords?.length ? `<p class="member-keywords">${m.keywords.map(esc).join(' · ')}</p>` : '')
             : (m.summary ? `<p class="member-bio">${esc(m.summary)}</p>` : '')}
      ${memberLinks(m)}</div></article>`;
  // 首页学生网格：头像 → 姓名 → 短研究方向（focus，来自 summary 原文）→ 个人链接；分组标题已说明身份，不再逐人重复。
  // 头像外包一层圆形容器：悬停时只放大容器内的图片，并承载局部受光层，布局不变。
  const gridCard = m => `<article class="member student-item"><span class="member-photo-wrap">${avatar(m.photo, m.photoPosition, m.name)}</span><div class="member-text">
      <h4>${esc(m.name)}</h4>${m.focus ? `<p class="member-focus">${esc(m.focus)}</p>` : ''}${memberLinks(m)}</div></article>`;
  const directorCard = (d, full) => `<article class="director"><a class="director-photo-link" href="${esc(d.website)}" tabindex="-1" aria-hidden="true">${avatar(d.photo, d.photoPosition, d.name, ' director-photo')}</a><div><p class="eyebrow">${esc(d.role)}</p><h3>${esc(d.name)}</h3><p>${esc(full ? d.bio : d.summary)}</p><a class="text-link" href="${esc(d.website)}">Visit ${esc(d.name)}’s website ↗</a></div></article>`;
  // 完整成员列表：PI → 当前 PhD → 往届。ids 为各分组锚点（详情窗口与 people.html 各自命名）。
  function directory(ids) {
    const groups = [], parts = [];
    const add = (id, title, html) => {
      groups.push([id, title]);
      parts.push(`<section class="detail-group" id="${id}" aria-labelledby="${id}-title"><h3 id="${id}-title">${title}</h3>${html}</section>`);
    };
    add(ids.directors, 'Lab Directors', `<div class="director-grid">${people.directors.map(d => directorCard(d, true)).join('')}</div>`);
    if (students.length) add(ids.current, 'Current PhD Students', `<div class="member-grid member-grid-full">${students.map(m => studentCard(m, true)).join('')}</div>`);
    if (people.alumni.length) add(ids.alumni, 'Alumni', `<p class="muted">Doctoral graduates first, then other alumni; each group listed alphabetically by last name.</p><ul class="detail-list detail-alumni">${people.alumni.map(a => `<li>${a}</li>`).join('')}</ul>`);
    const jumps = groups.length > 1 ? `<nav class="detail-jumps" aria-label="On this page">${groups.map(([id, label]) => `<a href="#${id}">${label}</a>`).join('')}</nav>` : '';
    return jumps + parts.join('');
  }
  function fixAvatars(root) {
    root.querySelectorAll('img.member-photo').forEach(img => img.addEventListener('error', () => {
      const span = document.createElement('span');
      span.className = img.className.replace('member-photo', 'member-photo member-initials'); span.setAttribute('aria-hidden', 'true'); span.textContent = img.dataset.initials;
      img.replaceWith(span);
    }, { once: true }));
  }
  return { people, students, directorCard, studentCard, gridCard, directory, fixAvatars };
})();
