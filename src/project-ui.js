import { escape as e, assetUrl } from './components.js';
import { surface, button, headerPlate, carouselArrow, indexTabs } from './ui.js';

// Reusable entry card. One semantic link; the arrow housing is decorative.
export function projectCard(project,{selected=false,index=0}={}) {
  const image=project.cardMedia || project.heroMedia;
  const approvedCopy=project.description?.[1]||project.description?.[0]||project.shortDescription||'';
  const summary=(approvedCopy.match(/^.*?[.!?](?:\s|$)/)?.[0]||approvedCopy).trim();
  const content=`<div class="project-card__media">${image?.src?`<img src="${e(assetUrl(image.src))}" alt="${e(image.alt||project.title)}" style="object-position:${e(project.cardPosition||'center')}" loading="lazy">`:'<span>Media forthcoming</span>'}<p class="project-card__summary" id="project-summary-${e(project.id)}"${selected?'':' hidden'}>${e(summary)}</p></div><div class="project-card__title-band"><h2 class="project-card__title">${e(project.title)}</h2><span class="project-card__cta" aria-hidden="true">${button('View project',{iconOnly:true,iconName:'arrow-right'}).replace('<button','<span').replace('</button>','</span>').replace(' type="button"','').replace(' aria-label="View project"','')}</span></div><p class="project-card__categories">${e((project.categories||project.tags||[]).join(' · '))}</p>`;
  return `<a class="project-card${selected?' is-selected':''}${project.title.length>32?' project-card--long-title':''}" href="#games/projects/${e(project.id)}" data-project-card="${index}" tabindex="${selected?0:-1}"${selected?` aria-describedby="project-summary-${e(project.id)}"`:''} aria-label="View ${e(project.title)}">${surface(content,{tag:'article',accent:true,className:'project-card__frame'})}</a>`;
}

export function projectDetailPanel(title,body,{className='',footer=''}={}) {
  return surface(`${headerPlate(title)}<div class="project-detail-panel__body">${body}</div>${footer?`<footer class="project-detail-panel__footer">${footer}</footer>`:''}`,{accent:true,className:`project-detail-panel ${className}`});
}

export function projectSelector(projects) {
  return `<section class="project-selector" data-project-selector aria-label="Project selection" aria-roledescription="carousel"><div class="projects-overview__grid">${projects.map((p,i)=>projectCard(p,{selected:i===0,index:i})).join('')}</div><div class="project-selector__controls"><div class="project-selector__arrows">${carouselArrow('previous',{label:'Previous project selection',disabled:projects.length<2,attributes:{'data-project-direction':-1}})}${carouselArrow('next',{label:'Next project selection',disabled:projects.length<2,attributes:{'data-project-direction':1}})}</div>${indexTabs(projects.map((p,i)=>({label:String(i+1),active:i===0})),{label:'Project selection index'})}</div><p class="project-selection-status" aria-live="polite" aria-atomic="true">${e(projects[0]?.title||'Projects forthcoming')}</p></section>`;
}

let selectionObservers=[];
export function bindProjectSelector(root) {
  selectionObservers.forEach(observer=>observer.disconnect());selectionObservers=[];
  root.querySelectorAll('[data-project-selector]').forEach(node=>{
    const cards=[...node.querySelectorAll('[data-project-card]')],tabs=[...node.querySelectorAll('[data-ui-index]')];let current=0;
    function show(index,focusCard=false) {
      if(!cards.length)return;
      current=(index+cards.length)%cards.length;
      const desktop=matchMedia('(min-width:1001px)').matches,previous=(current+cards.length-1)%cards.length,next=(current+1)%cards.length;
      cards.forEach((card,i)=>{
        card.hidden=desktop?![previous,current,next].includes(i):i!==current;
        card.classList.toggle('is-selected',i===current);card.tabIndex=i===current?0:-1;
        card.style.order=i===current?'1':i===previous?'0':'2';
        card.style.gridColumn=desktop?(i===current?'2':i===previous?'1':'3'):'';
        card.dataset.projectPosition=i===current?'current':i===previous?'previous':'next';
        const summary=card.querySelector('.project-card__summary');summary.hidden=i!==current;
        if(i===current)card.setAttribute('aria-describedby',summary.id);else card.removeAttribute('aria-describedby');
      });
      tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===current)));
      node.querySelector('.project-selection-status').textContent=cards[current].querySelector('h2').textContent;
      if(focusCard)cards[current].focus({preventScroll:true});
    }
    node.addEventListener('click',event=>{const b=event.target.closest('button');if(!b)return;if(b.hasAttribute('data-project-direction'))show(current+Number(b.dataset.projectDirection));if(b.hasAttribute('data-ui-index'))show(Number(b.dataset.uiIndex));});
    node.addEventListener('keydown',event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();show(event.key==='Home'?0:event.key==='End'?cards.length-1:current+(event.key==='ArrowRight'?1:-1),!!event.target.closest('[data-project-card]'));});
    const observer=new ResizeObserver(()=>{if(!node.isConnected){observer.disconnect();return;}show(current);});observer.observe(node);selectionObservers.push(observer);show(0);
  });
}
