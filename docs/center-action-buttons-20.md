# Center Roles and Projects actions — Pass 20

Role-card View Role buttons now align to the horizontal center of their content area. Project entry Case Study, Download Build and Play Gameplay buttons are horizontally centered within their containing panels/media. Existing sizes, links, button styles and interaction states are preserved.

Implementation: `styles/global-polish.css` changes role-card action alignment; `styles/project-detail.css` centers the project action row, build action and video-start control. No content, data, assets or routing changed.

Verification: `node tests/verify.mjs` passed. Browser measurements covered all six role cards and the three project actions at 1623×913 and 390×844: every action was centered within 0.008 CSS pixels and remained inside its container. The two desktop pages retained no horizontal or vertical overflow. Both screens were visually inspected; screenshots and measurements accompany the delivery.

No new placeholders or known issues were introduced. Existing Case Studies Coming soon states remain.

The complete repository ZIP contains files directly at its root and excludes `.git`, caches, temporary files, previous delivery ZIPs and transfer artifacts. Packaging checks archive CRC, inventory and every file SHA-256 against the unchanged final working tree. Extract over `F:\Git\santiagoperezlosanovscky`; the local `.git` directory is untouched.

Suggested commit: `Center Roles and Projects action buttons`
