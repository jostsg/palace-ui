# Palace UI — Design Specification

> AI-first design spec. When building UIs for projects that use Palace UI,
> follow this document exactly. Include `palace.css` and write HTML using
> these classes. Do not invent new patterns — use what's here.

## Philosophy

- **Retro-technical.** Hard edges (border-radius: 0 everywhere), thick 2px borders, chunky offset box-shadows. Gradients on text, thin decorative stripes (≤3px), and narrow fixed bars (e.g. sticky CTAs) only — never on large surfaces or card backgrounds.
- **Three-color accent system.** Hot pink `#ff2d9b`, electric purple `#5b4cff`, cyan `#00e5ff`. These rotate across card lists and provide visual rhythm.
- **Snappy interactions.** All transitions are `0.1s`. Hovers lift elements up-left and cast a hard shadow down-right. Fast, mechanical feedback.
- **Uppercase everything.** All headings, labels and buttons are `text-transform: uppercase` with tracked letter-spacing. Body text and status messages, which are sentences, are the exception, and so are the labels of checkboxes and radio buttons (see Forms).
- **Dark on light.** `#0a0a0a` text on `#f0f0f0` background. Cards are white `#fff`. Code blocks invert to dark `#0a0a0a` backgrounds.
- **No border radius.** Ever. `border-radius: 0` is the rule, not the exception.
- **Content-width containers.** Max-width `640px` for main content, `420px` for auth/narrow forms.

## Setup

### Fonts

palace-ui ships Space Grotesk and JetBrains Mono as woff2 files in `fonts/`
(SIL Open Font License 1.1) and loads them from `palace.css` itself. Do not add
Google Fonts links: they send every visitor's IP address to Google, which German
courts have held to violate the GDPR without consent. Keep `fonts/` next to
`palace.css` when serving.

### Stylesheet

```html
<link rel="stylesheet" href="/vendor/palace-ui/palace.css">
```

Or if consuming via npm with a build tool:

```css
@import 'palace-ui/palace.css';
```

## Token Reference

### Colors

| Token | Value | Usage |
|---|---|---|
| `--p-accent-1` | `#ff2d9b` | Primary action, CTA buttons, first card in rotation |
| `--p-accent-2` | `#5b4cff` | Secondary action, links, input focus, second card |
| `--p-accent-3` | `#00e5ff` | Tertiary accent, navbar user, code highlights, third card |
| `--p-text` | `#0a0a0a` | Body text, borders |
| `--p-text-secondary` | `#444` | Body copy in cards, descriptions |
| `--p-text-muted` | `#666` | Subtitles, labels |
| `--p-text-faint` | `#6b6b6b` | Table headers, brand labels, meta text |
| `--p-text-on-fill` | `#fff` | Text on an accent or dark fill: filled buttons, the navbar brand, `.code-reveal`, `.badge`, `.tag-sticker`. A text colour, not a surface: use it instead of `#fff` or `--p-surface` |
| `--p-bg` | `#f0f0f0` | Page background |
| `--p-surface` | `#fff` | Card/container backgrounds |
| `--p-surface-inset` | `#f7f7f7` | Inset/recessed surfaces |
| `--p-dark` | `#0a0a0a` | Dark backgrounds (navbar, code, hover fills) |
| `--p-error` | `#ff4444` | Error states, danger zones: fills, borders, the error box |
| `--p-error-text` | `#c40000` | Red text (danger buttons, error text): 6.3:1 on white, where `#ff4444` is 3.4:1 |
| `--p-success` | `#00ff88` | Success states |
| `--p-warning` | `#ffcc00` | Warning states |
| `--p-info` | `var(--p-accent-3)` | Informational states (semantic alias for cyan) |
| `--p-overlay` | `rgba(10, 10, 10, 0.7)` | Overlay/backdrop for dialogs |
| `--p-hover-bg` | `#e8e8e8` | Subtle hover background for rows/lists |
| `--p-code-bg` | `#1a1a2e` | Inline code background on dark surfaces |
| `--p-code-highlight` | `#00ff88` | Highlighted code text (values, keys) |
| `--p-focus` | `var(--p-accent-2)` | Keyboard focus colour: rings and focus stickers. A surface sets it: cyan on `.navbar`, `.code-reveal` and `.poster`, purple again on `.navbar-light` and in `.navbar-menu-panel`. A new dark or coloured surface sets it too, at 3:1 or more against itself |
| `--p-focus-on` | `var(--p-text-on-fill)` | Text on a focus sticker. Set it with `--p-focus`: dark on cyan |

### Typography

| Token | Value |
|---|---|
| `--p-font` | `'Space Grotesk', system-ui, sans-serif` |
| `--p-font-mono` | `'JetBrains Mono', monospace` |

### Type Scale

Nine sizes in the same t-shirt names as spacing, in px like the body. Pick the step for what the text is, never a raw size. A new kind of text goes into one of these roles, not into a new step.

**UI sizes** sit 1px or 2px apart, because UI text is dense and a pixel shows. Each has one role:

| Token | Size | Line height | Role |
|---|---|---|---|
| `--p-text-2xs` | `11px` | `--p-leading` | Small labels, mostly caps: `label`, `.tag-sm`, `.eyebrow`, `th`, `.stat-label`, `.brand`, `.navbar-brand`, `.btn-sm`, `.badge`, `.tag-sticker`, `kbd`, the navbar menu's summary and group labels, the `.disclosure` summary |
| `--p-text-xs` | `12px` | `--p-leading` (`pre`: `--p-leading-prose`) | Meta: `.field-hint`, `.field-error`, `.tag`, `.footer`, `.navbar-user`, `pre` |
| `--p-text-sm` | `13px` | `--p-leading` (boxed paragraphs: `--p-leading-prose`) | Controls and dense data: buttons, `.input-sm`, `td`, `code`, `.status`, `textarea`, `.empty`, `.danger-zone p`, the navbar menu's items |
| `--p-text-md` | `14px` | `--p-leading` (`.card p`: `--p-leading-prose`) | Body: `body`, checkbox and radio labels, `h3`, `.subtitle`, list items, `.step p` |
| `--p-text-lg` | `16px` | `--p-leading` | Input text (16px keeps phones from zooming in on focus; `.input-sm` too on touch screens), `.btn-lg`, `.cta` |

**Display sizes** open out, about 1.33 apart (18, 24, 32, then 40 for the hero):

| Token | Size | Line height | Role |
|---|---|---|---|
| `--p-text-xl` | `18px` | `--p-leading` | `h2`, `.tagline` |
| `--p-text-2xl` | `24px` | `--p-leading-tight` for headings | `.step-num`, the number input, `h1` and `.stat` on phones |
| `--p-text-3xl` | `32px` | `--p-leading-tight` | `h1`, `.stat`, `.h1-hero` on phones |
| `--p-text-4xl` | `40px` | `--p-leading-tight` | `.h1-hero` |

| Token | Value | Usage |
|---|---|---|
| `--p-leading-tight` | `1.1` | Display headings (`h1`, `.h1-hero`) |
| `--p-leading` | `1.5` | Text: set on `body` and inherited by every step from 2xs to xl |
| `--p-leading-prose` | `1.6` | Paragraphs inside boxes (`.card p`, `.danger-zone p`) and `pre` |
| `--p-leading-loose` | `2` | Running text with a `.tag-sticker` in it (`p`, `li`, `dt`, `dd`, `td`, `label`, `.stat-label`), so the lines above and below clear the sticker |

Some line heights are set by their component rather than the scale: buttons and `.cta` use `1.3`, because their padding is derived from that one line to centre it in the control height; the navbar menu's summary takes the small control height as its line height, and its items use `1.4`; `.stat` uses `1`, a number with no second line; `.tag-sticker` keeps `--p-leading` in any text.

A size relative to its parent (`em`) is fine where something must scale with the text around it, such as a `kbd` inside a button (`0.85em`). A test fails on any other font size in `palace.css` that is not a `--p-text-*` token.

### Spacing

| Token | Value | Usage |
|---|---|---|
| `--p-space-2xs` | `2px` | Hairline gaps and padding: tight chips, mark offsets, an icon beside its text |
| `--p-space-xs` | `4px` | Tight gaps |
| `--p-space-sm` | `8px` | Button gaps, label to control |
| `--p-space-md` | `16px` | Space between cards and fields, standard padding |
| `--p-space-lg` | `24px` | Card padding, section spacing |
| `--p-space-xl` | `32px` | Intermediate section gaps |
| `--p-space-2xl` | `48px` | Between page-level columns and sections, hero padding |

### Spacing Rules

Spacing comes from the container, never from the component inside it.

1. **`space-*` between children.** A container spaces its direct children vertically with the owl selector (`> * + *` gets `margin-top`). Use it for any column: paragraphs, fields, cards, sections.

