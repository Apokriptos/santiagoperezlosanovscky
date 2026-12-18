import { escape as e, assetUrl } from './components.js';
import { surface, headerPlate } from './ui.js';

const mark = paths => `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const symbols = {
 focus:mark('<circle cx="16" cy="16" r="11"/><circle cx="16" cy="16" r="3"/><path d="M16 2v6m0 16v6M2 16h6m16 0h6"/>'),
 currently:mark('<path d="m2 11 14-7 14 7-14 7Zm5 3v9q9 7 18 0v-9M30 11v12"/>'),
 location:mark('<path d="M25 13c0 7-9 16-9 16S7 20 7 13a9 9 0 1 1 18 0Z"/><circle cx="16" cy="13" r="3"/>'),
 language:mark('<path d="M3 5h20v15H12l-6 5v-5H3Zm23 5h3v17h-6l-5-4h-3"/><path d="M8 11h1m4 0h1m4 0h1"/>')
};
export function aboutComposition(a,name,portrait) {
 const plate=(label,cls='')=>headerPlate(label,{className:cls});
 const fact=(label,key)=>surface(`${plate(label)}<div class="about-fact-copy">${symbols[key]}<p>${e(a[key])}</p></div>`,{accent:true,className:'about-fact'});
 const photo=portrait?.src?`<img src="${e(assetUrl(portrait.src))}" alt="${e(portrait.alt||'Portrait of '+name)}" decoding="async">`:`<div class="about-portrait-pending" role="img" aria-label="Portrait placeholder; final photograph to be supplied"><span aria-hidden="true">//</span><small>Portrait</small></div>`;
 return `<div class="about-profile"><div class="about-photo">${surface(photo,{className:'about-portrait-frame',accent:true})}</div><div class="about-profile-copy">
 ${surface(`${plate(name,'about-name')}<p class="about-positioning">${e(a.positioning)}</p><p class="about-biography">${e(a.biography)}</p>`,{accent:true,className:'about-identity'})}
 <div class="about-highlights">${fact('FOCUS','focus')}${fact('CURRENTLY','currently')}</div></div></div>
 ${surface(`<div class="about-metadata"><p>${symbols.location}<span>${e(a.location)}</span></p>${(a.languages||[]).map(l=>`<p>${symbols.language}<span>${e(l)}</span></p>`).join('')}</div>`,{accent:true,className:'about-capabilities'})}`;
}
