import { mkdir, writeFile, copyFile, cp, rm, readFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { root,loadContent,validateContent } from './validate-content.mjs';
import { layout } from '../src/components/layout.mjs';
import { home } from '../src/pages/home.mjs';
import { archive } from '../src/pages/archive.mjs';
import { project } from '../src/pages/project.mjs';
import { articleListing, articlePage } from '../src/pages/article.mjs';
import { escapeHTML as e,published } from '../src/components/shared.mjs';
import { coverImage } from '../src/components/media.mjs';
import { cvPDF } from './cv-pdf.mjs';
import { contactConfig } from './contact-config.mjs';
import { owner } from '../src/pages/owner.mjs';
export async function build({outDir=path.join(root,'dist'),data=null}={}){
 const source=data||await loadContent();await validateContent(source);
 const content={...source};
 for(const name of ['skills','experience','education','certifications','achievements','categories'])content[name]=source[name].filter(item=>!item.visibility||item.visibility==='published');
 const contact=contactConfig();
 const ownerUrl=process.env.SUPABASE_URL?.trim()||'';
 const ownerKey=process.env.SUPABASE_PUBLISHABLE_KEY?.trim()||'';
 if (Boolean(ownerUrl)!==Boolean(ownerKey)) throw new Error('SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY must be configured together');
 if (ownerUrl && !/^https:\/\/[^/]+\.supabase\.co\/?$/.test(ownerUrl)) throw new Error('SUPABASE_URL must be a Supabase HTTPS project URL');
 const resolved=path.resolve(outDir);if(resolved===root||!resolved.startsWith(root+path.sep))throw new Error('Build output must be inside the workspace and cannot be its root');
 await rm(resolved,{recursive:true,force:true});await mkdir(resolved,{recursive:true});
 await cp(path.join(root,'public'),resolved,{recursive:true});await mkdir(path.join(resolved,'assets'),{recursive:true});
 await cp(path.join(root,'src/scripts'),path.join(resolved,'assets'),{recursive:true});
 const manageDir=path.join(resolved,'manage');
 try {
  await cp(path.join(root,'owner-dashboard/build'),manageDir,{recursive:true});
  const dashboardIndex=path.join(manageDir,'index.html');
  let dashboard=await readFile(dashboardIndex,'utf8');
  dashboard=dashboard.replaceAll('__SUPABASE_URL__',ownerUrl).replaceAll('__SUPABASE_PUBLISHABLE_KEY__',ownerKey);
  await writeFile(dashboardIndex,dashboard);
 } catch {
  await mkdir(manageDir,{recursive:true});
  await writeFile(path.join(manageDir,'index.html'),`<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Owner workspace setup pending</title></head><body><main style="max-width:720px;margin:20vh auto;padding:32px;font-family:system-ui"><p>Portfolio owner workspace</p><h1>Dashboard build pending.</h1><p>The public portfolio remains available. Run <code>npm run dashboard:build</code> after installing dashboard dependencies.</p></main></body></html>`);
 }
 for(const name of ['styles.css','tokens.css','enhancements.css'])await copyFile(path.join(root,'src/styles',name),path.join(resolved,'assets',name));

 // Track routes with their last-modified date for sitemap
 const routes=[];
 const today = new Date().toISOString().slice(0,10);
 async function page(route,opts,lastmod=today){
   const dest=path.join(resolved,route);
   await mkdir(path.dirname(dest),{recursive:true});
   // Enhancement 8: inject per-page preload for cover images
   let extraHead='';
   if(opts.coverSrc){
     const pre=opts.depth?'../'.repeat(opts.depth):'./';
     extraHead=`<link rel="preload" as="image" href="${pre}${e(opts.coverSrc)}">`;
   }
   const html=layout(content,{...opts,canonicalPath:route.replace(/index\.html$/,''),extraHead});
   await writeFile(dest,html);
   routes.push({route,lastmod});
 }

 await page('index.html',{title:'Computer Engineer',body:home(content,{contact}),contactReady:Boolean(contact.ready&&contact.siteKey)});
 await page('projects/index.html',{title:'Project archive',body:archive(content),depth:1,page:'archive'});

 // Project pages — pass cover image src for OG + preload (Enhancement 3 & 8)
 for(const p of published(content.projects).filter(p=>p.caseStudy)){
   const cover=coverImage(p);
   const coverSrc=cover?cover.src:null;
   await page(`projects/${p.id}/index.html`,{title:p.title,description:p.summary,body:project(content,p),depth:2,page:'project',coverSrc},p.reviewedAt||today);
 }

 // Enhancement 1: proper articles listing + individual pages
 const articles=published(content.articles||[]);
 await page('articles/index.html',{title:'Technical notes',page:'articles',depth:1,body:articleListing(content)});
 for(const a of articles){
   await page(`articles/${a.id}/index.html`,{title:a.title,description:a.summary,depth:2,page:'article',body:articlePage(a)},a.publishedAt||today);
 }

 await page('owner/index.html',{title:'Private inbox',depth:1,page:'owner',body:owner()});

 // Enhancement 2: auto-generated CV page from JSON (richer than before)
 const p=content.profile;
 const cvBody=`<article class="wrap cv-page">
  <h1>${e(p.name)}</h1>
  <p class="cv-role">${e(p.title)}</p>
  <p class="cv-location">${e(p.location)} · <a href="${e(p.linkedin)}">LinkedIn</a> · <a href="${e(p.github)}">GitHub</a></p>
  <p>${e(p.intro)}</p>
  <div class="actions">
    <a class="button primary" href="./fares-dkhili.pdf" download>Download PDF</a>
    <button type="button" class="button secondary enhancement" data-print-cv>Print this CV</button>
  </div>
  <h2>Professional experience</h2>
  ${content.experience.map(x=>`<article class="cv-entry">
    <div class="cv-entry-head">
      <h3>${e(x.company)} <span class="cv-role-inline">· ${e(x.title)}</span></h3>
      <span class="mono cv-period">${e(x.period)}</span>
    </div>
    <p class="cv-summary">${e(x.summary)}</p>
    <ul>${x.details.map(t=>`<li>${e(t)}</li>`).join('')}</ul>
    <ul class="tags" aria-label="Technologies">${x.technologies.map(t=>`<li>${e(t)}</li>`).join('')}</ul>
  </article>`).join('')}
  <h2>Education</h2>
  ${content.education.map(x=>`<article class="cv-entry">
    <div class="cv-entry-head">
      <h3>${e(x.title)}</h3>
      <span class="mono cv-period">${e(x.period)}</span>
    </div>
    <p>${e(x.institution)}</p>
    ${x.major?`<p class="cv-detail">Department: ${e(x.department)} · Specialization: ${e(x.specialization)} · Major: ${e(x.major)}</p>`:''}
  </article>`).join('')}
  <h2>Selected engineering work</h2>
  ${published(content.projects).filter(x=>x.featured).map(x=>`<article class="cv-entry">
    <div class="cv-entry-head">
      <h3>${e(x.title)}</h3>
      <span class="status-badge">${e(x.statusLabel)}</span>
    </div>
    <p>${e(x.summary)}</p>
    <ul class="tags" aria-label="Technologies">${x.technologies.slice(0,6).map(t=>`<li>${e(t)}</li>`).join('')}</ul>
  </article>`).join('')}
  <h2>Credentials &amp; achievements</h2>
  ${content.certifications.map(x=>`<p><strong>${e(x.title)}</strong> · ${e(x.issuer)}${x.date?' · '+e(x.date):''}</p>`).join('')}
  ${content.achievements.map(x=>`<p><strong>${x.rank?x.rank+(x.rankSuffix||'')+' place, ':''} ${e(x.event||x.title)}</strong> · ${e(x.organization)} · ${e(x.date)}</p>`).join('')}
  <h2>Languages</h2>
  <p>${p.languages.map(x=>`${e(x.name)}: ${e(x.level)}`).join(' · ')}</p>
  <h2>Community</h2>
  <p>${(p.affiliations||[]).map(x=>`${e(x.name)} (${e(x.period)})`).join(' · ')}</p>
 </article>`;
 await page('cv/index.html',{title:'Professional CV',depth:1,page:'cv',body:cvBody});
 // Use the LaTeX-compiled PDF when the CI step has already placed it in dist/cv/.
 // Fall back to the Node generator when running locally without pdflatex.
 const compiledPDF = path.join(resolved,'cv','fares-dkhili.pdf');
 const hasCompiled = await access(compiledPDF).then(()=>true).catch(()=>false);
 if (!hasCompiled) {
   await writeFile(compiledPDF, cvPDF(content));
 }

 await page('404.html',{title:'Page not found',page:'404',body:`<section class="wrap error-page"><p class="eyebrow">Connection not found</p><h1>This path ends here.</h1><p>The page may have moved. Return to the portfolio or explore the project archive.</p><div class="actions"><a class="button primary" href="${process.env.BASE_PATH||'/'}index.html">Return home</a><a class="text-link" href="${process.env.BASE_PATH||'/'}projects/index.html">Project archive</a></div></section>`});
 await writeFile(path.join(resolved,'.nojekyll'),'');

 const site=process.env.SITE_URL?.replace(/\/$/,'');
 const base=(process.env.BASE_PATH||'/').replace(/\/$/,'');
 const publicRoutes=routes.filter(x=>!['404.html','owner/index.html'].includes(x.route));

 // Enhancement 4: sitemap with <lastmod>
 if(site){
   const sitemapUrls=publicRoutes.map(({route,lastmod})=>`<url><loc>${e(site+base+'/'+route.replace(/index\.html$/,''))}</loc><lastmod>${lastmod}</lastmod></url>`);
   await writeFile(path.join(resolved,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sitemapUrls.join('')}</urlset>`);
   await writeFile(path.join(resolved,'robots.txt'),`User-agent: *\nAllow: /\nDisallow: ${base}/owner/\nDisallow: ${base}/manage/\nSitemap: ${site}${base}/sitemap.xml\n`);
 } else {
   await writeFile(path.join(resolved,'robots.txt'),'User-agent: *\nAllow: /\nDisallow: /owner/\nDisallow: /manage/\n');
 }

 // Enhancement 9: Content Security Policy _headers file for Netlify/Cloudflare Pages/GitHub Pages
 const turnstileSrc = contact.siteKey ? 'https://challenges.cloudflare.com' : '';
 const supabaseSrc = ownerUrl ? ownerUrl : '';
 const imgSrc = `'self' data:${supabaseSrc ? ' '+supabaseSrc : ''}`;
 const connectSrc = `'self'${supabaseSrc ? ' '+supabaseSrc+' wss://'+new URL(supabaseSrc).host : ''}`;
 const scriptSrc = `'self'${turnstileSrc ? ' '+turnstileSrc : ''} 'strict-dynamic'`;
 const frameSrc = turnstileSrc ? turnstileSrc : "'none'";
 const csp = [
   `default-src 'self'`,
   `script-src ${scriptSrc}`,
   `style-src 'self' 'unsafe-inline'`,
   `img-src ${imgSrc}`,
   `font-src 'self'`,
   `connect-src ${connectSrc}`,
   `frame-src ${frameSrc}`,
   `object-src 'none'`,
   `base-uri 'self'`,
   `form-action 'self'${supabaseSrc ? ' '+supabaseSrc : ''}`,
 ].join('; ');
 const headersContent = `/*\n  X-Frame-Options: DENY\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n  Content-Security-Policy: ${csp}\n`;
 await writeFile(path.join(resolved,'_headers'),headersContent);

 // Enhancement 10: CMS draft status indicator (private JSON for dashboard awareness)
 if(ownerUrl){
   const draftProjects=source.projects.filter(x=>x.visibility==='draft').length;
   const draftArticles=(source.articles||[]).filter(x=>x.visibility==='draft').length;
   const statusJson=JSON.stringify({builtAt:new Date().toISOString(),draftCount:draftProjects+draftArticles,draftProjects,draftArticles,publishedProjects:published(content.projects).length,publishedArticles:articles.length});
   const statusDir=path.join(resolved,'manage');await mkdir(statusDir,{recursive:true});
   await writeFile(path.join(statusDir,'build-status.json'),statusJson);
 }

 console.log(`Built ${routes.length} pages; ${published(content.projects).length} archive entries; ${content.skills.length} evidenced skills; ${articles.length} article(s).`);
 return{routes:routes.map(r=>r.route),outDir:resolved};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))await build();