2. **`gap-*` in rows and grids.** A flex or grid container sets its `gap`. Its children get no margin. Rows palace lays out itself (`.control-row`, `.row-between`) have a default gap; on `.row-between` a `gap-*` utility wins.

3. **Margin only for a single exception.** One element that needs more or less space than its container gives it gets its own margin, with a comment saying why.

4. **Padding is the inside of a box**, never the space between things.

5. **Components set no outer margin.** A component styles its inside only: `.card`, `.card-static`, `.card-dialog`, `label`, `.stat-row`, `.page-header` and dialog parts have no margin around them. An outer margin would add to a `gap` or fight a `space-*`. Components that space their own children (`.page-header`, `.code-reveal`, `dialog`, list items in a container) do it with `:where()` rules, so a `space-*` utility on them always wins.

6. **Missing values become tokens.** When a value is missing, add it to palace as a token instead of writing a raw number in an app. A raw value is only for a genuine one-off, with a comment saying why.

Sizes for both: `2xs` (2px), `xs` (4px), `sm` (8px), `md` (16px), `lg` (24px), `xl` (32px), `2xl` (48px), the `--p-space-*` scale.

**Exceptions:** dividers (`.divider`, `.divider-danger`, `.gradient-stripe`) use top and bottom margin because they are separators by nature. `margin: auto` centres containers and dialogs. The `.stat-label` 2px optical nudge and the rules between the navbar menu's groups are part of those components.

### Shadows

Offsets only; combine with a colour: `box-shadow: var(--p-shadow-md) var(--p-accent-2)`. Pick a size by role, never write a raw offset. Inset indicator lines (`inset 3px 0 0`) are not offset shadows and stay as they are.

Shadows mark boxes that lie on the page: a bordered box inside a card or another shadowed box keeps its border and has no shadow.

A shadow means height, not light. Every shadow falls down-right, as from one light source, and shows how far a box stands above what it lies on: a card lies on the page and casts one; what is printed on the card (a panel, a field, a status inside it) is part of its surface and casts none. A shadow on something that does not stand above its surface claims a sheet that is not there.

**Controls: height belongs to the pointer.** The same states as Material 3's elevation, in palace's look (hard shadow, a visible lift, `0.1s`):

| State | Height |
|---|---|
| Rest | Flat, no shadow |
| Hover | Lifts up-left (`--p-lift-sm`, or `--p-lift-lg` for outline and CTA) and casts its shadow down-right |
| Pressed (`:active`) | Back down: flat, no shadow, hover's colours kept |
| Disabled | Flat, no shadow |
| Focus | Never a lift. A `.btn`, `.cta` or tab shows a viewfinder (see Focus Visible) that lifts with it under the pointer and leaves the shadow alone |
| Current (a tab, a pressed toggle) | Stays down, marked by its fill |

So at rest a page shows shadows only on its boxes, and at most one control casts one: the one under the pointer. Touch has no hover (`@media (hover: none)`): a tap never leaves a control lifted, so a control must read as pressable flat, by its border and its label, and the lift is a bonus for a mouse. Anything new that is pressed (a tab, a chip that is a button) follows this table; it never lifts at rest and never keeps a shadow when pressed.

| Token | Usage |
|---|---|
| `--p-shadow-xs` | Keys (`kbd`) |
| `--p-shadow-sm` | Small chips |
| `--p-shadow-md` | Controls: button hover, field focus |
| `--p-shadow-lg` | Boxes and cards: status boxes, cards, dialogs, the navbar menu panel |
| `--p-shadow-xl` | The one loud block on a page: `.poster` |

Boxes, by component:

- **`lg`:** `.card-static` (`--p-text`, at rest and on hover; it never lifts), `.status` (`--p-text`, on the page only: inside a `.card`, `.card-static`, `.card-dialog`, `dialog` or `.navbar-menu-panel` it has none), `dialog`, `.card-dialog` and `.navbar-menu-panel` (`--p-accent-2`; the dialog card looks like a dialog, and the panel floats above the page like one), and `.card` on hover (the lift casts its accent; at rest a `.card` is flat, so a list of cards shows the shadow where the pointer is).
- **Blocks that stand alone:** `.poster` (`xl`, `--accent`, pink by default). It has a `--p-border-thick` (3px) border.
- **Deliberately none:** tables (rules between rows, no outer box), `pre` and `.code-reveal` (they scroll sideways, which would clip a shadow), `.tag-sticker` and other tags (small chips, flat), and the disabled state of any control.

A shadow reaches 4px right and below its box (6px for the `xl` poster). Leave that room inside a container that clips (`overflow: hidden`, `auto` or `scroll`); palace's own layouts clip nothing a box sits in.

### Layout

| Token | Value |
|---|---|
| `--p-container-width` | `640px` |
| `--p-container-narrow` | `420px` |
| `--p-navbar-height` | `52px` |

### Controls

| Token | Value | Usage |
|---|---|---|
| `--p-control-height` | `44px` | Text inputs, selects, number input, buttons |
| `--p-control-height-sm` | `32px` | `.btn-sm`, `.input-sm`, a button inside `.input-action` |
| `--p-control-height-lg` | `52px` | `.btn-lg`, `.cta` |

## Component Catalog

### Page Shell

Every page follows this structure:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Page Title</title>
  <!-- palace (keep fonts/ next to palace.css) -->
  <link rel="stylesheet" href="/vendor/palace-ui/palace.css">
</head>
<body>
  <!-- optional navbar -->
  <!-- content -->
</body>
</html>
```

### Navbar

```html
<nav class="navbar">
  <a href="/" class="navbar-brand">App Name</a>
  <div class="navbar-right">
    <span class="navbar-user">Username</span>
    <button class="btn btn-sm">Log Out</button>
  </div>
</nav>
```

A navbar menu for the signed-in user is a `<details class="navbar-menu">`: the summary looks like `.navbar-user` and is as tall as `.btn-sm` (`--p-control-height-sm`, 32px), so a menu and a small button in the navbar line up, and the panel's links and buttons are its items. A form in the panel (sign out) sits under a thin rule. It works without JavaScript; a script can add Escape and closing from outside.

```html
<nav class="navbar">
  <a href="/" class="navbar-brand">App Name</a>
  <div class="navbar-right">
    <details class="navbar-menu">
      <summary><span class="visually-hidden">Account: </span>Username</summary>
      <div class="navbar-menu-panel">
        <p class="navbar-menu-label" aria-hidden="true">Your teams</p>
        <ul aria-label="Your teams"><li><a href="/a" aria-current="true">Team A</a></li></ul>
        <a href="/account">Account</a>
        <form method="post" action="/logout"><button type="submit">Sign out</button></form>
      </div>
    </details>
  </div>
</nav>
```

Group items with `.navbar-menu-group`: a thin rule above, like the one before sign out, and an optional `.navbar-menu-label` as its heading. A setting that is switched on and off is a `button.navbar-menu-setting` with `aria-pressed`: its name sits on the left and a small square switch on the right, pink when pressed. Toggle `aria-pressed` with a script, or submit a form that renders the new state. Use it for on/off settings, not for links.

```html
<div class="navbar-menu-group" role="group" aria-labelledby="menu-settings">
  <p class="navbar-menu-label" id="menu-settings">Settings</p>
  <button type="button" class="navbar-menu-setting" aria-pressed="true">Notifications</button>
  <button type="button" class="navbar-menu-setting" aria-pressed="false">Sound</button>
</div>
```

`.visually-hidden` hides text visually and keeps it for screen readers (see Visually Hidden).

The navbar's one call to action is a `.btn-primary`: it keeps its pink fill there, while other navbar buttons stay quiet. A `.btn-secondary` keeps its purple fill too: use it for a reminder that should be seen but not compete with the page's pink main action. Entries that should sit in the navbar on a wide screen and in the menu on a phone get `.hide-narrow` in the navbar and appear again, with `.hide-wide`, in the menu panel (the 480px breakpoint). When the user has something to check, mark that panel item with `.navbar-menu-attention`: it gets a square pink dot after its text, and the menu a dot in its summary's corner, but only while the item is actually in the menu (a `.hide-wide` item on a wide screen is not, because its call to action sits in the navbar).

```html
<nav class="navbar navbar-light">
  <a href="/" class="navbar-brand">App Name</a>
  <div class="navbar-right">
    <a class="btn btn-sm btn-outline hide-narrow" href="/help">Help</a>
    <a class="btn btn-sm btn-primary hide-narrow" href="/passkey">Add a passkey</a>
    <details class="navbar-menu">
      <summary><span class="visually-hidden">Account: </span>Username</summary>
      <div class="navbar-menu-panel">
        <a class="hide-wide navbar-menu-attention" href="/passkey">Add a passkey</a>
        <a class="hide-wide" href="/help">Help</a>
        <a href="/account">Account</a>
      </div>
    </details>
  </div>
