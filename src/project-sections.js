import { assetUrl } from './components.js';
import { escape as e } from './html.js';
import { projectSectionData } from './project-section-data.js';

const stops = [['showcase','The Game'], ['contribution','My Contribution'], ['practice','Design in Practice']];
const figure = image => image?.src ? `<figure class="project-section-figure"><img src="${e(assetUrl(image.src))}" alt="${e(image.alt || '')}" loading="lazy" decoding="async">${image.caption ? `<figcaption>${e(image.caption)}</figcaption>` : ''}</figure>` : '';
const paragraphs = value => (Array.isArray(value) ? value : value ? [value] : []).map(line => `<p>${e(line)}</p>`).join('');
const label = text => `<p class="project-section-label"><span aria-hidden="true">//</span> ${e(text)}</p>`;
const arrow = '<span aria-hidden="true">›</span>';

function contribution(project, data, studies, caseAvailable) {
  const groups = data.groups || [];
  return `<header class="project-section-intro"><div>${label(project.title + ' · Project credits')}<h2 class="ui-section-title"><span class="ui-plate">My Contribution</span></h2>${paragraphs(data.scope)}</div></header>
    ${groups.length ? `<div class="contrib-cards" style="--compact-rows:${Math.max(1, groups.length - 1)}">${groups.map((group, i) => {
      const id = `project-module-${project.id}-${i}`;
      const expandable = Boolean(group.detail?.length || group.image?.src);
      return `<article class="contrib-card">
        <div class="contrib-card__body">
          <div class="contrib-card__header"><span class="contrib-num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
            <h3>${expandable ? `<button type="button" data-contribution-toggle aria-expanded="false" aria-controls="${id}">${e(group.title)}<span class="contrib-toggle-icon" aria-hidden="true"></span></button>` : e(group.title)}</h3>
          </div>
          ${paragraphs(group.summary)}
          ${group.items?.length ? `<ul>${group.items.map(item => `<li>${e(item)}</li>`).join('')}</ul>` : ''}
        </div>
        ${expandable ? `<div class="contrib-card__detail${group.image?.src ? ' has-image' : ''}" id="${id}" hidden><div class="contrib-card__text">${paragraphs(group.detail)}</div>${figure(group.image)}</div>` : ''}
      </article>`;
    }).join('')}</div>` : '<p class="project-section-empty">Contribution details are not yet available.</p>'}
    ${relatedStudies(studies, caseAvailable, 'Related work', true)}`;
}

function relatedStudies(studies, caseAvailable, heading = 'Related case study', compact = false) {
  if (compact) return studies.map(study => {
    const available = caseAvailable(study);
    const status = available ? 'View case study' : 'Coming soon';
    return `<div class="practice-study practice-study--compact"><div>${label(heading)}<p>${e(study.title)}</p><span class="practice-study__status${available ? '' : ' coming-soon-label'}">${status}</span></div><a href="#games/case-studies/${e(study.id)}" aria-label="${e(study.title)}${available ? '' : ' — Coming soon'}">${arrow}</a></div>`;
  }).join('');
  return studies.map(study => `<div class="practice-study"><div>${label(heading)}<p>${e(study.title)}</p></div><a href="#games/case-studies/${e(study.id)}" aria-label="${e(study.title)}${caseAvailable(study) ? '' : ' — Coming soon'}">${caseAvailable(study) ? 'View case study' : '<span class="coming-soon-label">Coming soon</span>'} ${arrow}</a></div>`).join('');
}

function practice(project, data, studies, caseAvailable) {
  const decisions = data.decisions || [];
  const lead = `<header class="project-section-intro practice-intro"><div>${label(project.title + ' · Design notes')}<h2>Design in Practice</h2>${paragraphs(data.intro)}</div></header>`;
  const columns = [['Challenge','challenge'], ['Design Decision','decision'], ['Prototype','prototype']];
  return `${lead}<div class="practice-body${data.image?.src ? ' has-context' : ''}">
    ${decisions.length ? `<div class="practice-decisions">${decisions.map((decision, i) => `<article class="practice-decision"><header><span class="contrib-num" aria-hidden="true">${String(i + 1).padStart(2,'0')}</span><h3>${e(decision.title)}</h3></header>
      <dl>${columns.filter(([,key]) => decision[key]).map(([name,key]) => `<div><dt>${name}</dt><dd>${paragraphs(decision[key])}</dd></div>`).join('')}</dl>
    </article>`).join('')}</div>` : '<p class="project-section-empty">Design notes are not yet available.</p>'}
    ${data.image?.src ? `<aside class="practice-context"><h3>Project context</h3>${figure(data.image)}</aside>` : ''}
    </div>${relatedStudies(studies, caseAvailable)}`;
}

export function projectSections(project, showcase, studies = [], caseAvailable = () => false) {
  const data = projectSectionData[project.id] || {};
  const id = `project-sections-${project.id}`;
  const panels = [showcase, contribution(project, data, studies, caseAvailable), practice(project, data, studies, caseAvailable)];
  return `<div class="project-sections" data-project-sections>
    ${stops.map(([key], i) => `<div class="project-section-view project-section-view--${key}" role="tabpanel" id="${id}-${key}" aria-labelledby="${id}-tab-${key}" tabindex="0" data-project-section-view="${key}"${i ? ' hidden' : ''}>${panels[i]}</div>`).join('')}
    <div class="project-section-index" role="tablist" aria-label="Project sections">${stops.map(([key, title], i) => `<button type="button" role="tab" id="${id}-tab-${key}" data-project-section="${key}" aria-selected="${i === 0}" aria-controls="${id}-${key}" tabindex="${i === 0 ? 0 : -1}"><span class="project-section-stop" aria-hidden="true">0${i + 1}</span><span class="project-section-stop-label">${title}</span></button>`).join('')}</div>
  </div>`;
}
