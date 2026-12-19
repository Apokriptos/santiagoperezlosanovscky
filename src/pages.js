import { overviewEditorial } from './overview-ui.js';
import { aboutComposition } from './about-ui.js';
import { caseStudyStep } from './case-ui.js';
import { roleCard, roleStoryboard, roleOverviewDialog } from './role-ui.js';
import { projectSelector, projectDetailPanel } from './project-ui.js';
import { projectSections } from './project-sections.js?v=project-focus-1';
import { pageTitle, sectionTitle, surface, button, headerPlate, carouselArrow, indexTabs, mediaFrame } from './ui.js';
import { icon, roleIcon, iconAssets } from './ui-icons.js';
import { config, Projects, Roles, CaseStudies } from './data.js';
import { escape as e, link, external, media, video, tags, list, section, carousel, projectGallery, caseCarousel, placeholder, assetUrl } from './components.js';
const route = (family, id) => `#games/${family}${id ? '/' + id : ''}`;
const titleOf = (items, id) => items.find(i => i.id === id)?.title || id;
const heading = (title, subtitle = '', family = '') => `<header class="page-header"><nav class="breadcrumb" aria-label="Breadcrumb">${link('#games','Games')}${family ? `<span>/</span>${link(route(family),family.replaceAll('-',' '))}` : ''}<span>/</span><span>${e(title)}</span></nav><h1>${e(title)}</h1>${subtitle ? `<p class="subtitle">${e(subtitle)}</p>` : ''}</header>`;
const card = (item, family) => `<a class="panel" href="${route(family,item.id)}"><h3>${e(item.title)}</h3><p>${e(item.subtitle)}</p><span class="action">View ${family === 'roles' ? 'role' : 'case study'} →</span></a>`;
const projectSlide = project => `<article class="project-slide">${media(project.heroMedia || (project.thumbnail ? {src:project.thumbnail,alt:project.title} : null),project.title)}<div><p class="eyebrow">${e(project.subtitle)}</p><h3>${e(project.title)}</h3><p>${e(project.shortDescription)}</p>${tags(project.tags)}${link(route('projects',project.id),'View project →','action')}</div></article>`;
const gallery = (items, label) => carousel(items, item => `<figure>${media(item,label)}${item.caption ? `<figcaption>${e(item.caption)}</figcaption>` : ''}</figure>`,label);
const caseCTA = id => id ? link(route('case-studies',id),titleOf(CaseStudies,id)+' →','button') : '<p class="status">Featured case study forthcoming.</p>';
function overview() {
  const banner=config.overview?.authorBanner;
  return `<div class="overview-grid">${overviewEditorial(config,Roles,Projects)}
  <aside class="overview-portrait portrait ui-identity-rail${banner?' overview-portrait--banner':''}" aria-label="Identity composition">${banner ? `<img src="${e(assetUrl(banner.src))}" alt="${e(banner.alt)}" width="${e(banner.width)}" height="${e(banner.height)}" decoding="async">` : config.portrait ? `<img src="${e(assetUrl(config.portrait.src))}" alt="${e(config.portrait.alt)}">` : `<div class="portrait-placeholder"><p class="eyebrow">Portrait / identity</p><div class="portrait-registration" aria-hidden="true"><span>+</span><span>+</span><span>+</span><span>+</span></div><div class="portrait-pending"><span class="print-slashes" aria-hidden="true">//</span><p>Portrait forthcoming</p></div><div class="portrait-caption"><p>${e(config.name)}</p><span class="eyebrow">Media forthcoming</span></div></div>`}</aside></div>`;
}
const emptyState = (title, body = 'Content forthcoming.') => `<div class="empty-state"><span class="empty-mark" aria-hidden="true">//</span><strong>${e(title)}</strong><p>${e(body)}</p></div>`;
const printSection = (title, body, cls = '') => `<section class="print-panel ${cls}"><h2>${e(title)}</h2>${body}</section>`;
const actions = body => `<div class="actions">${body}</div>`;
const splitIntro = (title, copy, family) => `<div class="split-intro"><div>${heading(title)}<p class="lead">${e(copy)}</p>${link(`#${family}-video`,'Watch overview ↓','button')}</div><section id="${family}-video" aria-label="${family} overview video">${video(config.overviewVideos[family],`${family === 'projects' ? 'Projects' : 'Roles'} overview`)}</section></div>`;