</nav>
```

With an icon beside the brand name (`.navbar-brand` uses `inline-flex` layout with `gap: 10px`; images/SVGs are auto-sized to 24×24):

```html
<nav class="navbar">
  <a href="/" class="navbar-brand">
    <img src="/icons/app-icon.svg" alt="">
    <span>App Name</span>
  </a>
  <div class="navbar-right">
    <span class="navbar-user">Username</span>
    <button class="btn btn-sm">Log Out</button>
  </div>
</nav>
```

Light variant for pages that need a white navbar:

```html
<nav class="navbar navbar-light">
  <a href="/" class="navbar-brand">App Name</a>
  <div class="navbar-right">
    <span class="navbar-user">Username</span>
    <button class="btn btn-sm">Log Out</button>
  </div>
</nav>
```

### Page Header

Standard spacing for non-hero pages (after navbar). Provides `48px` top padding and `8px` between its children.

```html
<div class="container page-header">
  <h1>Page Title</h1>
  <p class="subtitle">Helpful subtitle</p>
  <!-- content -->
</div>
```

Combines with any container class:

```html
<div class="container-narrow page-header">
  <h1>Narrow Page</h1>
  <p class="subtitle">For auth forms</p>
  <!-- content -->
</div>
```

Spacing: `48px` top padding and `8px` between its children; it has no outer margin. To give the content more room than the heading, group the heading and subtitle and put a `space-*` class on the header:

```html
<div class="container page-header space-xl">
  <div class="space-sm">
    <h1>Page Title</h1>
    <p class="subtitle">Helpful subtitle</p>
  </div>
  <!-- content -->
</div>
```

Do **not** use on landing/hero pages (those use custom hero spacing).

### Hero Section (Landing Pages)

```html
<div class="container space-lg" style="padding-top: 80px; padding-bottom: 48px;">
  <p class="brand">App Name</p>
  <h1 class="h1-hero">Main Headline Here</h1>
  <p class="tagline">
    A sentence or two explaining what this does. Keep it short.
  </p>
  <div class="gap-sm" style="display: flex; flex-wrap: wrap;">
    <a href="/signup" class="cta cta-primary">Sign Up</a>
    <a href="/login" class="cta cta-secondary">Log In</a>
  </div>
</div>
```

When the app has a visual mark/icon, use `.brand-lockup` instead of a standalone `.brand`:

```html
<div class="container space-xl" style="padding-top: 80px; padding-bottom: 48px;">
  <div class="brand-lockup">
    <img src="/icons/app-icon.svg" alt="">
    <div>
      <p class="brand" style="font-size: var(--p-text-xl); letter-spacing: 3px;">App Name</p>
      <p class="subtitle">Short descriptor</p>
    </div>
  </div>
  <h1 class="h1-hero">Main Headline Here</h1>
  <!-- ... -->
</div>
```

### Brand Lockup

Icon beside app name and descriptor, forming a single cohesive block. The icon scales to match the combined text height.

```html
<div class="brand-lockup">
  <img src="/icons/app-icon.svg" alt="">
  <div>
    <p class="brand">App Name</p>
    <p class="subtitle">Short descriptor</p>
  </div>
</div>
```

Use in hero sections and landing pages where the app has a visual mark. The `.brand` and `.subtitle` classes handle typography; `.brand-lockup` handles layout only.

### Card List (3-Color Rotation)

When you have a list of cards, the accent color auto-rotates via `nth-child`. Cards have no margin; the list spaces them with `space-md` (or `gap-md` in a grid):

```html
<div class="container space-md">
  <div class="card">
    <h2>First Card</h2>
    <p>Description goes here. Color will be accent-1 (pink).</p>
  </div>
  <div class="card">
    <h2>Second Card</h2>
    <p>This one gets accent-2 (purple).</p>
  </div>
  <div class="card">
    <h2>Third Card</h2>
    <p>This one gets accent-3 (cyan).</p>
  </div>
</div>
```

For explicit accent control (e.g. server-rendered cards), use the `--accent` custom property:

```html
<div class="card" style="--accent: var(--p-accent-2)">
  <h2>Specific Accent</h2>
</div>
```

### Static Card

For cards used as form containers or static content that should not lift on hover. It keeps its `--p-shadow-lg` shadow in `--p-text`, at rest and on hover:

```html
<div class="card-static space-md">
  <div class="field">
    <label for="name">Name</label>
    <input type="text" id="name" placeholder="Enter your name">
  </div>
</div>
```

Use `.card-static` instead of `.card` when the card is a container (e.g. auth forms, settings panels) rather than a clickable list item.

### Dialog Card

A static card that looks like a `<dialog>`: the same border and the `--p-shadow-lg` shadow in `--p-accent-2`, at rest and on hover; it never lifts. Use it for a confirmation that is a page of its own ("Pulling rank?" with its two buttons), not a modal. It works alone and needs no `.card-static`; on a `.card-static` it takes over the shadow. It spaces nothing itself (the dialog's rhythm is for `<dialog>`): space its children with `space-*`.

```html
<div class="card-dialog space-lg">
  <div class="space-sm">
    <h2>Pulling rank?</h2>
    <p>The printer is yours right away. Everyone in line gets notified.</p>
  </div>
  <div class="space-sm">
    <button class="btn btn-lg btn-danger-fill btn-block">Use urgent claim</button>
    <a class="btn btn-lg btn-outline btn-block" href="/">Not now</a>
  </div>
</div>
```

### Buttons

Size modifiers compose with any color variant. `.btn` works on `<button>` and on `<a>` alike: a button and a link button of the same size are the same height (44px default, 32px `.btn-sm`, 52px `.btn-lg` and `.cta`, from the control height tokens) and line up side by side. The height is a minimum: a button grows when its label wraps.

```html
<!-- Size modifiers -->
<button class="btn btn-sm btn-primary">Small Primary</button>
<button class="btn btn-primary">Medium Primary</button>
<button class="btn btn-lg btn-primary">Large Primary</button>

<!-- Primary (hot pink) — main actions -->
<button class="btn btn-primary">Create</button>

<!-- Secondary (purple) — secondary actions -->
<button class="btn btn-secondary">Copy</button>

<!-- Outline (transparent) — tertiary actions -->
<button class="btn btn-outline">View Details</button>

<!-- Danger (red) — destructive inline actions -->
<button class="btn btn-sm btn-danger">Revoke</button>

<!-- Danger full-width — destructive section actions -->
<button class="btn btn-danger btn-block">Delete My Account</button>

<!-- Danger filled — the main action of a confirmation, beside Cancel.
     Error fill, black label and border (as .status-error); dark with a red label on hover -->
<button class="btn btn-danger-fill">Delete track</button>
<a class="btn btn-outline" href="/tracks/office">Cancel</a>

<!-- CTA (larger) — hero sections. `.cta` is a semantic alias for `.btn-lg` -->
<a href="/signup" class="cta cta-primary">Sign Up</a>
<a href="/login" class="cta cta-secondary">Log In</a>

<!-- Disabled (any button) -->
<button class="btn btn-primary" disabled>Processing...</button>
```

### Done Button

A button that says its action worked: `.is-done` on a `.btn` turns it green (`--p-success`) with a black label and border, whatever variant it wore, and hover keeps it green. Swap the label ("Copy" becomes "Copied") and put a pixel tick in front; keep the same button, so the width and the page don't move. The tick is an `svg` that takes the label colour (`currentColor`). Set it for about 2 s, then take the class off. `.btn-block.is-done` stays a full-width row. Say the result for screen readers in a hidden live region (`.visually-hidden`, `role="status"`).

```html
<button type="button" class="btn btn-lg btn-primary btn-block is-done">
  <svg width="18" height="18" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true">
    <rect x="1" y="4" width="1" height="1"/><rect x="2" y="5" width="1" height="1"/><rect x="3" y="6" width="1" height="1"/><rect x="4" y="5" width="1" height="1"/><rect x="5" y="4" width="1" height="1"/><rect x="6" y="3" width="1" height="1"/><rect x="7" y="2" width="1" height="1"/>
  </svg>
  <span>Copied</span>
</button>
```

### Code Fill

A short code (six digits and a gap) set as large as its box allows. `.code-fill` on a wrapper makes it a size container; `.code-fill-num` on the number sets monospace type at 25.5 container widths (`25.5cqi`), so six digits plus one `0.3em` gap span the wrapper on any screen. The number never wraps. Keep the digits for the eye and give screen readers the plain code: hide the digits (`aria-hidden="true"`) and add a `.visually-hidden` copy.

```html
<div class="code-fill">
  <p class="code-fill-num">
    <span class="visually-hidden">Code: 4 8 2 1 9 3</span>
    <span aria-hidden="true" style="display: flex">
      <span>4</span><span>8</span><span>2</span><span style="width: 0.3em"></span><span>1</span><span>9</span><span>3</span>
    </span>
  </p>
