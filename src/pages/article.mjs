import { escapeHTML as e, published } from '../components/shared.mjs';

/** Approximate reading time: 200 wpm, 1 minute minimum. */
function readingTime(article) {
  const text = [article.summary, ...( article.sections || []).flatMap(s => s.paragraphs)].join(' ');
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

/** Format ISO date as "21 November 2026". */
function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso + 'T00:00:00Z');
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export function articleListing(data) {
  const articles = published(data.articles || []);
  const items = articles.map(a => {
    const mins = readingTime(a);
    return `<article class="article-row">
  <div class="article-meta mono">${a.publishedAt ? `<span>${e(formatDate(a.publishedAt))}</span><span class="article-sep">·</span>` : ''}<span>${mins} min read</span></div>
  <h2 class="article-title"><a href="./${e(a.id)}/index.html">${e(a.title)}</a></h2>
  <p class="article-summary">${e(a.summary)}</p>
  <a class="text-link" href="./${e(a.id)}/index.html">Read the note</a>
</article>`;
  }).join('');

  return `<section class="page-intro wrap" id="articles">
  <p class="eyebrow">Technical notes</p>
  <h1>Notes from<br><em>the workbench.</em></h1>
  <p class="lead">Short write-ups on specific problems, decisions, and patterns encountered during projects and internships.</p>
</section>
<section class="wrap article-listing">
  ${articles.length
    ? `<p class="result-count">${articles.length} ${articles.length === 1 ? 'note' : 'notes'}</p>${items}`
    : `<div class="empty-notes"><p>No standalone notes have been published yet. The project studies document the current engineering work and its source material.</p><a class="button secondary" href="../projects/index.html">Explore the project studies</a></div>`
  }
</section>`;
}

export function articlePage(a) {
  const mins = readingTime(a);
  const dateStr = formatDate(a.publishedAt);
  return `<article class="wrap article-page" data-reading-progress>
  <nav class="breadcrumbs" aria-label="Breadcrumb">
    <a href="../../index.html">Home</a><span>/</span>
    <a href="../index.html">Technical notes</a><span>/</span>
    <span>${e(a.title)}</span>
  </nav>
  <header class="article-header">
    <p class="eyebrow">Technical note</p>
    <h1>${e(a.title)}</h1>
    <div class="article-byline mono">
      ${dateStr ? `<span>${e(dateStr)}</span><span class="article-sep">·</span>` : ''}
      <span>${mins} min read</span>
    </div>
    <p class="lead">${e(a.summary)}</p>
  </header>
  <div class="article-body">
    ${(a.sections || []).map(s => `<section id="${e(s.id)}">
      <h2>${e(s.title)}</h2>
      ${s.paragraphs.map(p => `<p>${e(p)}</p>`).join('')}
    </section>`).join('')}
  </div>
  <footer class="article-foot">
    <a class="button secondary" href="../index.html">Back to technical notes</a>
  </footer>
</article>
<div class="reading-progress-bar" aria-hidden="true" role="presentation"></div>`;
}
