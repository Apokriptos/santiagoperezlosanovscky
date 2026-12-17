import { escape as e, assetUrl } from './components.js';

// This module is exclusively for the decorative Projects overview background.
// It does not use, initialize, or change the project-detail showcase players.
const getClip=project=>({src:assetUrl(project.backgroundMedia?.src),poster:assetUrl(project.backgroundMedia?.poster)});
const hasVideo=projects=>projects.some(project=>getClip(project).src);

export function projectBackgroundMarkup(projects) {
  const clips=projects.map(getClip);
  if(!clips.some(clip=>clip.src||clip.poster))return '';
  return `<div class="project-background" data-project-background="${e(JSON.stringify(clips))}" aria-hidden="true"><img class="project-background__poster" alt="" decoding="async"><video class="project-background__video" muted playsinline loop preload="none" disablepictureinpicture disableremoteplayback tabindex="-1"></video></div>`;
}

export function backgroundToggleMarkup(projects) {
  return hasVideo(projects)?'<button type="button" class="ui-btn ui-btn--compact project-background-toggle" data-background-toggle data-paused="true" aria-label="Play background video" hidden><span class="project-background-toggle__icon" aria-hidden="true"></span><span class="project-background-toggle__label">Play video</span></button>':'';
}

// A manual pause carries across selections and in-app route changes for this
// session. OS reduced-motion and data-saving preferences independently default
// to the poster; an explicit Play click is required to override either.
let userPaused=false;
export function bindProjectBackground(selector) {
  const page=selector.closest('.projects-page.index-page');
  const layer=page?.querySelector('[data-project-background]');
  if(!layer)return {select(){},dispose(){}};
  const toggle=selector.querySelector('[data-background-toggle]');
  const poster=layer.querySelector('img'),video=layer.querySelector('video');
  const clips=JSON.parse(layer.dataset.projectBackground);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let index=-1,generation=0,disposed=false,paused=userPaused||reduced.matches||navigator.connection?.saveData===true,clip=null;
  video.muted=true;video.defaultMuted=true;video.playsInline=true;

  function updateButton() {
    if(!toggle)return;
    toggle.hidden=!clip?.src;
    toggle.dataset.paused=String(paused);
    toggle.setAttribute('aria-label',paused?'Play background video':'Pause background video');
    toggle.querySelector('.project-background-toggle__label').textContent=paused?'Play video':'Pause video';
  }
  function releaseVideo() {
    generation++;
    video.pause();
    if(video.hasAttribute('src')){video.removeAttribute('src');video.load();}
    layer.classList.remove('is-playing');
  }
  function activeVideo() {
    return Boolean(clip?.src&&video.getAttribute('src')===clip.src);
  }
  function usePoster() {
    const hasPoster=Boolean(clip?.poster);
    poster.hidden=!hasPoster;
    if(hasPoster){poster.src=clip.poster;video.poster=clip.poster;}
    else{poster.removeAttribute('src');video.removeAttribute('poster');}
    page.classList.toggle('has-project-background',hasPoster);
  }
  function playCurrent() {
    if(disposed||paused||document.hidden||!clip?.src)return;
    if(!activeVideo()){video.src=clip.src;video.load();}
    const version=++generation;
    // Muted playback can still be blocked by low-power/mobile browser policy.
    // Keep the selected poster visible, and expose Play rather than retrying.
    video.play().then(()=>{
      if(disposed||version!==generation||paused||document.hidden||!activeVideo())return;
      page.classList.add('has-project-background');layer.classList.add('is-playing');
    }).catch(()=>{
      if(disposed||version!==generation||document.hidden||!activeVideo())return;
      paused=true;releaseVideo();updateButton();
    });
  }
  function select(next) {
    if(disposed||next===index)return;
    index=next;clip=clips[index]||null;
    releaseVideo();usePoster();updateButton();playCurrent();
  }
  function toggleMotion() {
    if(!clip?.src)return;
    paused=!paused;userPaused=paused;updateButton();
    if(paused){generation++;video.pause();}
    else playCurrent();
  }
  function visibilityChange() {
    if(document.hidden){generation++;video.pause();}
    else playCurrent();
  }
  function motionChange() {
    if(reduced.matches){paused=true;releaseVideo();usePoster();updateButton();}
  }
  function videoError() {
    if(disposed||!activeVideo()||!video.error)return;
    paused=true;releaseVideo();updateButton();
  }
  function posterError() {
    if(disposed||poster.getAttribute('src')!==clip?.poster)return;
    poster.hidden=true;
    if(!layer.classList.contains('is-playing'))page.classList.remove('has-project-background');
  }
  toggle?.addEventListener('click',toggleMotion);
  document.addEventListener('visibilitychange',visibilityChange);
  reduced.addEventListener('change',motionChange);
  video.addEventListener('error',videoError);poster.addEventListener('error',posterError);
  return {select,dispose(){
    disposed=true;releaseVideo();poster.removeAttribute('src');video.removeAttribute('poster');
    toggle?.removeEventListener('click',toggleMotion);document.removeEventListener('visibilitychange',visibilityChange);
    reduced.removeEventListener('change',motionChange);video.removeEventListener('error',videoError);poster.removeEventListener('error',posterError);
  }};
}