</div>
```

For a plain number, `482<span style="display: inline-block; width: 0.3em"></span>193` works the same.

### Countdown Button

A button with a ring that drains: the time until the next automatic action ("Check now" while the page checks every 5 s). `.btn-countdown` lays the ring and the label out as a centred row (`.btn-block.btn-countdown` stays full width). The `svg.countdown-ring` holds three parts: `.countdown-ring-track` (a faint full circle), `.countdown-ring-left` (the circle that drains, `pathLength="100"`, turned to start at the top) and `.countdown-ring-head` (an arrow on the circle's top, so a spin shows). The ring drains once over `--countdown` (default `5s`; set it on the button or an ancestor) and stays empty. It restarts when the button is rendered again, so re-render it with each automatic check.

While the button or an ancestor has `.htmx-request` (htmx puts it on the element that asks) the ring spins. With reduced motion the ring stands still and full.

```html
<button type="button" class="btn btn-lg btn-outline btn-block btn-countdown" style="--countdown: 5s">
  <svg class="countdown-ring" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
    <circle class="countdown-ring-track" cx="12" cy="12" r="9" fill="none" stroke-width="2.5"/>
    <circle class="countdown-ring-left" cx="12" cy="12" r="9" fill="none" stroke-width="2.5" pathLength="100" transform="rotate(-90 12 12)"/>
    <path class="countdown-ring-head" d="M12 0.5 L16 3 L12 5.5 Z"/>
  </svg>
  <span>Check now</span>
</button>
```

### Forms

A `.field` holds a label, its control and an optional hint or error, with 8px between them. Labels have no margin of their own; always put a label and its control in a `.field`. Space a column of fields with `space-md`.

```html
<form class="card-static space-md">
  <div class="field">
    <label for="name">Your Name</label>
    <input type="text" id="name" placeholder="Enter your name">
  </div>
  <div class="field">
    <label for="email">Email</label>
    <input type="email" id="email" aria-invalid="true" aria-describedby="email-error">
    <p class="field-error" id="email-error">Enter an email address with a domain, like you@example.com.</p>
  </div>
  <div class="field">
    <label for="pass">Password</label>
    <input type="password" id="pass" aria-describedby="pass-hint">
    <p class="field-hint" id="pass-hint">At least 8 characters.</p>
  </div>
  <button class="btn btn-primary btn-block">Submit</button>
</form>
```

`.field-hint` is muted small text; `.field-error` is small red text. Connect either to the control with `aria-describedby`. `aria-invalid="true"` on an input, select or textarea gives it a red border, and a red shadow on focus.

All controls share one height. Text inputs, selects and the number input are exactly `--p-control-height` (44px) tall; buttons have it as a minimum and grow when a label wraps. A textarea starts at the control height. A field and a button beside it line up by construction.

A label that wraps a checkbox or radio button (`<label><input type="checkbox"> Email me when my record falls</label>`) is a sentence, so it is sentence case at 14px in the body text colour, not the uppercase tracked field label. This is the default for `label:has(> input[type="checkbox"], > input[type="radio"])`; a label that only sits beside its checkbox or radio button (`<label for="x">` next to `<input id="x">`) keeps the uppercase field-label style.

A setting that is on or off is a `.switch`: a `<label>` that wraps its name and an `<input type="checkbox" role="switch">`. The name sits on the left (sentence case, like a checkbox label), a square switch on the right, at least the control height tall. Off is a white track with a black knob on the left; on is purple with a white knob on the right: second rank, so pink stays the page's one action. The track is a control (see Shadows): it lifts with a black `--p-shadow-md` on hover, drops back when pressed, and focuses with the checkbox ring. It is a real checkbox, so it works without JavaScript: submit it with a form, or let CSS follow it (`:has(:checked)`). Use it for one setting with an obvious off; for a choice between named options use radio buttons. (The navbar menu has its own small switch, `.navbar-menu-setting`.)

```html
<label class="switch">Dark code<input type="checkbox" role="switch"></label>
```

A `<select>` is styled like the text inputs, with a drawn chevron:

```html
<div class="field">
  <label for="direction">Direction</label>
  <select id="direction"><option>Anticlockwise</option><option>Clockwise</option></select>
</div>
```

For a compact row (a filter, an inline rename) add `.input-sm` to an input or a select: it is `--p-control-height-sm` (32px) tall with a 1px border and 13px text, the height of `.btn-sm`, so they line up in a `.control-row`. On touch screens (`pointer: coarse`) the text is 16px, because iOS zooms the page when a smaller field is focused. A select keeps 28px of padding at its end for the caret. Use it for the whole row: do not mix it with default-height controls.

```html
<div class="control-row">
  <input type="search" class="input-sm" placeholder="Filter" aria-label="Filter">
  <select class="input-sm" aria-label="Direction"><option>Anticlockwise</option><option>Clockwise</option></select>
  <button class="btn btn-sm btn-primary">Apply</button>
</div>
```

A `.control-row` puts inputs, fields and buttons on one line, aligned to the bottom, 8px apart. Inputs, selects, textareas, `.input-action`s and fields grow and share the width, starting from `--control-row-min` (12rem); buttons keep their natural width, may wrap their label, and the row wraps when it is narrow.

The row aligns its items to the bottom of each `.field`, so a field in a row holds only its label and control. Put the row's hint or error below the row, not inside the `.field`, or the button no longer lines up with the control. Space them with `space-sm` on a wrapper.

```html
<div class="control-row">
  <input type="text" placeholder="Label" aria-label="Label">
  <button class="btn btn-primary">Create</button>
</div>

<div class="control-row">
  <div class="field">
    <label for="driver">Driver</label>
    <input type="text" id="driver">
  </div>
  <div class="field">
    <label for="car">Car</label>
    <select id="car"><option>Red</option><option>Blue</option></select>
  </div>
  <button class="btn btn-primary">Add Driver</button>
</div>

<div class="space-sm">
  <div class="control-row">
    <div class="field">
      <label for="code">Transponder</label>
      <input type="text" id="code" aria-invalid="true" aria-describedby="code-error">
    </div>
    <button class="btn btn-primary">Assign</button>
  </div>
  <p class="field-error" id="code-error">That transponder is already assigned.</p>
</div>
```

Form grids and column layouts are not part of palace: build them with `gap-*` and `space-*`.

A field with a button inside, at its right end (show/hide a password, paste, copy). The input reserves the button's width plus its 8px inset from the edge (`--input-action-width` is the button's width, default `4.75rem`); the button is centred in the input's box and lifts with the input on focus, so they stay aligned. The button is the small control height. Use `.btn-sm`, a real `<button type="button">`, and for a toggle let the visible text and the accessible name change together ("Show" / `aria-label="Show password"` and "Hide" / "Hide password"). Pick one way to say the state: a changing name, or a fixed name with `aria-pressed` — never both.

```html
<div class="field">
  <label for="pw">Password</label>
  <div class="input-action">
    <input type="password" id="pw" autocomplete="off">
    <button type="button" class="btn btn-sm btn-outline" aria-label="Show password">Show</button>
  </div>
</div>
```

### Status Messages

```html
<!-- Success — use role="status" for polite announcements -->
<div class="status status-success" role="status">Account created successfully</div>

<!-- Error — use role="alert" for urgent announcements -->
<div class="status status-error" role="alert">Something went wrong</div>

<!-- Warning — use role="alert" for urgent announcements -->
<div class="status status-warning" role="alert">Your session will expire soon</div>

<!-- Info — use role="status" for polite announcements -->
<div class="status status-info" role="status">New features are available</div>

<!-- Neutral (base, no color variant) -->
<div class="status">Neutral message</div>
```

Use `role="alert"` for error and warning messages (assertive — interrupts the user). Use `role="status"` for success and info messages (polite — announced at the next opportunity). Omit the role for neutral/static messages that don't need to be announced.

Status boxes on the page carry palace's hard shadow (`--p-shadow-lg` in `--p-text`); leave room for it (4px right and below) inside containers that clip. Inside a `.card`, `.card-static`, `.card-dialog`, `dialog` or `.navbar-menu-panel` a status keeps its border and has no shadow (see Shadows).

```html
<form class="card-static space-md">
  <div class="status status-error" role="alert">That passkey didn't work. Try again.</div>
  <!-- fields -->
</form>
```

Show/hide with JavaScript:
```js
function showStatus(el, msg, type) {
  el.textContent = msg;
  el.className = 'status status-' + type; // 'success', 'error', 'warning', 'info'
  el.style.display = 'block';
}
```

### Tables

```html
<table>
  <thead>
    <tr>
      <th>Name</th>
      <th>Value</th>
      <th>Date</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Compression</td>
      <td style="font-weight: 600;">12 clicks</td>
      <td>Mar 1, 2026</td>
    </tr>
  </tbody>
