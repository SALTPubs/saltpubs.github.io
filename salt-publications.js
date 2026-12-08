/* 复用 json/publications.json 的 publicationsL；保留年份锚点、原始字段和 BibTeX。
   root 为 publications.html 的 document，或首页详情层中载入的同一段论文页内容。 */
window.initPublicationList = root => {
  const rows = [];
  const search = root.querySelector('#publication-search');
  const year = root.querySelector('#publication-year');
  const status = root.querySelector('#publication-count');
  if (!search || !year) return;
  const publications = window.publicationsL || [];
  const years = [...new Set(publications.map(p => String(p.entryTags.YEAR)))].sort().reverse();
  for (const value of years) year.add(new Option(value, value));
  year.add(new Option('Older', 'older'));
  for (const ref of publications) {
    const tags = ref.entryTags;
    let heading = root.querySelector(`[id="${tags.YEAR}"]`);
    if (!heading) {
      const section = document.createElement('div'); section.className = 'content';
      heading = document.createElement('h3'); heading.id = tags.YEAR; heading.textContent = tags.YEAR;
      section.append(heading);
      root.querySelector('#older').parentElement.before(section);
    }
    const article = document.createElement('article'); article.className = 'publication';
    const authors = document.createElement('div'); authors.className = 'pub-authors'; authors.textContent = tags.AUTHOR || '';
    const title = document.createElement('div'); title.className = 'pub-title';
    // The existing dataset includes trusted repository-authored HTML links in titles.
    title.innerHTML = tags.TITLE || '';
    const venue = document.createElement('div'); venue.className = 'pub-venue';
    venue.innerHTML = [tags.BOOKTITLE || tags.JOURNAL, tags.YEAR, tags.ADDITIONAL_INFO].filter(Boolean).join(' · ');
    const details = document.createElement('details');
    details.id = ref.citationKey;
    const summary = document.createElement('summary'); summary.textContent = 'BibTeX';
    const bib = document.createElement('pre');
    bib.textContent = `@${ref.entryType.toLowerCase()}{${ref.citationKey},\n` +
      Object.entries(tags).map(([key,value]) => `  ${key.toLowerCase()} = {${String(value).replace(/[\r\n\t]/g,' ').replace(/\s\s+/g,' ')}},`).join('\n') + '\n}';
    details.append(summary,bib);
    article.append(authors,title,venue,details);
    heading.parentElement.append(article);
    rows.push({ element:article, year:String(tags.YEAR), text:article.textContent.toLowerCase() });
  }
  const older = root.querySelector('#older');
  for (const p of older.parentElement.querySelectorAll('p')) rows.push({element:p, year:'older', text:p.textContent.toLowerCase()});
  function filter() {
    const query = search.value.trim().toLowerCase();
    let shown = 0;
    for (const row of rows) {
      row.element.hidden = !((!year.value || row.year === year.value) && (!query || row.text.includes(query)));
      if (!row.element.hidden) shown++;
    }
    for (const section of root.querySelectorAll('.content')) {
      if (section.querySelector('#patent')) continue;
      if (section.querySelector('.publication-filters')) {
        const heading=section.querySelector('h3');
        if(heading)heading.hidden=!rows.some(row=>section.contains(row.element)&&!row.element.hidden);
        continue;
      }
      if (section.querySelector('.publication') || section.contains(older)) {
        section.hidden = !rows.some(row => section.contains(row.element) && !row.element.hidden);
      }
    }
    status.textContent = `${shown} of ${rows.length} publications shown`;
  }
  search.addEventListener('input',filter); year.addEventListener('change',filter);
  // 年份导航始终能访问完整分组，不被之前的筛选状态挡住。
  root.querySelectorAll('#subcontent a').forEach(a => a.addEventListener('click', () => {
    search.value=''; year.value=''; filter();
  }));
  filter();
};
if (document.body.classList.contains('page-publications')) window.initPublicationList(document);
