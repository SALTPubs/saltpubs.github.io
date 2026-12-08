/* 仅主站页面加载：图片替代文字和旧新闻数据的渐进增强。 */
(() => {
  'use strict';
  // 声呐按钮：给主按钮补上细箭头类名与 4px 圆点（含两道波纹环）；可对后续动态生成的按钮重复调用。
  function sonarize(root = document) {
    root.querySelectorAll('.view-link, .relatedPublications').forEach(btn => {
      if (btn.querySelector('.sonar')) return;
      const arrow = [...btn.querySelectorAll('span[aria-hidden="true"]')].find(s => s.textContent.trim() === '→');
      if (arrow) arrow.classList.add('sonar-arrow');
      else if (!btn.textContent.trim().endsWith('+')) { const a = document.createElement('span'); a.className = 'sonar-arrow'; a.setAttribute('aria-hidden', 'true'); a.textContent = '→'; btn.append(a); }
      const dot = document.createElement('span'); dot.className = 'sonar'; dot.setAttribute('aria-hidden', 'true'); dot.innerHTML = '<i></i><i></i>';
      btn.append(dot);
    });
  }
  window.SALTSonar = sonarize;
  window.addEventListener('DOMContentLoaded', () => {
    sonarize();
    document.querySelectorAll('.site-main :is(.peoplePic,.peoplepic,.advisorPic) img').forEach(img => {
      const description=img.parentElement.parentElement.nextElementSibling;
      if(!img.alt && description)img.alt=description.querySelector('a')?.textContent.trim() || '';
    });
    const news = document.getElementById('newsDiv');
    if (!news) return;
    if (!Array.isArray(window.newsList)) {
      news.textContent = 'Lab news could not be loaded. Please refresh the page.';
      return;
    }
    // 保留原 newsList / newsItem 数据格式及 HTML；修复旧数据的反引号链接语法。
    const entry = item => {
      const p = document.createElement('p');
      p.className = 'news-entry';
      p.innerHTML = item.newsItem.replace(/href=`([^']+)'/g, 'href="$1"');
      return p;
    };
    // 首页只列前 3 条（原数据无日期字段，因此不显示日期）；完整记录在详情层的新闻归档中。
    window.renderNewsEntry = entry;
    news.replaceChildren(...window.newsList.slice(0, 3).map(entry));
    if (window.newsList.length > 3) {
      const actions = document.createElement('p');
      actions.className = 'section-actions';
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'view-link'; button.dataset.view = 'news';
      button.innerHTML = `View news archive (${window.newsList.length}) <span aria-hidden="true">→</span>`;
      actions.append(button);
      news.append(actions);
      sonarize(actions);
    }
  });
  // 延续原站分析标识，但本地预览不请求第三方脚本、不发送浏览数据。
  if (location.hostname === 'socialcomputing.web.illinois.edu' || location.hostname === 'salt.ischool.illinois.edu') {
    window.GoogleAnalyticsObject = 'ga';
    window.ga = window.ga || function () { (window.ga.q = window.ga.q || []).push(arguments); };
    window.ga.l = Date.now();
    const script = document.createElement('script');
    script.async = true; script.src = 'https://www.google-analytics.com/analytics.js';
    document.head.append(script);
    window.ga('create', 'UA-59962217-1', 'auto'); window.ga('send', 'pageview');
  }
})();