</table>
```

### Code Blocks

Standard code block:
```html
<pre>const config = {
  server: "https://example.com"
};</pre>
```

Dark reveal panel (for secrets, API keys, terminal output). It puts 8px between its children:
```html
<div class="code-reveal">
  <p class="eyebrow" style="color: var(--p-accent-3);">
    Copy this — you won't see it again
  </p>
  <code>sk_live_abc123def456</code>
  <div class="gap-sm" style="display: flex;">
    <button class="btn-secondary">Copy</button>
  </div>
</div>
```

Copy inside the field: `.code-copy` holds the value and an icon button, one line, always. A value too long for the field ends in an ellipsis (select-all and the button still take all of it). The button is a control-high square, cyan like the panel's border, pink on hover; `.is-done` turns it green with a tick for the moment after a copy. Give it an `aria-label`. Without JavaScript, hide the button (`hidden`) and the value stays selectable. A `.code-reveal` (and anything in a `.step`) may shrink, so the field truncates instead of widening the page.

```html
<div class="code-reveal">
  <p class="eyebrow" style="color: var(--p-accent-3);">Shared account</p>
  <div class="code-copy"><code>printer@example.com</code><button type="button" aria-label="Copy email"><svg width="20" height="20" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true"><path d="M3 0h7v1H3zM3 1h1v5H3zM9 1h1v6H9zM5 6h5v1H5zM0 3h6v1H0zM0 4h1v6H0zM5 4h1v2H5zM1 9h5v1H1zM5 7h1v2H5z"/></svg></button></div>
</div>
```

A secret (a password, a key) shows dots until asked: the value goes in `<span class="code-value">`, the dots in `<span class="code-mask" aria-hidden="true">`, and a `<label class="code-show">` with a checkbox and two icons sits before the copy button: the eye, then the eye struck through. Ticked, the value replaces the dots and the struck-through eye replaces the eye, so the button shows its state. (With one icon it stays the same in both states.) It is a real checkbox, so showing works without JavaScript and reads as a toggle; give the checkbox an `aria-label` ("Show password"). The copy button copies the value whether it is shown or not, so nobody has to show a password to use it.

```html
<div class="code-copy"><code><span class="code-mask" aria-hidden="true">••••••••••••</span><span class="code-value">correct-horse-battery</span></code><label class="code-show"><input type="checkbox" aria-label="Show password"><svg width="20" height="20" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true"><path d="M3 2h4v1H3zM1 3h2v1H1zM7 3h2v1H7zM0 4h1v2H0zM9 4h1v2H9zM1 6h2v1H1zM7 6h2v1H7zM3 7h4v1H3zM4 4h2v2H4z"/></svg><svg width="20" height="20" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true"><path d="M4 2h3v1H4zM1 3h2v1H1zM7 3h2v1H7zM0 4h1v2H0zM9 4h1v2H9zM1 6h2v1H1zM8 6h1v1H8zM3 7h4v1H3zM4 4h1v2H4zM5 5h1v1H5zM0 0h1v1H0zM1 1h1v1H1zM2 2h1v1H2zM3 3h1v1H3zM6 6h1v1H6zM7 7h1v1H7zM8 8h1v1H8zM9 9h1v1H9z"/></svg></label><button type="button" aria-label="Copy password"><svg width="20" height="20" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true"><path d="M3 0h7v1H3zM3 1h1v5H3zM9 1h1v6H9zM5 6h5v1H5zM0 3h6v1H0zM0 4h1v6H0zM5 4h1v2H5zM1 9h5v1H1zM5 7h1v2H5z"/></svg></button></div>
```

### Tabs

Sibling pages behind one menu entry (Rules, How it works, FAQ). `<nav class="tabs">` holds plain links in a row, each a control-high box with a black border, as wide as its label needs. The current page has `aria-current="page"` and is purple: where you are is second rank, pink stays the page's one action. Labels never wrap; keep them short. A tab is a control (see Shadows): flat at rest, it lifts with a black `--p-shadow-md` on hover and drops back when pressed; the current tab stays down. Its colours never change under the pointer, and it focuses with the buttons' viewfinder. Each tab is a real page (the server renders it), so it works without JavaScript.

```html
<nav class="tabs" aria-label="Help">
  <a href="/help" aria-current="page">Rules</a>
  <a href="/help/how">How it works</a>
  <a href="/help/faq">FAQ</a>
</nav>
```

### Disclosure

`<details class="disclosure">` hides content behind a summary (show a password, more detail). The summary is a small uppercase label (11px, bold, tracked), as wide as its text, in accent-2 (purple) with a caret before it that turns down when open; it turns pink on hover and focuses as a sticker, like a text link (see Focus Visible). It is padded to a 24px target. The content sits 8px below the summary, and its children 8px apart (put inline content such as a bare `<code>` in a block, or it gets no space); a `space-*` on the disclosure wins. Use a real `<summary>` and no script.

```html
<details class="disclosure">
  <summary>Why a passkey?</summary>
  <p>No password to forget or leak. Your device signs you in.</p>
</details>
```

Inside `.code-reveal` the summary is cyan (accent-3), like the panel's border, with a cyan focus sticker, and the panel spaces the disclosure like its other children:

```html
<div class="code-reveal">
  <p class="eyebrow" style="color: var(--p-accent-3);">Shared account</p>
  <code>printer@example.com</code>
  <details class="disclosure">
    <summary>Show password</summary>
    <code>correct-horse-battery</code>
  </details>
</div>
```

### Tags & Badges

```html
<!-- Tag (bordered, light background) -->
<span class="tag">Volume Spacer</span>

<!-- Small tag (--p-text-2xs 11px text, --p-space-2xs 6px padding) for dense rows and meta lines; compose with .tag -->
<span class="tag tag-sm">Not counted</span>

<!-- Badge (dark background, --p-text-on-fill text) -->
<span class="badge">clicks</span>

<!-- Inside a heading, a tag, badge or sticker keeps its own look: not the h1's gradient fill, nor a heading's case, tracking or colour -->
<h1>Abbey Road <span class="tag">Practice</span></h1>
```

### Steps (Numbered Instructions)

```html
<div class="steps">
  <div class="step">
    <span class="step-num">1</span>
    <p><strong>Create an account</strong> with a passkey</p>
  </div>
  <div class="step">
    <span class="step-num">2</span>
    <p><strong>Get an API key</strong> and paste the config</p>
  </div>
  <div class="step">
    <span class="step-num">3</span>
    <p><strong>Go.</strong> Start using the tools</p>
  </div>
</div>
```


### Picture Steps (Numbered Pictures)

How-to steps as pictures, like an assembly manual: each a frame with a number in its corner and the words under it, three a row. `ol.picture-steps`, each `<li>` a `.picture-step-frame` (an `<svg>` or `<img>` that fills it) and the words. A step only some people do gets a `.step-tag` in the frame's top right corner ("swap", "not Bambu"): small black caps on white. `.picture-steps-cont` carries the numbering on from the strip before (one job split by a line of text); `.picture-steps-wide` puts the picture and the words side by side, for a step that stands alone. Change the columns with `--cols`. The pictures and any motion in them are the app's; give them `aria-hidden="true"`, the words carry the step.

```html
<ol class="picture-steps">
  <li><div class="picture-step-frame"><svg aria-hidden="true">…</svg><b class="step-tag">swap</b></div><span>Lift the spool out</span></li>
  <li><div class="picture-step-frame"><svg aria-hidden="true">…</svg></div><span>Spool into a free slot</span></li>
  <li><div class="picture-step-frame"><svg aria-hidden="true">…</svg></div><span>Close the lid</span></li>
</ol>
<p>Then:</p>
<ol class="picture-steps picture-steps-cont picture-steps-wide">
  <li><div class="picture-step-frame"><svg aria-hidden="true">…</svg></div><span>On the screen: <strong>Continue</strong></span></li>
</ol>
```

### Poster

The one loud block of a landing page, like a sign stuck to the wall: black, white text, a hard 6px shadow in an accent (`--accent`, pink by default). The gradient `h1.h1-hero` and stickers keep their own colours on it; an `.eyebrow` is cyan, and so is an `<em>` (bold, not italic: the one highlighted bit, "2 waiting"). Inside, `.steps` get their numbers in pink, purple and cyan squares (in threes, dark text on cyan) and white bold text, with a rule above. The poster spaces its children 32px apart.

```html
<section class="poster">
  <div class="space-sm">
    <p class="eyebrow">The shared 3D printer</p>
    <h1 class="h1-hero">Claim it before you print</h1>
  </div>
  <div class="steps">
    <div class="step"><span class="step-num">1</span><p>Scan the QR code on the printer</p></div>
    <div class="step"><span class="step-num">2</span><p>Claim it, or take a spot</p></div>
    <div class="step"><span class="step-num">3</span><p>Print</p></div>
  </div>
