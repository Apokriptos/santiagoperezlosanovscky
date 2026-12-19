# Indexed project detail views

The existing project detail is the default **The Game** view. The other two views use the same project title, background, and contextual navigation. The bottom numbered index switches one mounted panel at a time, with a short directional slide and no drag slider. The gallery selection persists; leaving The Game pauses its video.

Content for **My Contribution** and **Design in Practice** is centralized in `src/project-section-data.js`, keyed by the stable project IDs from `src/data.js`. The object is JSON-serializable. It contains:

- `scope` and `intro`: concise authored copy.
- `groups[]`: stable `id`, `title`, `summary`, ordered `items[]`, optional `detail[]` paragraphs and optional `image {src,alt,caption}`.
- `decisions[]`: `title`, `challenge`, `decision`, and `prototype` text.
- `image`: optional contextual screenshot with alt text and caption.

Contribution grids are data-driven. An expandable card has at most one image, no video or carousel. One expansion remains open at a time. Desktop short sections place their index at the bottom of the viewport; longer sections expand the document naturally. Empty records deliberately show forthcoming text. Existing case-study links retain the project's configured release status. The original Dreadwoods and Dreadwoods: The Hunt are separate; do not copy newer game systems into the former's entry.

Initial copy is a starter draft based on confirmed work, with representative screenshots labeled as context, not direct system evidence. Refine it with the owner's approved edits. Do not fabricate responsibility, metrics, or results.

### Focused My Contribution layout
The dark contribution grid keeps all summaries in its resting state. Opening a module gives it most of the desktop deck and turns the remaining modules into title-only shortcuts. On phones the active card is first and shortcuts wrap below. Closing it restores the original grid. The three shared project stops use a centered segmented control and keep their existing keyboard behavior. Only My Contribution uses the reduced related-case action, with its full title and availability beside the arrow.
