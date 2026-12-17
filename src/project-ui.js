import { escape as e, assetUrl } from './components.js';
import { surface, button, headerPlate, carouselArrow } from './ui.js';
import { projectBackgroundMarkup, backgroundToggleMarkup, bindProjectBackground } from './project-background.js';

function projectSummary(project) {
  const approvedCopy=project.description?.[1]||project.description?.[0]||project.shortDescription||'';
  return (approvedCopy.match(/^.*?[.!?](?:\s|$)/)?.[0]||approvedCopy).trim();
}

// Reusable entry card. One semantic link; the arrow housing is decorative.
export function projectCard(project,{selected=false,index=0}={}) {
  const image=project.cardMedia || project.heroMedia;
  const content=`<div class="project-card__media">${image?.src?`<img src="${e(assetUrl(image.src))}" alt="${e(image.alt||project.title)}" style="object-position:${e(project.cardPosition||'center')}" loading="lazy">`:'<span>Media forthcoming</span>'}</div><div class="project-card__title-band"><h2 class="project-card__title">${e(project.title)}</h2><span class="project-card__cta" aria-hidden="true">${button('View project',{iconOnly:true,iconName:'arrow-right'}).replace('<button','<span').replace('</button>','</span>').replace(' type="button"','').replace(' aria-label="View project"','')}</span></div><p class="project-card__categories">${e((project.categories||project.tags||[]).join(' · '))}</p>`;
  return `<a class="project-card${selected?' is-selected':''}${project.title.length>32?' project-card--long-title':''}" href="#games/projects/${e(project.id)}" data-project-card="${index}" tabindex="${selected?0:-1}"${selected?` aria-describedby="project-summary-${e(project.id)}"`:''} aria-label="View ${e(project.title)}">${surface(content,{tag:'article',accent:true,className:'project-card__frame'})}</a>`;
}

export function projectDetailPanel(title,body,{className='',footer=''}={}) {
  return surface(`${headerPlate(title)}<div class="project-detail-panel__body">${body}</div>${footer?`<footer class="project-detail-panel__footer">${footer}</footer>`:''}`,{accent:true,className:`project-detail-panel ${className}`});
}

export function projectSelector(projects) {
  const briefs=projects.map((p,i)=>`<div class="project-brief__panel${i===0?' is-active':''}" data-project-brief="${i}" aria-hidden="${i!==0}"><span class="project-brief__label">Project brief</span><p class="project-brief__copy${i===0?' is-active':''}" id="project-summary-${e(p.id)}">${e(projectSummary(p))}</p></div>`).join('');
  return `${projectBackgroundMarkup(projects)}<section class="project-selector" data-project-selector aria-label="Project selection" aria-roledescription="carousel">${projects.length?`<div class="project-brief">${briefs}</div>`:''}<div class="project-selector__viewport"><div class="projects-overview__grid">${projects.map((p,i)=>projectCard(p,{selected:i===0,index:i})).join('')}</div></div><div class="project-selector__controls"><div class="project-selector__arrows">${carouselArrow('previous',{label:'Previous project selection',disabled:projects.length<2,attributes:{'data-project-direction':-1}})}${carouselArrow('next',{label:'Next project selection',disabled:projects.length<2,attributes:{'data-project-direction':1}})}</div>${backgroundToggleMarkup(projects)}</div><p class="project-selection-status" aria-live="polite" aria-atomic="true">${e(projects[0]?.title||'Projects forthcoming')}</p></section>`;
}