</section>
```

### Space and Gap

`space-*` puts the same vertical space between the direct children of a container. Apply it to the parent.

```html
<div class="space-md">
  <p>First item</p>
  <p>16px above</p>
  <p>16px above</p>
</div>
```

`gap-*` sets the gap of a flex or grid container, for rows and grids.

```html
<div class="gap-sm" style="display: flex; flex-wrap: wrap;">
  <span class="tag">One</span>
  <span class="tag">Two</span>
</div>
```

Available: `2xs` (2px) · `xs` (4px) · `sm` (8px) · `md` (16px) · `lg` (24px) · `xl` (32px) · `2xl` (48px), as `space-md`, `gap-md` and so on.

### Row Between

`.row-between` puts its children on one line at both ends, centred vertically: a line of text on the left, a small button on the right. It wraps when narrow. Its gap is 8px (`--p-space-sm`); a `gap-*` utility on it wins.

```html
<div class="row-between">
  <p>Don't need it anymore?</p>
  <button class="btn btn-sm btn-outline">Give up my spot</button>
</div>
```

`.stack-*` is a deprecated alias of `space-*` and will be removed in a later release.

### Text Right

`.text-right` right-aligns text (`text-align: right`). Use it for a quiet line at the end of a form, at body size and with no divider: "Been here before? Sign in".

```html
<p class="text-right">Been here before? <a href="/sign-in">Sign in</a></p>
```

### Dividers

```html
<!-- Standard dashed divider -->
<hr class="divider">

<!-- Danger divider (above danger zones) -->
<hr class="divider-danger">
```

### Danger Zone

```html
<hr class="divider-danger">
<div class="danger-zone space-sm">
  <h2>Danger Zone</h2>
  <p>This will permanently delete your account. This cannot be undone.</p>
  <button class="btn btn-danger btn-block">Delete My Account</button>
</div>
```

### Footer

```html
<div class="container">
  <div class="footer">
    Built with care. <a href="/">Home</a>
  </div>
</div>
```

### Empty States

```html
<p class="empty">No items yet</p>
```

### Gradient Stripe

A thin (3px) animated gradient divider. Uses the 3-accent gradient with a shifting `background-position`.

```html
<hr class="gradient-stripe">
```

Use between header and content, or between major sections as a vibrant alternative to `.divider`.

### Stat Callout

Oversized number with a small label below. Picks up the card's `--accent` color automatically.

```html
<div>
  <div class="stat">180mm</div>
  <div class="stat-label">Travel</div>
</div>
```

`.stat-plain` sets the number or word in `--p-text` instead of the accent, so the card's primary button is the only thing that leads. The card's `--accent` still colours everything else in it, such as its `.tag-sticker`s:

```html
<div class="card-static space-sm" style="--accent: var(--p-accent-2)">
  <div class="stat stat-plain">Printing</div>
  <div class="stat-label">Claimed by <span class="tag-sticker">Anna</span></div>
</div>
```

Group multiple stats in a flex row with `.stat-row`:

```html
<div class="stat-row">
  <div>
    <div class="stat">180mm</div>
    <div class="stat-label">Travel</div>
  </div>
  <div>
    <div class="stat">20%</div>
    <div class="stat-label">Sag</div>
  </div>
</div>
```

### Sticker Tags

Filled accent-colored tags with slight rotation for a sticker-board feel. Use instead of `.tag` when you want more visual pop.

```html
<span class="tag-sticker">Volume Spacer</span>
<span class="tag-sticker">Custom Tune</span>
<span class="tag-sticker">Bleed Kit</span>
```

Rotation alternates automatically via `nth-child`. Tags pick up `--accent` from their parent card.

A sticker can sit inside wrapping text. It is taller than a line and tilted, so a `p`, `li`, `dt`, `dd`, `td`, `label` or `.stat-label` that holds one takes `--p-leading-loose` (2) and the lines around it clear it; the sticker keeps its own line height (`--p-leading`) and size. Nothing to add in the markup:

```html
<div class="stat-label"><span class="tag-sticker">Simon</span> wants to go ahead of you. Feeling generous?</div>
<p class="field-hint">Reminds <span class="tag-sticker">Simon</span> to release the printer if it's no longer needed.</p>
```

A sticker can also be a headline: `.tag-sticker-lg` sets it in display type (`--p-text-3xl`) with more room. Use it for the one status that should jump out ("You're next"), not for names.

```html
<div class="tag-sticker tag-sticker-lg">You're next</div>
```

### Action Stack

A few ways forward from one state, fused into one block with a hard purple shadow. Each `.action-item` is the button: a 36px `.action-tile` (an icon), a label, a line on what happens, an arrow. Order them by how likely they are; the drastic one last. Hover (and keyboard focus) fills the row with its colour and turns the tile white. Items are purple; `.action-danger` red and `.action-quiet` cyan, both with dark text when filled. `--tile` overrides a tile's colour (e.g. a white tile behind a red icon). A form action is a `button.action-item` in its `form`; it loses the button look.

```html
<div class="action-stack">
  <form method="post" action="/poke"><button type="submit" class="action-item">
    <span class="action-tile">🫵</span><span><strong>Poke Simon</strong><small>An hour to answer, or it's yours.</small></span>
  </button></form>
  <a class="action-item action-danger" href="/urgent" style="--tile: var(--p-surface)">
    <span class="action-tile">🏎️</span><span><strong>Urgent claim</strong><small>Take it now. 1 left this month.</small></span>
  </a>
  <a class="action-item action-quiet" href="/give-up">
    <span class="action-tile">…</span><span><strong>Give up my spot</strong><small>Out of the line. Asks first.</small></span>
  </a>
</div>
```

### Feature Row and Ranked List

Information, not choices: the counterpart to the Action Stack. Nothing here is a button, so there is no coloured shadow, no hover and no tile around an icon. `.feature-row` is the one thing that stands above a list (who has it): purple, white text, a cyan `.eyebrow`, an optional `.feature-icon` with no box. Recolour it with `--row` and `--on-row` (e.g. `style="--row: var(--p-accent-3); --on-row: var(--p-text)"` for a cyan "free" row with dark text). `.ranked-list` is an `<ol>` that numbers itself in big faint numbers, rows split by thin rules; `aria-current` on an item marks "you": black with white text (not pink: pink is the one thing to do, and a row is none). `data-rank` gives an item its own number, so a shortened list keeps the real positions.

```html
<div class="feature-row">
  <span class="feature-icon"><svg width="44" height="44">…</svg></span>
  <div><p class="eyebrow">Claimed</p><strong>Simon</strong><small>Since 14:17</small></div>
</div>
<ol class="ranked-list">
  <li><strong>Mara</strong><small>Waiting since 15:05</small></li>
  <li aria-current="true"><strong>You</strong><small>Waiting since 16:43</small></li>
  <li><strong>Ben</strong><small>Waiting since 16:50</small></li>
</ol>
```

A long list, shortened (the first two, then you):

```html
<ol class="ranked-list">
  <li data-rank="1"><strong>Mara</strong><small>Waiting since 11:02</small></li>
  <li data-rank="2"><strong>Ben</strong><small>Waiting since 11:15</small></li>
  <li data-rank="6" aria-current="true"><strong>You</strong><small>Waiting since 12:40</small></li>
</ol>
```

### Toast

A `.status` that floats over the bottom of the screen and goes on its own: it slides up, stays 5 s, then slides away and hides (CSS only, no script; with reduced motion it just appears and disappears). It is as wide as a `.container-narrow`'s content, centred, `--p-space-lg` above the bottom edge (plus the safe area), above the navbar and under a spotlight. It keeps the status's border and black shadow; the colour says what happened:

- `.status-success`: you did something and it worked.
- `.status-info`: done, and now it's someone else's move, or just so you know.
- `.status-warning`: something happened to you while you weren't looking.

Errors are not toasts: a message that must not be missed stays in the page (`.status-error`, `role="alert"`). Use `role="status"` so screen readers announce it. Show it once: render it on the page that follows the action (e.g. from a one-time cookie set on the redirect), so a reload doesn't show it again. Put it at the end of `<body>`: an ancestor with a `transform`, `filter` or `contain` would pin it to that box instead of the screen.

```html
<body>
  …
  <p class="status status-info toast" role="status">Asked. Lea and Max got pinged.</p>