const projectIcon = name => icon(name,{className:'project-ui-icon'});
function projects(project) {
  const projectHeader=(title,detail=false)=>`<header class="projects-header"><nav class="breadcrumb" aria-label="Breadcrumb">${link('#games','Games')}<span>/</span>${detail?`${link(route('projects'),'Projects')}<span>/</span>`:''}<span>${e(detail?title:'Projects')}</span></nav>${pageTitle(title)}</header>`;
  if (!project) return `${projectHeader('GAME PROJECTS')}${projectSelector(Projects)}`;
  const related=project.caseStudies.map(id=>CaseStudies.find(study=>study.id===id)).filter(Boolean);
  const prose=`<div class="project-prose">${(project.description||[project.longDescription]).map(text=>`<p>${e(text)}</p>`).join('')}</div>`;
  const caseActions=related.length?`<div class="project-case-actions">${related.map(study=>button(study.title,{href:route('case-studies',study.id),arrowHousing:true,className:'project-case-link'})).join('')}</div>`:'';
  const build=`<div class="build-overview"><p class="project-detail-panel__status">${icon('controller')}<span>${e(project.buildStatus)}</span></p>${button('Download build',{href:project.buildUrl,disabled:!project.buildUrl,variant:'primary',iconName:'download',arrowHousing:true,className:'project-build-link',attributes:project.buildUrl?{'data-external-build':'true'}:{}}).replace('data-external-build="true"','target="_blank" rel="noopener noreferrer"')}</div>`;
  const note=project.buildNote?`<div class="distribution-note">${icon('info')}<p>${project.buildUrl?'<strong>Evaluation build — not for redistribution.</strong> ':''}${e(project.buildNote)}</p></div>`:'';
  const poster=project.backgroundMedia?.poster;
  const gameVideo=mediaFrame(video(project.video,'Gameplay').replace('class="video-start"','class="video-start ui-btn"'),{label:project.title+' gameplay',className:'project-media-panel ui-project-media-frame'});
  const videoHeading=headerPlate('Gameplay',{className:'night-press__video-heading'});
  const videoPanel=surface(`<div class="night-press__video-bar">${videoHeading}</div><div class="night-press__video-stage">${gameVideo}</div>`,{accent:true,className:'project-video'});
  const galleryHeading=headerPlate('Gallery');
  const maximize=project.gallery.length?`<button type="button" class="night-press__maximize" data-project-image-maximize aria-haspopup="dialog" aria-controls="project-image-dialog">${icon('external-link')} Maximize image</button>`:'';
  const imageDialog=maximize?`<dialog class="night-press__image-dialog" id="project-image-dialog" aria-labelledby="project-image-dialog-title"><div class="night-press__dialog-bar"><h2 id="project-image-dialog-title">Project image</h2><form method="dialog"><button type="submit" autofocus>Close image</button></form></div><img alt="">${project.gallery.length>1?`<div class="night-press__dialog-nav" role="group" aria-label="Image navigation"><button type="button" data-dialog-image-direction="-1" aria-label="Previous image"><span aria-hidden="true">←</span></button><span class="night-press__dialog-count" data-dialog-image-count role="status" aria-atomic="true"></span><button type="button" data-dialog-image-direction="1" aria-label="Next image"><span aria-hidden="true">→</span></button></div>`:''}</dialog>`:'';
  const galleryPanel=surface(`<div class="night-press__gallery-bar">${galleryHeading}${maximize}</div>${projectGallery(project.gallery)}${imageDialog}`,{accent:true,dark:true,className:'project-gallery'});
  const showcase=`<div class="project-grid">
    ${videoPanel}
    ${projectDetailPanel('The Game',prose+caseActions,{className:'project-description'})}
    ${galleryPanel}
    ${projectDetailPanel('Playable Build',build,{className:'build-panel',footer:note})}
  </div>`;
  return `<div class="night-press">${poster?`<div class="night-press__backdrop" aria-hidden="true"><img src="${e(assetUrl(poster))}" alt="" decoding="async"></div>`:''}
    ${projectHeader(project.title,true)}${projectSections(project,showcase,related,()=>!config.caseStudies?.comingSoon)}
  </div>`;
}

