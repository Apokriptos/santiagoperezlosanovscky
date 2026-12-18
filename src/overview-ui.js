import { escape as e, assetUrl } from './components.js';
import { button } from './ui.js';

const arrow='<span class="redline-arrow" aria-hidden="true"></span>';
const sectionHeading=(number,title,label,href)=>`<header class="redline-section-heading"><h2><span>${number}</span> / ${title}</h2>${href ? `<a href="${href}">${label}${arrow}</a>` : ''}</header>`;

// One editorial window into the authoritative role, project and profile records.
export function overviewEditorial(config,roles,projects) {
  const experience=config.about?.biography?.match(/\b(\d+\+?)\s+years?\s+of\s+experience/i)?.[1];
  const currentJobs=(config.about?.trajectory||[]).filter(job=>/\bpresent\b/i.test(job.date||'')).slice(0,2);
  const disciplines=roles.map((role,i)=>`<a href="#games/roles/${e(role.id)}"><span class="redline-serial">${String(i+1).padStart(2,'0')}</span><strong>${e(role.title)}</strong>${arrow}</a>`).join('');
  const work=projects.map(project=>{
    const image=project.cardMedia||project.heroMedia;
    return `<a href="#games/projects/${e(project.id)}">${image?.src?`<img src="${e(assetUrl(image.src))}" alt="${e(image.alt||project.title)}" width="96" height="51" loading="lazy" decoding="async">`:'<span class="redline-image-pending">Media forthcoming</span>'}<strong>${e(project.title)}</strong><span class="redline-genres">${e((project.categories||project.tags||[]).join(' · '))}</span>${arrow}</a>`;
  }).join('');
  return `<article class="overview-editorial redline-sheet" aria-label="Professional overview">
    <nav class="redline-breadcrumb" aria-label="Breadcrumb"><a href="#games">Games</a><span>/ Overview</span></nav>
    <header class="redline-hero"><div><h1>Game Designer.<br>Systems Thinker<span>.</span></h1><p>${e(config.about?.focus||config.about?.biography||config.introduction)}</p></div>${experience?`<div class="redline-hero-badges"><img class="redline-unreal-mark" src="${e(assetUrl('assets/ui/identity/unreal-engine-icon.svg'))}" alt="Unreal Engine" width="64" height="64"><div class="redline-seal"><b>${e(experience)}</b><span>Years of<br>Experience</span></div></div>`:''}</header>
    <section class="redline-section">${sectionHeading('01','Disciplines','All Roles','#games/roles')}<nav class="redline-disciplines" aria-label="Design disciplines">${disciplines}</nav></section>
    <section class="redline-section">${sectionHeading('02','Selected Work','All Projects','#games/projects')}<nav class="redline-projects" aria-label="Selected projects">${work}</nav></section>
    <section class="redline-section">${sectionHeading('03','Current Professional Work')}<div class="redline-jobs">${currentJobs.map(job=>`<article><h3>${e(job.title)}</h3><p>${e(job.role)}</p><span>${e(job.date)}</span></article>`).join('')}</div></section>
    <footer class="redline-footer">${button('View CV',{href:'#games/cv',variant:'primary',compact:true,iconName:'arrow-right',className:'redline-cv'})}<a href="#games/contact">Contact${arrow}</a></footer>
  </article>`;
}
