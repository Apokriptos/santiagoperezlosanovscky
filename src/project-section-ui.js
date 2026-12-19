// Keep each project panel mounted so gallery and native player state survive a section change.
export function bindProjectSections(root) {
  const wrapper=root.querySelector('[data-project-sections]');
  if(!wrapper)return ()=>{};
  const tabs=[...wrapper.querySelectorAll('button[data-project-section]')];
  const panels=tabs.map(tab=>[...wrapper.querySelectorAll('[data-project-section-view]')].find(panel=>panel.id===tab.getAttribute('aria-controls')));
  if(!tabs.length||panels.some(panel=>!panel))return ()=>{};

  const events=new AbortController(),options={signal:events.signal};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let current=Math.max(0,tabs.findIndex(tab=>tab.dataset.projectSection==='showcase'));
  let motion;
  function stopMotion(){
    motion?.cancel();
    motion=undefined;
  }
  function sync(){
    tabs.forEach((tab,i)=>{
      const active=i===current;
      tab.setAttribute('aria-selected',String(active));
      tab.tabIndex=active?0:-1;
      panels[i].hidden=!active;
    });
  }
  function activate(index,focus=false){
    if(index===current){if(focus)tabs[index].focus();return;}
    stopMotion();
    const old=panels[current],next=panels[index],direction=Math.sign(index-current);
    old.querySelectorAll('video').forEach(video=>video.pause());
    if(focus||old.contains(wrapper.ownerDocument.activeElement))tabs[index].focus({preventScroll:true});
    current=index;
    sync();
    // Clicking a bottom index on a long page should reveal the newly selected
    // view instead of leaving the viewport parked near the old page bottom.
    const page=wrapper.closest('.night-press');
    if(!focus&&page&&page.getBoundingClientRect().top<-32)page.scrollIntoView({block:'start',behavior:'instant'});
    if(reduced.matches||!next.animate)return;
    // Animate only the incoming view; the outgoing view is already hidden to assistive tech.
    const shift=direction*18;
    const clip=direction>0?'inset(0 18px 0 0)':'inset(0 0 0 18px)';
    const slide=next.animate([{transform:`translateX(${shift}px)`,clipPath:clip,opacity:.78},{transform:'translateX(0)',clipPath:'inset(0)',opacity:1}],{duration:220,easing:'cubic-bezier(.2,.65,.25,1)'});
    motion=slide;
    const finish=()=>{if(motion===slide)motion=undefined;};
    slide.finished.then(finish,finish);
  }

  const contributions=panels[tabs.findIndex(tab=>tab.dataset.projectSection==='contribution')];
  const details=contributions?[...contributions.querySelectorAll('button[data-contribution-toggle]')].map(button=>[
    button,wrapper.ownerDocument.getElementById(button.getAttribute('aria-controls'))
  ]).filter(([,detail])=>detail&&contributions.contains(detail)):[];
  function toggleDetail(control){
    const open=control.getAttribute('aria-expanded')!=='true';
    for(const [button,detail] of details){
      const active=open&&control===button;
      button.setAttribute('aria-expanded',String(active));
      detail.hidden=!active;
      button.closest('.contrib-card')?.classList.toggle('is-active',active);
    }
    // On a narrow screen the selected card is promoted above the shortcut pills.
    if (open) requestAnimationFrame(() => {
      if (!control.isConnected || control.getAttribute('aria-expanded') !== 'true') return;
      const bounds = control.getBoundingClientRect();
      if (bounds.top < 0 || bounds.bottom > wrapper.ownerDocument.documentElement.clientHeight) {
        control.scrollIntoView({ block: 'center', behavior: 'instant' });
      }
    });
  }

  sync();
  wrapper.addEventListener('click',event=>{
    const picked=event.target.closest('button[data-project-section]');
    const index=tabs.indexOf(picked);
    if(index>=0){activate(index);return;}
    const toggle=event.target.closest('button[data-contribution-toggle]');
    if(details.some(([button])=>button===toggle))toggleDetail(toggle);
  },options);
  wrapper.addEventListener('keydown',event=>{
    const index=tabs.indexOf(event.target);
    if(index<0||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
    event.preventDefault();
    const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(index+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
    activate(next,true);
  },options);
  reduced.addEventListener('change',event=>{if(event.matches)stopMotion();},options);
  return ()=>{events.abort();stopMotion();};
}
