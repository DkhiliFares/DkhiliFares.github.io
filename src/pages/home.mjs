import { escapeHTML as e, tags, evidenceLabel, published } from '../components/shared.mjs';
import { fieldSVG, architecture } from '../components/graphics.mjs';
import { coverImage } from '../components/media.mjs';
import { contactForm } from '../components/contact.mjs';
const heading=(label,title,extra='')=>`<div class="section-heading"><div><p class="eyebrow">${label}</p><h2>${title}</h2></div>${extra}</div>`;
export function home(data,{contact={ready:false}}={}) {
  const p=data.profile, projects=published(data.projects), features=projects.filter(p=>p.featured);
  const domainLinks=[['embedded','Embedded systems','STM32 · firmware'],['linux','Linux engineering','Toolchains · kernel'],['networks','Networking','Protocols · infrastructure'],['iot','Connected systems','LoRaWAN · MQTT']];
  const credentialOrganizations=[['NVIDIA','nvidia.webp'],['Cisco','cisco.webp'],['CSF','csf.webp']];
  const skillEvidence=skill=>skill.projects.map(id=>{const project=projects.find(item=>item.id===id);return `<a href="./projects/${project.caseStudy?id+'/index.html':'index.html?q='+encodeURIComponent(project.repositoryName)}" data-evidence-project="${id}">${e(project.title)}</a>`;}).join('');
  return `<section class="hero wrap" id="home"><div class="hero-content"><p class="eyebrow">Computer Engineer / Tunisia</p><h1>Curiosity<br>creates<br><em>connections.</em></h1><p class="hero-intro">${e(p.intro)}</p><div class="actions"><a class="button primary" href="#projects">Explore the work</a><a class="button secondary" href="./cv/fares-dkhili.pdf" download>Download CV</a></div></div><div class="hero-field"><div class="field-caption mono">A field of connected disciplines</div>${fieldSVG()}<canvas class="field-canvas" aria-hidden="true"></canvas><div class="field-center" aria-hidden="true"><span>hardware</span><b>↔</b><span>software</span></div>${domainLinks.map(([id,title,subtitle],i)=>`<a class="domain-node domain-${i}" href="#skills-${id}" data-domain-link="${id}"><span class="node-point"></span><strong>${title}</strong><span>${subtitle}</span></a>`).join('')}<button type="button" class="motion-toggle enhancement" aria-pressed="false">Pause field motion</button></div><div class="hero-foot"><span>Faculty of Sciences of Tunis<strong>Computer Engineering</strong></span><span>Engineering experience<strong>STMicroelectronics · Vicom</strong></span><a href="./projects/index.html"><span>The wider field</span><strong>${projects.length} repositories to explore</strong></a></div></section>

<section class="section wrap connected" id="projects">${heading('Engineering work','Ideas become<br><em>working systems.</em>',`<div class="heading-aside"><p>Firmware, operating systems and networks. Each project follows a connection across the stack.</p><a class="text-link" href="./projects/index.html">Explore the complete archive</a></div>`)}
<div class="project-stories">${features.map((p,i)=>`<article class="project-story ${i%2?'reverse':''}" data-project="${p.id}" data-category="${p.category}"><a class="story-figure" href="./projects/${p.id}/index.html" aria-label="Read ${e(p.title)} case study">${coverImage(p)?`<span class="story-visual"><img src="./${e(coverImage(p).src)}" alt="" width="${coverImage(p).width}" height="${coverImage(p).height}" loading="lazy" decoding="async"><span>${coverImage(p).origin==='conceptual'?'Conceptual illustration':'Repository media'}</span></span>`:architecture(p,true)}</a><div class="story-copy"><p class="eyebrow">${e(data.categories.find(c=>c.id===p.category).title)} <span class="separator">/</span> ${e(p.statusLabel)}</p><h3><a href="./projects/${p.id}/index.html">${e(p.title)}</a></h3><p class="story-thesis">${e(p.feature)}</p><p>${e(p.summary)}</p>${tags(p.technologies.slice(0,4))}<div class="story-links"><a class="text-link" href="./projects/${p.id}/index.html">Read the engineering study</a><a href="${p.repository}" class="quiet-link">Source code</a></div></div></article>`).join('')}</div>
<div class="more-work"><p class="eyebrow">Further explorations</p>${projects.filter(p=>p.caseStudy&&!p.featured).map(p=>`<a href="./projects/${p.id}/index.html"><span>${e(p.title)}</span><span class="mono">${e(data.categories.find(c=>c.id===p.category).title)}</span></a>`).join('')}</div></section>

<section class="section skill-section" id="skills">
 <div class="wrap connected">
  ${heading('Technical field map','Knowledge grows<br><em>through connections.</em>',`<p class="heading-aside">Select a discipline, then a skill, to follow its evidence into projects and professional experience.</p>`)}
  <div class="skill-explorer">
   <div class="skill-map">
    <svg viewBox="0 0 600 580" aria-hidden="true">
     <g class="skill-orbits"><circle cx="300" cy="290" r="205"/><ellipse cx="300" cy="290" rx="240" ry="110" transform="rotate(-35 300 290)"/><circle cx="300" cy="290" r="85"/></g>
     <g class="skill-connections">${data.categories.map((c,i)=>{const total=data.categories.length;const a=(i/total)*2*Math.PI-Math.PI/2;const rx=228,ry=214;const ex=300+rx*Math.cos(a),ey=290+ry*Math.sin(a);return `<path data-connection="${c.id}" d="M300 290 Q ${300+Math.cos(a+.4)*120} ${290+Math.sin(a+.4)*120} ${ex.toFixed(1)} ${ey.toFixed(1)}"/>`;}).join('')}</g>
    </svg>
    <div class="map-core" aria-hidden="true">Computer<br><strong>Engineering</strong></div>
    ${data.categories.map((c,i)=>{
      const total=data.categories.length;
      // distribute evenly around the circle, starting at top (−90°)
      const angleDeg=(i/total)*360-90;
      const angleRad=angleDeg*Math.PI/180;
      // radius in percentage units relative to the 600×580 SVG viewBox mapped to the container
      const rx=38,ry=37; // % from centre
      const cx=50+rx*Math.cos(angleRad);
      const cy=50+ry*Math.sin(angleRad);
      return `<a class="skill-orbit" style="left:${cx.toFixed(2)}%;top:${cy.toFixed(2)}%" href="#skills-${c.id}" data-skill-category="${c.id}"><span class="orbit-point"></span><span>${e(c.title)}</span></a>`;
    }).join('')}
    <p class="map-caption mono">Select a connection to explore</p>
   </div>
   <div class="skill-panels">
    ${data.categories.map(c=>`<section class="skill-panel" id="skills-${c.id}" data-skill-panel="${c.id}" aria-labelledby="heading-${c.id}">
     <p class="eyebrow">${e(c.subtitle)}</p><h3 id="heading-${c.id}">${e(c.title)}</h3>
     <div class="skill-items">${data.skills.filter(s=>s.category===c.id).map(s=>{const links=skillEvidence(s);return `<details class="skill-detail" data-skill="${s.id}"><summary><span>${e(s.title)}</span><span class="evidence-type">${e(evidenceLabel[s.evidenceType])}</span></summary>${links ? `<div class="skill-evidence">${links}</div>` : ''}</details>`;}).join('')}</div>
    </section>`).join('')}
   </div>
  </div>
 </div>
</section>

<section class="section wrap connected" id="experience">${heading('Professional experience','From understanding<br><em>to integration.</em>',`<p class="heading-aside">Three internships connecting application development, embedded software and engineering tools.</p>`)}<div class="journey">${data.experience.map(x=>`<article class="journey-entry" id="${x.id}"><div class="journey-year">${x.year}<span class="journey-dot"></span></div><div class="journey-body"><div class="journey-meta"><span>${e(x.period)}</span><span>Tunis, Tunisia</span></div><h3 class="journey-company"><span>${e(x.company)}</span>${x.company==='STMicroelectronics'?'<img src="./images/organizations/stmicroelectronics.webp" alt="STMicroelectronics logo" width="212" height="220" loading="lazy" decoding="async">':''}</h3><p class="role">${e(x.title)}</p><p class="journey-summary">${e(x.summary)}</p><ul class="experience-details">${x.details.map(d=>`<li>${e(d)}</li>`).join('')}</ul>${tags(x.technologies)}</div></article>`).join('')}</div></section>

<section class="education-section section" id="education"><div class="wrap connected">${heading('Academic foundation','An engineer’s<br><em>frame of reference.</em>')}<div class="degree"><div class="degree-identity"><p class="mono">${e(data.education[0].period)}</p><h3>Computer<br>Engineering</h3><div class="degree-orbit" aria-hidden="true"><span></span><span></span><b>FST</b></div></div><div class="degree-detail"><h4>${e(data.education[0].title)}</h4><div class="education-institution"><p class="institution">${e(data.education[0].institution)}</p><img src="./images/organizations/fst.webp" alt="Faculty of Sciences of Tunis logo" width="220" height="220" loading="lazy" decoding="async"></div><dl><div><dt>Department</dt><dd>${e(data.education[0].department)}</dd></div><div><dt>Specialization</dt><dd>${e(data.education[0].specialization)}</dd></div><div><dt>Major</dt><dd>${e(data.education[0].major)}</dd></div></dl>${data.education.slice(1).map(x=>`<div class="preparatory"><span class="mono">${e(x.period)}</span><h4>${e(x.title)}</h4><p>${e(x.institution)}</p></div>`).join('')}</div></div></div></section>

<section class="section wrap connected" id="credentials">${heading('Credentials & achievement','Learning beyond<br><em>the curriculum.</em>')}<div class="credentials-grid"><div><div class="credential-list">${data.certifications.map(c=>`<article><span class="credential-issuer mono">${e(c.issuer)}</span><h3>${e(c.title)}</h3><p>${e(c.type)}${c.date?' · '+e(c.date):''}</p></article>`).join('')}</div><div class="credential-organizations" aria-label="Credential and training organizations">${credentialOrganizations.map(([name,image])=>`<figure><div><img src="./images/organizations/${image}" alt="${e(name)} logo" width="220" height="140" loading="lazy" decoding="async"></div><figcaption>${e(name)}</figcaption></figure>`).join('')}</div></div><div class="achievement-list">${data.achievements.map(a=>`<article class="achievement" id="achievement-${a.id}"><div class="award-orbits" aria-hidden="true"></div><p class="eyebrow">${e(a.organization)}</p>${a.rank?`<strong class="award-rank">${e(a.rank)}<span>${e(a.rankSuffix||'')}</span></strong>`:''}<h3>${e(a.event||a.title)}</h3><p>${e(a.date)}</p><p class="award-note">${e(a.description)}</p></article>`).join('')}</div></div></section>

<section class="section wrap connected about-section" id="about"><p class="eyebrow">About Fares</p><div class="about-grid"><div class="about-intro"><h2>Curious about<br>the <em>whole system.</em></h2><figure class="about-portrait"><img src="./images/profile/fares.webp" alt="Portrait of Fares Dkhili" width="768" height="768" loading="lazy" decoding="async"></figure></div><div><p class="large-copy">${e(p.about)}</p><dl class="profile-facts"><div><dt>Languages</dt><dd>${p.languages.map(l=>`${e(l.name)} <span>${e(l.level)}</span>`).join(' · ')}</dd></div><div><dt>Communities</dt><dd>${p.affiliations.map(a=>`${e(a.name)} <span>(${a.period})</span>`).join('<br>')}</dd></div></dl></div></div></section>

<section class="contact-section" id="contact"><div class="wrap"><p class="eyebrow">The next connection</p><div class="contact-heading"><h2>Let's build<br><em>something meaningful.</em></h2><p>For engineering opportunities,<br>technical conversations and collaboration.</p></div>${contactForm(p,contact)}</div></section>`;
}