function roles(role) {
  const roleHeader=(title,detail=false)=>`<header class="roles-header"><nav class="breadcrumb" aria-label="Breadcrumb">${link('#games','Games')}<span>/</span>${detail?`${link(route('roles'),'Roles')}<span>/</span>`:''}<span>${e(detail?title:'Areas of work')}</span></nav>${pageTitle(title)}${detail?`<p class="roles-positioning">${e(role.positioning||role.subtitle)}</p>`:`<p>${e(config.copy.roles)}</p>${button('Watch overview',{iconName:'play',attributes:{'data-role-overview':'true','aria-haspopup':'dialog','aria-controls':'roles-overview-dialog'}})}`}</header>`;
  if(!role) return `<div class="roles-overview-header">${roleHeader('AREAS OF WORK')}</div><section class="roles-overview-section">${sectionTitle('My Roles',{tone:'black'})}<div class="role-cards roles-overview__grid">${Roles.map(roleCard).join('')}</div></section>${roleOverviewDialog(config.overviewVideos.roles)}`;
  const study=CaseStudies.find(item=>item.id===role.featuredCaseStudy);
  return roleStoryboard(role,study,{comingSoon:config.caseStudies?.comingSoon});
}

function caseIndexCard(study) {
  return `<article class="case-index-card print-panel">${media(study.heroMedia,'Case study hero')}
    <div class="case-index-copy"><p class="eyebrow">${e(study.subtitle)}</p><h2>${e(study.title)}</h2>
    ${study.projectId ? link(route('projects',study.projectId),titleOf(Projects,study.projectId),'project-reference') : ''}
    ${study.roleIds.length ? tags(study.roleIds.map(id=>titleOf(Roles,id))) : ''}<p>${e(study.summary)}</p>
    ${link(route('case-studies',study.id),'View case study →','button')}</div></article>`;
}
function cases(study, step) {
  if (!study) return `<div class="case-index-layout">${heading('CASE STUDIES','Design reasoning · Implementation · Evidence')}
    <section class="case-index-intro print-panel"><div><h2>DESIGN IN PRACTICE</h2><p>${e(config.copy.caseStudies)}</p>
      <button data-case-overview ${config.overviewVideos['case-studies']?.src ? '' : 'disabled'}>${config.overviewVideos['case-studies']?.src ? 'Watch overview →' : 'Overview video forthcoming'}</button></div>
      <div class="case-overview-video">${video(config.overviewVideos['case-studies'],'Case Studies overview')}</div></section>
    <section class="featured-case-section"><h2>FEATURED CASE STUDIES</h2>${caseCarousel(CaseStudies,caseIndexCard)}</section></div>`;
  const base = route('case-studies',study.id);
  if (!step) return `<div class="case-cover-layout">${heading(study.title,study.roleIds.map(id=>titleOf(Roles,id)).join(' · ') || study.subtitle,'case-studies')}
    <div class="case-hero">${media(study.heroMedia,'Case study hero')}</div>
    <div class="case-cover-grid">
      ${printSection('THE CASE',`<p>${e(study.summary)}</p>`)}
      ${printSection('CENTRAL QUESTION',`<blockquote>${e(study.centralQuestion)}</blockquote>`,'question-panel')}
      ${printSection('MY CONTRIBUTION',list(study.contribution))}
      ${printSection('WHAT THIS STUDY COVERS',study.steps.length ? `<ol class="coverage-list">${study.steps.map(s=>`<li>${link(base+'/'+s.id,s.title)}</li>`).join('')}</ol>` : emptyState('Steps forthcoming'))}
    </div>
    ${actions((study.steps.length ? link(base+'/'+study.steps[0].id,'Begin case study →','button button-primary') : '')+' '+(study.projectId ? link(route('projects',study.projectId),'View project →','button') : ''))}</div>`;
  return caseStudyStep(study,step);
}