</body>
```

### Status Line

A slim line flush with the top and sides of a card, its first child: a square dot and one line of text. White, with a 2px black rule below. It cancels the card's `--p-space-lg` padding (`.card-static`, `.card-dialog`), so use it on those. The dot takes its colour from `--dot` (default `--p-text`); a `<strong>` in the text is small tracked caps.

When it runs long, only the name is cut: wrap it in `.status-name` and it alone shrinks to an ellipsis, while the rest ("claimed it · at 13:05 · 2 waiting") always stays visible. Without a `.status-name` the `<strong>` is what gets cut. The text is a flex row, which drops the spaces at the edges of the `<strong>` and the name; each gives one word space back, so write the spaces as usual.

```html
<section class="card-static space-lg">
  <div class="status-line"><span class="status-dot" style="--dot: var(--p-accent-1)"></span><span class="status-text"><strong><span class="status-name">Maximilian-Alexander von Hohenberg</span> claimed it</strong> · at 13:05 · 2 waiting</span></div>
  …
</section>

<div class="status-line"><span class="status-dot" style="--dot: var(--p-accent-3)"></span><span class="status-text"><strong>Free right now</strong> · nobody waiting</span></div>
```

When the line reports a connection (a live feed, a device that reports in), use the dot's three states instead of a colour of your own, so every product says it the same way: `.is-live` (green, `--p-success`) while it is connected, `.is-pending` (yellow, `--p-warning`) while it is on its way back by itself, `.is-off` (an empty square, `--p-surface`) when there is no connection. Say the state in the text too; the colour alone is not enough.

```html
<div class="status-line"><span class="status-dot is-live"></span><span class="status-text"><strong>Live</strong> · connected</span></div>
<div class="status-line"><span class="status-dot is-pending"></span><span class="status-text"><strong>Reconnecting…</strong> · the page tries by itself</span></div>
<div class="status-line"><span class="status-dot is-off"></span><span class="status-text"><strong>Not connected</strong> · the page stopped trying</span></div>
```

### Footnote

The small grey line at the bottom of a card, with a symbol: it looks like `.field-hint`, the icon beside the text (`.footnote-icon` never shrinks). In a `space-*` stack it stands `--p-space-xl` off the element above, set apart from the buttons.

```html
<p class="footnote"><span class="footnote-icon" aria-hidden="true">🔔</span>We'll ping you when it's your turn.</p>
```

### Entrance Animation

Fade-up entrance for staggered card lists. Apply `.fade-up` and set `animation-delay` per element.

```html
<div class="card fade-up" style="animation-delay: 0s">...</div>
<div class="card fade-up" style="animation-delay: 0.1s">...</div>
<div class="card fade-up" style="animation-delay: 0.2s">...</div>
```

Uses `animation-fill-mode: both` so elements stay hidden until their delay fires.

### Watermark Background

Fixed-position SVG watermarks for visual texture. Non-interactive (`pointer-events: none`), very low opacity.

```html
<div class="watermarks">
  <svg style="top: 10%; left: -5%;"><!-- SVG content --></svg>
  <svg style="top: 50%; right: -5%;"><!-- SVG content --></svg>
</div>
```

### Lists

Lists inside `.container` or `.container-narrow` are automatically styled with proper padding and markers:

```html
<div class="container">
  <ul>
    <li>Unordered list item</li>
    <li>Another item</li>
  </ul>
  <ol>
    <li>Ordered list item</li>
    <li>Another item</li>
  </ol>
</div>
```

### Dialog

A native `<dialog>` styled as a card: border, purple offset shadow, overlay backdrop. It spaces its own children — its direct children, or children of a direct `<form>` (`<form method="dialog">`): 4px below the heading, 8px after a paragraph, 24px after the subtitle and before the actions. Actions go in a `<menu>`, one `<li>` per button; the buttons share the width equally. A modal dialog stays centred in any container. For a confirmation that is a whole page rather than a modal, use `.card-dialog` (see Dialog Card).

```html
<dialog>
  <form method="dialog">
    <h2>Title</h2>
    <p class="subtitle">Supporting line</p>
    <p>Body text.</p>
    <menu>
      <li><button class="btn" value="cancel">Cancel</button></li>
      <li><button class="btn btn-primary" value="confirm">Confirm</button></li>
    </menu>
  </form>
</dialog>

<!-- Without a form, the same rhythm on its direct children -->
<dialog>
  <h2>Title</h2>
  <p class="subtitle">Supporting line</p>
  <p>Body text.</p>
  <menu>
    <li><button class="btn">Cancel</button></li>
    <li><button class="btn btn-primary">Confirm</button></li>
  </menu>
</dialog>
```

### Kbd

Inline keyboard key: bordered, uppercase mono, with a pink `--p-shadow-xs` shadow.

```html
<kbd>Ctrl</kbd> + <kbd>Z</kbd>
```

A code someone types on another device, one large key per digit (`.kbd-lg`, 24px, with a 3px pink shadow), and the field it is typed into (`.input-code`: 32px mono digits, spaced and centred):

```html
<p><kbd class="kbd-lg">4</kbd> <kbd class="kbd-lg">8</kbd> <kbd class="kbd-lg">2</kbd> <kbd class="kbd-lg">1</kbd></p>
<div class="field">
  <label for="code">The code on your phone</label>
  <input type="text" id="code" class="input-code" inputmode="numeric" autocomplete="one-time-code" maxlength="4">
</div>
```

### Check List

What you have and what is still missing (ways to sign in, setup steps). A done row (`.check-done`) is a green (`--p-success`) box with a solid border, a ✓ and a shadow, so it reads as done at a glance; a row not done yet is dashed and grey, with an empty dashed box. The ✓ box comes from the stylesheet. Inside, a `<strong>` and a `<small>` each take a line.

```html
<ul class="check-list">
  <li class="check-done"><strong>Email</strong><small>lea@example.com · a link gets you in</small></li>
  <li><strong>Passkey · not yet</strong><small>One tap on this device</small></li>
</ul>
```

A row can carry one action, such as changing what it holds: a `.check-action` link as its last child. It sits at the row's end, beside both lines, so the row keeps its height, and it is black on every row (palace's purple on the green row is only 4:1). Use a plain word ("Change"), not an icon: an icon in a box reads as a second ✓.

```html
<li class="check-done"><strong>Email</strong><small>lea@example.com</small><a class="check-action" href="/ways/email">Change</a></li>
```

### Spotlight

Points out one control the first time someone needs it (where the help lives, a new setting). The page goes dark (`--p-overlay`), the control stays lit with a cyan ring, and a bubble with a sticker, one line and two buttons hangs under it. The whole thing is a form that records "seen": its dark layer `.spotlight-dim` is a submit button, so a tap anywhere dark dismisses it without JavaScript, and so does the bubble's outline button. The bubble's purple button goes to the thing itself. Show it once (the server decides, e.g. by a cookie), then render the plain control. Put it where the control lives, such as `.navbar-right`; no ancestor may make a stacking context. Keep `.spotlight-dim` out of the tab order (`tabindex="-1"`, `aria-hidden="true"`): the bubble's own button says the same.

```html
<div class="navbar-right">
  <form class="spotlight" method="post" action="/help/seen">
    <button type="submit" class="spotlight-dim" tabindex="-1" aria-hidden="true"></button>
    <a class="btn btn-sm btn-outline spotlight-target" href="/help">How it works</a>
    <div class="spotlight-call space-sm" role="status">
      <div class="tag-sticker" style="--accent: var(--p-accent-2)">New on this device?</div>
      <p>The login and the house rules live up here. Always.</p>
      <div class="gap-sm" style="display: flex"><a class="btn btn-sm btn-secondary" href="/help">Show me</a><button type="submit" class="btn btn-sm btn-outline">Got it</button></div>
    </div>
  </form>
  <details class="navbar-menu">…</details>
</div>
```

### Visually Hidden

`.visually-hidden` keeps text for screen readers and draws nothing: a label for an icon-only column, the name of the row an "Edit" button acts on.

```html
<button class="btn btn-sm btn-outline">Edit<span class="visually-hidden"> Ada</span></button>
```

It is absolutely positioned where the text would have been, with no `top` or `left`, so it stays where the text is and a screen reader moving to it does not jump the page. That means it still counts toward the width of its containing block. **A scrolling container (`overflow-x: auto`) holding `.visually-hidden` text needs `position: relative`**; without it the hidden text's containing block is the page, and a wide table makes the whole page scroll sideways on a phone.

```html
<div style="overflow-x: auto; position: relative;">
  <table>…<th><span class="visually-hidden">Actions</span></th>…</table>
