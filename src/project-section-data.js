// Contribution and design notes. Image captions identify editorial context,
// not evidence that the pictured build contains the mechanic discussed nearby.
const contextImage = (folder, file, title) => ({
  src: `media/${folder}/${file}`,
  alt: `Screenshot from ${title}`,
  caption: `${title} project screenshot. Shown for visual context.`,
});
const hollow = contextImage('hollow-graves', 'ScreenShot00001.png', 'Hollow Graves');
const hollowLevel = contextImage('hollow-graves', 'ScreenShot00003.png', 'Hollow Graves');
const red = contextImage('reditus-umbrae', 'ScreenShot00001.png', 'Reditus Umbrae');

export const projectSectionData = {
  'project-1': {
    scope: 'Creative direction, technical game design, level design, and Blueprint implementation.',
    intro: 'I worked on how the player investigates the station, reads supernatural threats, and moves through spaces that reveal the story through play.',
    image: hollow,
    groups: [
      {
        id: 'investigation', title: 'Investigation',
        summary: 'Turn discovery into a player action that can feed a deduction.',
        items: ['Focus interaction', 'Clue discovery', 'Ars Cogitandi'],
        detail: ['I prototyped a hold-to-focus interaction for examining clues and the Ars Cogitandi console for working with investigation tokens.'],
        image: hollow,
      },
      {
        id: 'player-interface', title: 'Player Interface',
        summary: 'Give players a way to read, review, and reinterpret what they find.',
        items: ['Focus progress feedback', 'Journal navigation', 'Alternate clue readings'],
        detail: ['The focus ring shows the player when an examination is in progress. The journal organizes discoveries by category and opens individual entries, with alternate readings when the player has enough insight.'],
      },
      {
        id: 'gameplay-logic', title: 'Gameplay Logic',
        summary: 'Build survival tools and enemy behavior around what the player can perceive.',
        items: ['Lantern combat', 'Enemy perception', 'Investigation behavior'],
        detail: ['I worked on the lantern as both a light and combat tool, and on enemy behaviors that distinguish seeing the player, hearing a disturbance, and investigating the last known location.'],
      },
      {
        id: 'systems-tools', title: 'Systems & Tools',
        summary: 'Keep authored content separate from the Blueprints that use it.',
        items: ['Clue data assets', 'Investigation token data', 'Blueprint architecture'],
        detail: ['I used data assets for clues and tokens, so their identities and properties can be authored separately from the interaction logic. I also worked on the Blueprint systems that track discoveries and the tokens available to the player.'],
      },
      {
        id: 'level-design', title: 'Level Design',
        summary: 'Translate narrative goals into playable beats before dressing the environment.',
        items: ['Level beats', 'Spatial diagrams', 'Greybox iteration'],
        detail: ['I developed a workflow from narrative goals and encounter criteria through spatial diagrams, greyboxes, and in-engine iteration.', 'For the Arrival sequence, the player begins without power, works through quarantine, and reaches the hub before continuing toward the tram.'],
        image: hollowLevel,
      },
      {
        id: 'creative-production', title: 'Creative & Production',
        summary: 'Connect creative direction to planning, design documentation and implementation.',
        items: ['Creative direction', 'Production planning', 'Documentation'],
        detail: ['I owned production planning alongside creative direction and hands-on design. My work included documenting the game and turning design goals into level and systems work that could be prototyped in-engine.'],
      },
    ],
    decisions: [
      {
        title: 'Make clue discovery deliberate',
        challenge: 'A clue can be visible without the player realizing it is worth examining.',
        decision: 'Separate looking at a clue from committing to an examination.',
        prototype: 'A hold-to-focus interaction narrows the view and shows a progress ring while the player examines the clue.',
      },
      {
        title: 'Separate insight from composure',
        challenge: 'A single sanity meter would make it hard to distinguish composure from understanding.',
        decision: 'Treat sanity and insight as separate dimensions, not opposite ends of one meter.',
        prototype: 'Journal entries have separate ordinary and insight readings, letting the interpretation change without replacing the clue itself.',
      },
    ],
  },
  'project-2': {
    scope: 'Combat, gameplay systems, and hands-on Unreal Engine Blueprint prototyping.',
    intro: 'My work on the Reditus Umbrae prototype focused on close-range combat, readable impact, and upgrades that change how the player fights.',
    image: red,
    groups: [
      {
        id: 'combat-kit', title: 'Combat kit & hit feedback',
        summary: 'Give melee, heavy, ranged and dodge actions distinct jobs and feedback.',
        items: ['Melee combo', 'Charged heavy attack', 'Ranged attack and dash'],
        detail: ['I iterated on the melee combo, charge timing for the heavy attack, and ranged cooldown and aiming behavior.', 'The prototype uses hit stop, camera shake, and visual impact cues to help distinguish an ordinary hit from a critical hit.'],
        image: red,
      },
      {
        id: 'combat-space', title: 'Positioning & progression',
        summary: 'Use movement, placement and upgrade choices to vary otherwise similar encounters.',
        items: ['Dash push', 'Positional critical hits', 'Arena upgrades'],
        detail: ['I implemented push on dash and conditional critical hits for flanking and aerial attacks.', 'I iterated on the level-up interaction and core upgrade options, including melee, ranged, attack speed, ammunition, max health, and movement.'],
      },
    ],
    decisions: [
      {
        title: 'Give positioning a combat payoff',
        challenge: 'Changes in spacing can matter tactically without being obvious to the player.',
        decision: 'Reward specific positional setups, not just repeated attacks.',
        prototype: 'Flanking and aerial critical conditions, along with critical-hit feedback, make the changed outcome visible.',
      },
      {
        title: 'Treat the dash as a way through a crowd',
        challenge: 'Repositioning is less useful if surrounding enemies block the path.',
        decision: 'Let the dash push enemies so movement can create space.',
        prototype: 'A dash-push interaction in the arena build lets the player displace enemies while repositioning.',
      },
    ],
  },
  'project-3': {
    scope: 'Exploration in the original Dreadwoods narrative survival horror project.',
    intro: 'This entry covers the original Dreadwoods project. The gallery and showcase provide context while detailed contribution and iteration notes are being prepared.',
    image: contextImage('dreadwoods', 'DW_SS11.png', 'Dreadwoods'),
    groups: [],
    decisions: [],
  },
};
