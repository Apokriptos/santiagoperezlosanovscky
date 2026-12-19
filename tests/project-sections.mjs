import assert from 'node:assert/strict';
import { stat } from 'node:fs/promises';
import { Projects,CaseStudies } from '../src/data.js';
import { projectSectionData } from '../src/project-section-data.js';
import { renderPage } from '../src/pages.js';
import { resolveRoute } from '../src/router.js';
import { projectSections } from '../src/project-sections.js';

for (const project of Projects) {
 const data=projectSectionData[project.id];
 assert.ok(data,project.title+' has a serializable data record');
 assert.deepEqual(JSON.parse(JSON.stringify(data)),data);
 const html=renderPage(resolveRoute('#games/projects/'+project.id));
 assert.equal((html.match(/role="tab" /g)||[]).length,3);
 assert.equal((html.match(/role="tabpanel" /g)||[]).length,3);
 assert.match(html,/data-project-section="showcase" aria-selected="true"/);
 assert.ok(html.indexOf('data-project-gallery')<html.indexOf('role="tablist" aria-label="Project sections"'),'index follows content');
 assert.equal((html.match(/data-contribution-toggle/g)||[]).length,data.groups.filter(g=>g.detail?.length||g.image?.src).length);
 assert.equal(new Set(data.groups.map(g=>g.id)).size,data.groups.length);
 for(const item of [data.image,...data.groups.map(g=>g.image)].filter(Boolean)) {
   assert.ok(item.alt&&item.caption,'context label');
   assert.ok((await stat(new URL('../'+item.src,import.meta.url))).size>0,'actual image');
   assert.match(item.src,/\.(png|webp|jpg|jpeg)$/i);
 }
 for(const id of project.caseStudies) assert.ok(CaseStudies.some(c=>c.id===id)&&html.includes('#games/case-studies/'+id));
}
const group=projectSectionData['project-1'].groups;
const n=group.length;
group.push({id:'temporary',title:'<Extra module>',summary:'Test',items:['One','Two'],detail:['<Extra detail>']});
const dynamic=projectSections(Projects[0],'<p>Game</p>');
assert.equal((dynamic.match(/data-contribution-toggle/g)||[]).length,n+1);
assert.ok(dynamic.includes('&lt;Extra module&gt;')&&dynamic.includes('&lt;Extra detail&gt;'));
group.pop();
const unknown=projectSections({id:'test-project',title:'& New'},'<p>Game</p>');
assert.match(unknown,/Contribution details are not yet available/);
assert.match(unknown,/Design notes are not yet available/);
console.log('Project sections: 3 labeled views, bottom index, serializable contribution content, valid contextual images, case links, and empty state passed.');

// Contribution focus mode is sized from the data, and only its case CTA is compact.
for (const project of Projects) {
 const result=renderPage(resolveRoute('#games/projects/'+project.id));
 const count=(projectSectionData[project.id].groups || []).length;
 assert.equal(result.includes('class="contrib-cards" style="--compact-rows:'+Math.max(1,count-1)+'"'),count>0);
 assert.match(result,/<h2 class="ui-section-title"><span class="ui-plate">My Contribution<\/span><\/h2>/);
 assert.equal((result.match(/practice-study--compact/g)||[]).length,project.caseStudies.length);
 assert.equal((result.match(/practice-study__status/g)||[]).length,project.caseStudies.length);
}
console.log('Contribution focus layout and scoped compact case CTA passed.');