function about() {
  return heading('ABOUT ME')+aboutComposition(config.about,config.name,config.portrait);
}

function cv() {
  const url=assetUrl(config.cv.url);
  const preview=assetUrl(config.cv.previewUrl);
  return `${heading('CV')}
    <div class="cv-layout"><section class="document-stage" aria-label="CV document viewer">
      <div class="document-toolbar"><span>CURRICULUM VITAE</span><span>${preview ? 'DOCUMENT PREVIEW' : 'PDF'}</span></div>
      ${url ? (preview ? `<iframe class="pdf-viewer cv-document" src="${e(preview)}" title="Curriculum vitae document" loading="eager"></iframe>` : `<object class="pdf-viewer" data="${e(url)}" type="application/pdf" aria-label="Curriculum vitae"><p>Your browser cannot embed this PDF. ${external(url,'Open CV')}</p></object>`) : `<div class="cv-empty"><div class="document-sheet"><span class="print-slashes" aria-hidden="true">//</span><strong>CV document forthcoming</strong><p>A PDF viewer will appear here when the CV is supplied.</p></div></div>`}
    </section><aside class="cv-profile print-panel"><p class="eyebrow">PROFILE</p><h2>${e(config.name)}</h2><p>${e(config.cv.summary)}</p>
      ${actions(external(config.cv.url,'Download PDF',true))}
      <p class="distribution-note">${url ? 'Download the PDF if your browser cannot display the document.' : 'CV file forthcoming.'}</p>
    </aside></div>`;
}

function contact() {
  const camera='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none"/></svg>';
  const entries=[
    {id:'email',label:'Email',support:'Write directly',value:config.contact.email,url:config.contact.email?'mailto:'+config.contact.email:null,glyph:'@'},
    {id:'linkedin',label:'LinkedIn',support:'Professional profile',url:assetUrl(config.contact.linkedin),glyph:'in'},
    {id:'instagram',label:'Instagram',support:'Studio / creative presence',url:assetUrl(config.contact.instagram),glyph:camera},
  ];
  return `${heading('CONTACT')}<div class="contact-composition">
    <nav class="contact-methods" aria-label="Direct contact and profiles">${entries.map(item=>{
      const content=`<span class="contact-method__icon contact-method__icon--${item.id}" aria-hidden="true">${item.glyph}</span><span class="contact-method__copy"><strong>${e(item.label)}</strong><span class="contact-method__support">${e(item.support)}</span>${item.value?`<span class="contact-method__value">${e(item.value)}</span>`:''}</span><span class="contact-method__arrow" aria-hidden="true">${icon(item.id==='email'?'arrow-right':'external-link')}</span>`;
      const frame=surface(content,{className:'contact-method__frame',accent:true});
      return item.url?`<a class="contact-method" href="${e(item.url)}"${item.id==='email'?'':` target="_blank" rel="noopener noreferrer" aria-label="${e(item.label)}: ${e(item.support)} (opens in a new tab)"`}>${frame}</a>`:`<div class="contact-method contact-method--unavailable" aria-disabled="true">${frame}</div>`;
    }).join('')}</nav>
    ${printSection('COLLABORATION & OPPORTUNITIES',`<p>${e(config.copy.opportunities)}</p>`,'collaboration-panel')}</div>`;
}
export function renderPage(r) {
  const pageClass = r.section === '' ? 'overview-page' : `publication-page ${r.section}-page ${r.item ? 'detail-page' : 'index-page'}${r.step ? ' case-step-page' : ''}`;
  return `<div class="page ${pageClass}">${({'':overview,projects:()=>projects(r.item),roles:()=>roles(r.item),'case-studies':()=>cases(r.item,r.step),about,cv,contact}[r.section])()}</div>`;
}
