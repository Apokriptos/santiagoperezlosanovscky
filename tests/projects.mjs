import assert from 'node:assert/strict';
import { Projects } from '../src/data.js';
import { renderPage } from '../src/pages.js';
import { resolveRoute } from '../src/router.js';
import { projectCard, projectSelector, projectDetailPanel } from '../src/project-ui.js';
import { projectGallery } from '../src/components.js';
import {projectBackgroundMarkup,backgroundToggleMarkup} from '../src/project-background.js';
import { stat } from 'node:fs/promises';
const index=renderPage(resolveRoute('#games/projects'));
assert.equal((index.match(/data-project-card=/g)||[]).length,Projects.length);
assert.ok(!index.includes('video-start')&&!index.includes('carousel-count')&&!index.includes('Watch overview'));
for(const project of Projects){
 const card=projectCard(project);
 assert.equal((card.match(/<a /g)||[]).length,1);
 assert.ok(!card.includes('<button'));
 assert.ok(card.includes(project.categories.join(' · ')));
 const page=renderPage(resolveRoute('#games/projects/'+project.id));
 assert.ok(page.includes('project-detail-panel'));
 assert.ok(page.includes('ui-header-plate'));
 assert.ok(page.includes('ui-carousel-arrow--prev'));
 assert.ok(project.gallery.length>0&&project.gallery.every(item=>item.thumbnail),'Every canonical project uses the same visual thumbnail dock');
 assert.equal(page.includes('class="gallery-thumbnails"'),project.gallery.length>0&&project.gallery.every(item=>item.thumbnail));
 assert.ok(!page.includes('gallery-count'));
 assert.match(page,/data-project-image-maximize[^>]*aria-haspopup="dialog"/);
 assert.match(page,/<dialog class="night-press__image-dialog"/);
 assert.equal((page.match(/data-dialog-image-direction=/g)||[]).length,project.gallery.length>1?2:0);
 assert.match(page,/data-dialog-image-count role="status"/);

 assert.ok(page.includes(project.buildUrl.replaceAll('&','&amp;')));
 for(const item of project.gallery.filter(item=>item.thumbnail))assert.ok((await stat(new URL('../'+item.thumbnail,import.meta.url))).size<12000,'Lightweight thumbnail exists');
}
const example={src:'media/example.png',thumbnail:'media/example.webp',alt:'<Screenshot & label>',caption:'A <caption>'};
const visualGallery=projectGallery(Array.from({length:9},()=>example));
assert.equal((visualGallery.match(/data-gallery-index=/g)||[]).length,9,'No fixed screenshot limit');
assert.ok(visualGallery.includes('Show &lt;Screenshot &amp; label&gt;')&&visualGallery.includes('A &lt;caption&gt;'),'Escape captions and labels');
assert.ok(!projectGallery([]).includes('class="gallery-thumbnails"'),'Empty gallery fallback');
assert.ok(!projectGallery([example,{src:'media/other.png'}]).includes('class="gallery-thumbnails"'),'Partial derivatives keep numbered fallback');
assert.ok(!projectGallery([{...example,thumbnail:'javascript:alert(1)'}]).includes('src="javascript:'),'Unsafe thumbnail URL is never rendered as a source');
assert.ok(projectCard({...Projects[0],title:'<unsafe>'}).includes('&lt;unsafe&gt;'));
const describedCard=projectSelector([{...Projects[0],description:['Detail copy remains here.','A <brief> sentence. A second sentence.']}]);
assert.ok(describedCard.includes('A &lt;brief&gt; sentence.')&&!describedCard.includes('A second sentence.'),'One escaped sentence from existing copy');
assert.ok(index.includes('class="project-selector__entry"')&&index.includes('data-project-brief=')&&!index.includes('project-card__summary')&&!index.includes('data-ui-index=')&&!index.includes('Project introduction forthcoming.'),'Separate brief, no overlay, numbered controls or placeholder intro');
assert.ok(!projectSelector([Projects[0]]).includes('data-project-direction'),'Single-project overview has no carousel controls');
assert.ok(!index.includes('data-project-direction')&&!index.includes('project-card__cta')&&!index.includes('tabindex="-1"'),'No overview arrows, inner CTA arrows or hidden tab stops');
assert.equal((projectSelector([]).match(/data-project-card=/g)||[]).length,0,'Empty project set remains supported');
assert.equal((projectSelector([...Projects,{...Projects[0],id:'fourth'}]).match(/data-project-card=/g)||[]).length,4);
assert.ok(projectDetailPanel('A & B','<p>Trusted slot</p>').includes('A &amp; B'));
for(const project of Projects){
 const background=project.backgroundMedia;
 assert.ok(background.src!==project.video.src,'Dedicated short loop, not showcase');
 assert.ok((await stat(new URL('../'+background.src,import.meta.url))).size<850000,'Small selected-game loop');
 assert.ok((await stat(new URL('../'+background.poster,import.meta.url))).size<100000,'Small still fallback');
}
const safeClip={backgroundMedia:{src:'https://example.com/clip.mp4',poster:'https://example.com/still.jpg'}};
const bg=projectBackgroundMarkup([safeClip,safeClip]);
assert.equal((bg.match(/<video /g)||[]).length,1,'Exactly one background player');
assert.ok(bg.includes('muted playsinline loop preload="none"')&&!bg.includes('<video src='),'Decorative muted loop starts only on selection');
assert.ok(bg.includes('aria-hidden="true"')&&backgroundToggleMarkup([safeClip]).includes('data-background-toggle'));
assert.equal(projectBackgroundMarkup([{backgroundMedia:{src:'javascript:alert(1)'}}]),'','Unsafe background URL rejected');
assert.equal(projectBackgroundMarkup([{}]),'','Missing asset keeps paper');

console.log('Projects contracts: shared cards/panels, dynamic counts, semantic single links, safe labels, actual category/build data and approved removals passed.');
