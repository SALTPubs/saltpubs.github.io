/* people.html：用共享成员数据渲染完整名单，沿用旧页面锚点。 */
(() => {
  'use strict';
  const root = document.getElementById('people-directory');
  if (!root || !window.SALTPeople) return;
  root.innerHTML = window.SALTPeople.directory({ directors: 'faculty', current: 'students', alumni: 'alumni' });
  window.SALTPeople.fixAvatars(root);
  // 渲染后再按地址中的锚点定位（旧链接如 people.html#alumni）。
  if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
})();