let selectionCleanups=[];
export function bindProjectSelector(root) {
  selectionCleanups.forEach(cleanup=>cleanup());selectionCleanups=[];
  root.querySelectorAll('[data-project-selector]').forEach(node=>{
    const cards=[...node.querySelectorAll('[data-project-card]')],briefs=[...node.querySelectorAll('[data-project-brief]')];
    const viewport=node.querySelector('.project-selector__viewport');
    if(!cards.length)return;
    const background=bindProjectBackground(node);
    const desktop=matchMedia('(min-width:1001px)'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
    let current=0,requested=0,pendingDirection=1,focusRequested=false,animations=[],ghosts=[],busy=false,token=0;
    const wrap=i=>(i%cards.length+cards.length)%cards.length;
    function clearMotion() {
      token++;animations.forEach(animation=>animation.cancel());animations=[];ghosts.forEach(ghost=>ghost.remove());ghosts=[];busy=false;viewport.classList.remove('is-sliding');
    }
    function apply(index,focusCard=false) {
      current=wrap(index);
      const previous=wrap(current-1),next=wrap(current+1);
      cards.forEach((card,i)=>{
        const position=i===current?'current':cards.length===2?'next':i===previous?'previous':'next';
        card.hidden=desktop.matches?![previous,current,next].includes(i):i!==current;
        card.classList.toggle('is-selected',i===current);card.tabIndex=i===current?0:-1;
        card.style.order=position==='current'?'1':position==='previous'?'0':'2';
        card.style.gridColumn=desktop.matches?(position==='current'?'2':position==='previous'?'1':'3'):'';
        card.dataset.projectPosition=position;
        const brief=briefs[i],description=brief.querySelector('.project-brief__copy');brief.classList.toggle('is-active',i===current);description.classList.toggle('is-active',i===current);brief.setAttribute('aria-hidden',String(i!==current));
        if(i===current)card.setAttribute('aria-describedby',description.id);else card.removeAttribute('aria-describedby');
      });
      node.querySelector('.project-selection-status').textContent=cards[current].querySelector('h2').textContent;
      background.select(current);
      if(focusCard)cards[current].focus({preventScroll:true});
    }
    const animate=(element,from,to,opacityFrom=1,opacityTo=1)=>element.animate([
      {translate:`${from}px 0`,opacity:opacityFrom},{translate:`${to}px 0`,opacity:opacityTo}
    ],{duration:260,easing:'cubic-bezier(.2,.72,.24,1)',fill:'both'});
    function addGhost(card,rect,direction,pitch) {
      const bounds=viewport.getBoundingClientRect(),ghost=card.cloneNode(true);
      ghost.removeAttribute('data-project-card');ghost.removeAttribute('href');ghost.removeAttribute('aria-describedby');
      ghost.setAttribute('aria-hidden','true');ghost.setAttribute('inert','');ghost.tabIndex=-1;
      if(ghost.classList.contains('is-selected')){ghost.classList.remove('is-selected');ghost.classList.add('project-card--ghost-featured');}
      ghost.classList.add('project-card--ghost');
      const width=card.offsetWidth,height=card.offsetHeight;
      Object.assign(ghost.style,{left:`${(rect.left+rect.right-width)/2-bounds.left}px`,top:`${(rect.top+rect.bottom-height)/2-bounds.top}px`,width:`${width}px`,height:`${height}px`,transform:getComputedStyle(card).transform,gridColumn:'auto',gridRow:'auto'});
      viewport.append(ghost);ghosts.push(ghost);animations.push(animate(ghost,0,-direction*pitch,1,0));
    }
    function nextStep() {
      if(busy||requested===current||!node.isConnected)return;
      const focus=focusRequested;
      if(reduced.matches||typeof cards[0].animate!=='function'){apply(requested,focus);return;}
      const direction=pendingDirection,old=current,newIndex=wrap(current+direction),oldRects=new Map();
      cards.forEach((card,i)=>{if(!card.hidden)oldRects.set(i,{rect:card.getBoundingClientRect(),position:card.dataset.projectPosition});});
      const oldSelected=oldRects.get(old)?.rect;
      const viewportWidth=viewport.clientWidth;
      const pitch=desktop.matches&&cards.length>1?Math.max(1,...[...oldRects.values()].filter(x=>x.position!=='current').map(x=>Math.abs((x.rect.left+x.rect.right-oldSelected.left-oldSelected.right)/2))):viewportWidth;
      busy=true;viewport.classList.add('is-sliding');
      const exiting=desktop.matches?(direction>0?wrap(old-1):wrap(old+1)):old;
      if(oldRects.has(exiting)&&(cards.length>2||!desktop.matches))addGhost(cards[exiting],oldRects.get(exiting).rect,direction,pitch);
      apply(newIndex,focus);
      cards.forEach((card,i)=>{
        if(card.hidden)return;
        const before=oldRects.get(i),after=card.getBoundingClientRect();
        // A newly entering or wrapping edge card arrives from the same direction as the track.
        const entering=!before||i===exiting||!desktop.matches;
        const delta=entering?direction*pitch:(before.rect.left+before.rect.right-after.left-after.right)/2;
        if(Math.abs(delta)>1)animations.push(animate(card,delta,0,entering ? .15 : 1,1));
      });
      const id=++token;
      Promise.allSettled(animations.map(animation=>animation.finished)).then(()=>{
        if(id!==token)return;clearMotion();nextStep();
      });
    }
    function request(index,direction,focusCard=false) {
      requested=wrap(index);focusRequested=focusCard;
      if(!direction||reduced.matches){clearMotion();apply(requested,focusCard);return;}
      pendingDirection=direction;nextStep();
    }
    node.addEventListener('click',event=>{const b=event.target.closest('[data-project-direction]');if(b&&!b.disabled){const dir=Number(b.dataset.projectDirection);request(requested+dir,dir);}});
    node.addEventListener('keydown',event=>{
      if(event.target.closest('[data-background-toggle]')||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
      event.preventDefault();const focus=!!event.target.closest('[data-project-card]');
      if(event.key==='Home'||event.key==='End')request(event.key==='Home'?0:cards.length-1,0,focus);
      else{const dir=event.key==='ArrowRight'?1:-1;request(requested+dir,dir,focus);}
    });
    let lastWidth=viewport.clientWidth,lastDesktop=desktop.matches;
    const resize=()=>{if(!node.isConnected)return;const width=viewport.clientWidth;if(width===lastWidth&&lastDesktop===desktop.matches)return;lastWidth=width;lastDesktop=desktop.matches;const shouldFocus=!!document.activeElement?.closest('[data-project-card]')&&node.contains(document.activeElement);clearMotion();apply(requested,shouldFocus);};
    const motionChange=()=>{if(reduced.matches){const shouldFocus=!!document.activeElement?.closest('[data-project-card]')&&node.contains(document.activeElement);clearMotion();apply(requested,shouldFocus);}};
    const observer=new ResizeObserver(resize);observer.observe(viewport);desktop.addEventListener('change',resize);reduced.addEventListener('change',motionChange);
    selectionCleanups.push(()=>{background.dispose();observer.disconnect();desktop.removeEventListener('change',resize);reduced.removeEventListener('change',motionChange);clearMotion();});apply(0);
  });
}