</div>
```

## Accessibility

### Focus Visible

Focus takes its colour from `--p-focus` (purple by default; cyan on `.navbar`, `.code-reveal` and `.poster`), so it stays visible on every surface. There are two shapes:

- **Viewfinder.** A `.btn`, a `.cta` and a tab show `:focus-visible` as four brackets in their corners, `3px` thick and `8px` long, `4px` inside the border: camera focus, drawn on the button. The brackets lift with the button under the pointer and leave its hover shadow alone, so focus and hover never fight. They are `--p-focus`, and black (`--p-dark`) on a filled button at rest (primary, secondary, danger fill, done, the current tab), where purple would not show. In forced-colours mode, which drops backgrounds, the brackets become a ring.
- **Controls ring.** A bare `<button>` (no `.btn`), links with a class, checkboxes, radio buttons and `<summary>` show `:focus-visible` as a `2px` outline in `--p-focus`, `2px` out. Brackets would not fit a checkbox.
- **Text items sticker.** A text link (an `<a>` with no class) and a `.disclosure` summary become a sticker: filled with `--p-focus`, text in `--p-focus-on`, the underline hidden, a `3px` outline in the same colour as its edge. Nothing moves. Under the pointer focus wins (pink text would fail on the fill). Pressed is a short pink flash with dark text. A box around a word reads as a browser default; the sticker is palace's own language.

| Text item | On white | On `.navbar`, `.code-reveal`, `.poster` |
|---|---|---|
| Rest | purple (cyan summary on `.code-reveal`) | the surface's link colour |
| Hover | pink | pink |
| Focus, also hovered | purple sticker, white text | cyan sticker, dark text |
| Pressed | pink sticker, dark text | pink sticker, dark text |

`:visited` has no style of its own on purpose.

Height belongs to the pointer: focus never lifts a button or gives it a shadow. A focused button under the pointer keeps hover's fill, lift and shadow; its ring closes onto its edge (offset 0) and lifts with it, and the shadow grows by the ring's width so it starts outside the ring. A button inside `.input-action` has its ring on its edge, so it stays inside the field.

Fields keep their own focus style: a field is where you type, so it shows focus (also from a click) with a purple border, shadow and lift; an input with `aria-invalid="true"` shows a red border and shadow. In forced-colors mode, where borders take system colours and shadows are dropped, a focused field takes an outline. The navbar menu's summary rings in the navbar's `--p-focus` (cyan). Items in `.navbar-menu-panel` keep their inset ring, and `.action-item` its own fill.

### Reduced Motion

The system respects `prefers-reduced-motion: reduce`. When enabled, all animations and transitions are effectively disabled (duration set to `0.01ms`).

### Contrast

- Third-card headings (cyan rotation) use dark text (`--p-text`) instead of cyan for accessible contrast on white
- `--p-text-faint` is `#6b6b6b` (4.5:1 contrast ratio on `#f0f0f0`)

## Icon Style

When creating SVG icons for palace-ui projects:

- Use **stroke-based** icons (not filled)
- `stroke-linecap: square` and `stroke-linejoin: miter` (matches the hard-edge aesthetic)
- `stroke-width: 2` (matches `--p-border-width`)
- Color with `currentColor` so icons inherit text color

## Layout Patterns

### Auth Pages (Login, Register)

Use `container-narrow page-header` (420px). No navbar. Centered with top padding.

```html
<body>
  <div class="container-narrow page-header space-lg">
    <div class="space-sm">
      <p class="brand">App Name</p>
      <h1>Page Title</h1>
      <p class="subtitle">Helpful subtitle</p>
    </div>
    <form class="card-static space-md">
      <!-- fields -->
    </form>
    <p style="text-align: center; font-size: var(--p-text-sm); color: var(--p-text-muted);">
      Already in? <a href="/login">Log in</a>
    </p>
  </div>
</body>
```

### Dashboard Pages

Navbar + container with `page-header`. Use `divider` between major sections.

```html
<body>
  <nav class="navbar">...</nav>
  <div class="container page-header space-xl">
    <div class="space-sm">
      <h1>Dashboard</h1>
      <p class="subtitle">Manage your stuff</p>
    </div>
    <!-- content sections -->
    <hr class="divider">
    <!-- more sections -->
    <hr class="divider-danger">
    <div class="danger-zone">...</div>
  </div>
</body>
```

### Landing/Public Pages

Full container, no navbar. Hero section, then card list, then footer.

```html
<body>
  <div class="container" style="padding-top: 80px; padding-bottom: 48px;">
    <!-- hero -->
  </div>
  <div class="container" style="padding-bottom: 20px;">
    <!-- card list -->
  </div>
  <div class="container">
    <div class="footer">...</div>
  </div>
</body>
```

## Interaction Rules

1. **Hover = lift + shadow.** Elements move `translate(-1px, -1px)` or `translate(-2px, -2px)` and cast a hard shadow in the opposite direction. Shadow color matches the element's accent.
2. **Focus never changes height.** Controls focus with a ring in `--p-focus` and no lift; text links and disclosure summaries focus as a sticker in `--p-focus`; lift and shadow come only from the pointer. Fields are the exception, with their own focus: the border turns accent-2 (purple), with the `--p-shadow-md` shadow and a small lift. Number inputs focus to accent-1 (pink).
3. **Disabled = flat gray.** `#ddd` background, `#999` text, `#ccc` border. No transform, no shadow, `cursor: not-allowed`.
4. **Transitions are 0.1s.** Never slower. The UI should feel mechanical and responsive.
5. **Links underline with border-bottom**, not `text-decoration`. Hover swaps from accent-2 (purple) to accent-1 (pink).
6. **`@keyframes` ≠ transitions.** The 0.1s rule applies to hover/focus transitions. Entrance animations (`@keyframes`) and infinite loops (gradient-shift) use their own appropriate durations.
7. **Gradient stripes** are decorative (≤3px). They use the 3-accent gradient with animated `background-position`. This is not a "gradient surface."

## Color Usage Rules

- **accent-1 (pink):** Primary buttons, first card in a list, CTA buttons, link hover color
- **accent-2 (purple):** Secondary buttons, links, input focus borders, second card
- **accent-3 (cyan):** Navbar user name, code highlights, key reveal borders, third card
- **Never mix** accent colors in a single element (except the gradient on h1 text)
- **The 3-color rotation** applies to any list of sibling cards: 1=pink, 2=purple, 3=cyan, 4=pink...
- **Error is always `#ff4444`**, success is always `#00ff88`, warning is `#ffcc00`, info is `#00e5ff`. Status colors are not accent colors. Text on a status color is always dark `--p-text`; red text uses `--p-error-text`, never `#ff4444`.

## Do's and Don'ts

### Do
- Use uppercase for headings, labels, buttons and badges; status messages are sentences in sentence case
- Use the 3-color card rotation for any list of cards
- Keep `border-radius: 0` everywhere
- Use `2px solid` borders on cards, buttons, inputs
- Use hard shadows (a `--p-shadow-*` size and a colour) — never blurred shadows
- Use `font-weight: 700` for headings and buttons
- Use `letter-spacing` on all uppercase text (0.5px to 2px)
- Keep containers at 640px max width
- Use dashed borders for dividers (`2px dashed #ccc`)

### Don't
- Add border-radius to anything
- Use `box-shadow` with blur (the third value must always be `0`)
- Use gradients on large surfaces or card backgrounds (allowed on: text, decorative stripes ≤3px, narrow fixed bars)
- Use colors outside the token system
- Use `text-decoration: underline` for links (use `border-bottom` instead)
- Use hover/focus transitions slower than `0.1s` (keyframe animations are exempt)
- Put body text in uppercase (only headings, labels, buttons)
- Use more than 640px for content width
- Create soft/subtle hover effects — make them obvious

## Responsive Breakpoint

Single breakpoint at `480px`:

```css
@media (max-width: 480px) {
  /* h1 shrinks, container gets tighter padding, cards lose some padding */
}
```

Palace CSS handles h1, container, and card adjustments automatically. For page-specific adjustments:

```css
@media (max-width: 480px) {
  .hero { padding: 48px 16px 32px; }
  .cta-row { flex-direction: column; }
}
```

## Migrating to 0.14

0.14 moves spacing from components to containers. Check every page:

- Rename `stack-*` to `space-*`. `.stack-*` is deprecated: it still works for now, as an alias of `space-*`, and will be removed in a later major version.
- `.card` and `.card-static` have no margin. Wrap a list of cards in `space-md`, or `gap-md` in a flex or grid container.
- Labels have no margin. Put each label and its control in a `.field`.
- `.page-header`, `.stat-row`, `.code-reveal` and dialog parts set no outer margin. Give the space after them from the parent with `space-*` or `gap-*`.
- A dialog, `.page-header` and `.code-reveal` now space only their own children (a dialog: its direct children, or those of a direct `<form>`), with `:where()` rules, so a `space-*` on them wins. Content nested deeper gets no space from them: give its wrapper a `space-*`.
- Inputs, selects and the number input are exactly 44px tall. Buttons are at least 44px (32px `.btn-sm`, 52px `.btn-lg` and `.cta`) and grow when a label wraps. Check rows of fields and buttons against them; a `.control-row` lines them up.
- In a `.control-row`, put a field's hint or error below the row, not inside the `.field`.
- Replace a margin that spaced siblings with `space-*` or `gap-*` on their parent.
