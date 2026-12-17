import { escape as e, assetUrl } from './components.js';
import { surface, headerPlate } from './ui.js';
import { projectBackgroundMarkup, backgroundToggleMarkup, bindProjectBackground } from './project-background.js';

function projectSummary(project) {
  const approvedCopy=project.description?.[1]||project.description?.[0]||project.shortDescription||'';
  return (approvedCopy.match(/^.*?[.!?](?:\s|$)/)?.[0]||approvedCopy).trim();
}

// Each stationary card is a normal, directly navigable project link.
export function projectCard(project,{selected=false,index=0}={}) {
  const image=project.cardMedia || project.heroMedia;
  const content=`<div class="project-card__media">${image?.src?`<img src="${e(assetUrl(image.src))}" alt="${e(image.alt||project.title)}" style="object-position:${e(project.cardPosition||'center')}" loading="lazy">`:'<span>Media forthcoming</span>'}</div><div class="project-card__title-band"><h2 class="project-card__title">${e(project.title)}</h2></div><p class="project-card__categories">${e((project.categories||project.tags||[]).join(' · '))}</p>`;
  return `<a class="project-card${selected?' is-selected':''}${project.title.length>32?' project-card--long-title':''}" href="#games/projects/${e(project.id)}" data-project-card="${index}" aria-describedby="project-summary-${e(project.id)}" aria-label="View ${e(project.title)}">${surface(content,{tag:'article',accent:true,className:'project-card__frame'})}</a>`;
}

export function projectDetailPanel(title,body,{className='',footer=''}={}) {
  return surface(`${headerPlate(title)}<div class="project-detail-panel__body">${body}</div>${footer?`<footer class="project-detail-panel__footer">${footer}</footer>`:''}`,{accent:true,className:`project-detail-panel ${className}`});
}

export function projectSelector(projects) {
  const toggle=backgroundToggleMarkup(projects);
  const briefs=projects.map((p,i)=>`<div class="project-brief__panel${i===0?' is-active':''}" data-project-brief="${i}" aria-hidden="${i!==0}"><span class="project-brief__label">${e(p.title)} / Project brief</span><p class="project-brief__copy${i===0?' is-active':''}" id="project-summary-${e(p.id)}">${e(projectSummary(p))}</p></div>`).join('');
  return `${projectBackgroundMarkup(projects)}<section class="project-selector" data-project-selector aria-label="Project selection">${projects.length?`<div class="project-brief">${briefs}</div>`:''}${toggle?`<div class="project-selector__controls">${toggle}</div>`: ''}<div class="project-selector__viewport"><div class="projects-overview__grid">${projects.map((p,i)=>projectCard(p,{selected:i===0,index:i})).join('')}</div></div><p class="project-selection-status" aria-live="polite" aria-atomic="true">${e(projects[0]?.title||'Projects forthcoming')}</p></section>`;
}

let selectionCleanups=[];
export function bindProjectSelector(root) {
  selectionCleanups.forEach(cleanup=>cleanup());selectionCleanups=[];
  root.querySelectorAll('[data-project-selector]').forEach(node=>{
    const cards=[...node.querySelectorAll('[data-project-card]')],briefs=[...node.querySelectorAll('[data-project-brief]')];
    if(!cards.length)return;
    const background=bindProjectBackground(node);
    const status=node.querySelector('.project-selection-status');
    const canHover=matchMedia('(any-hover: hover)');
    let current=-1;
    function apply(index) {
      if(index===current||!cards[index])return;
      current=index;
      cards.forEach((card,i)=>{
        const active=i===current,brief=briefs[i];
        card.classList.toggle('is-selected',active);
        brief.classList.toggle('is-active',active);
        brief.querySelector('.project-brief__copy').classList.toggle('is-active',active);
        brief.setAttribute('aria-hidden',String(!active));
      });
      status.textContent=cards[index].querySelector('h2').textContent;
      background.select(index);
    }
    // All links remain in DOM order and tabbable. Pointer hover previews; a
    // native click/Enter navigates. Touch taps open immediately (no double tap).
    cards.forEach((card,i)=>{
      card.addEventListener('pointerenter',event=>{if(canHover.matches&&(event.pointerType==='mouse'||event.pointerType==='pen'))apply(i);});
      card.addEventListener('focus',()=>apply(i));
    });
    selectionCleanups.push(()=>background.dispose());
    apply(0);
  });
}
