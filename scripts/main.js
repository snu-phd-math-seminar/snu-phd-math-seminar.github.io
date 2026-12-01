:root {
  --ink: #1a1614;
  --ink-muted: #5a504a;
  --ink-faint: #70665e;   /* >= 4.8:1 on every background used */
  --paper: #faf8f4;
  --paper-warm: #f3efe8;
  --rule: #d8d0c4;
  --line: #bdb2a2;        /* timeline rail */
  --accent: #8b1a1a;
  --accent-light: #f5ece8;
  --mono: 'DM Mono', monospace;
  --serif: 'EB Garamond', Georgia, serif;
}

*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  scroll-behavior: smooth;
}

body {
  font-family: var(--serif);
  background: var(--paper);
  color: var(--ink);
  font-size: 18px;
  line-height: 1.75;
}

/* ── Keyboard focus ── */
a:focus-visible,
button:focus-visible,
summary:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
  border-radius: 2px;
}

/* the mobile nav scrolls sideways and would clip an outer outline */
nav a:focus-visible {
  outline-offset: -4px;
}

/* ── Header ── */
header {
  border-bottom: 1px solid var(--rule);
  padding: 3rem 0 2rem;
  background: var(--paper);
}

.header-inner {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 2rem;
}

.series-label {
  font-family: var(--mono);
  font-size: 12px;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--accent);
  margin-bottom: 0.75rem;
}

header h1 {
  font-size: clamp(2rem, 5vw, 3.2rem);
  font-weight: 500;
  line-height: 1.15;
  margin-bottom: 0.75rem;
}

.title-arrow {
  color: var(--accent);
  font-weight: 400;
  margin: 0 0.1em;
}

.header-meta {
  color: var(--ink-muted);
  font-size: 1rem;
  display: flex;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.header-meta span::before {
  content: '· ';
  color: var(--ink-faint);
}

.header-meta span:first-child::before {
  content: '';
}

/* ── Nav ── */
nav {
  background: var(--paper-warm);
  border-bottom: 1px solid var(--rule);
  position: sticky;
  top: 0;
  z-index: 100;
}

nav ul {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 2rem;
  list-style: none;
  display: flex;
}

/* equal-width tabs spanning exactly the content width, so the bar
   lines up with the header text and section headings on both sides */
nav li {
  flex: 1 1 0;
}

nav a {
  display: block;
  padding: 0.85rem 0.5rem;
  text-align: center;
  white-space: nowrap;
  font-family: var(--mono);
  font-size: 13px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  text-decoration: none;
  color: var(--ink-muted);
  border-bottom: 2px solid transparent;
  transition: all 0.2s ease;
}

nav a:hover,
nav a.active {
  color: var(--accent);
  border-bottom-color: var(--accent);
}

/* ── Layout ── */
main {
  max-width: 1280px;
  margin: 0 auto;
  padding: 3rem 2rem 6rem;
}

section,
.split {
  scroll-margin-top: 90px;
}

section {
  margin-bottom: 5rem;
}

/* ── Two-column rows ──
   .split wraps two sections that sit side by side on wide screens
   and stack (with the normal section spacing) on narrower ones. */
@media (min-width: 1100px) {
  .split {
    display: grid;
    gap: 3rem;
    margin-bottom: 5rem;
  }

  .split > section {
    margin-bottom: 0;
    min-width: 0;
  }

  /* row 1: upcoming card (wider) | announcements, equal height */
  .split-top {
    grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
  }

  .split-top > section {
    display: flex;
    flex-direction: column;
  }

  .split-top #upcoming-container {
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  .split-top .upcoming-card,
  .split-top .announcement-card {
    flex: 1;
  }

  /* row 3: past lectures | schedule */
  .split-lectures {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    align-items: start;
  }

  /* The schedule column is pinned while the (longer) timeline scrolls.
     Title and filters never move; if the table is expanded past the screen
     height, only the rows area scrolls, under a pinned header row. */
  .split-lectures > #schedule {
    position: sticky;
    top: 5rem;
    display: flex;
    flex-direction: column;
    max-height: calc(100vh - 6.5rem);
  }

  .split-lectures > #schedule > h2,
  .split-lectures > #schedule > .filter-bar {
    flex: none;
  }

  .schedule-scroll {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    /* room for focus outlines, without shifting alignment */
    margin: 0 -0.25rem;
    padding: 0.25rem;
  }

  .schedule-table thead th {
    position: sticky;
    top: 0;
    z-index: 1;
    background: var(--paper);
  }

  /* narrower column -> narrower date column on the timeline */
  .split .timeline {
    --tl-date-col: 6.5rem;
  }
}

section h2 {
  font-family: var(--serif);
  font-size: 1.75rem;
  font-weight: 500;
  line-height: 1.25;
  color: var(--ink);
  margin-bottom: 1.75rem;
  padding-bottom: 0.6rem;
  border-bottom: 1px solid var(--rule);
}

/* ── Announcements ── */
.announcement-card {
  border: 1px solid var(--rule);
  border-left: 4px solid var(--ink-muted);
  padding: 1.75rem 2rem;
  background: var(--paper-warm);
}

.announcement-header {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.35rem 1rem;
  margin-bottom: 0.65rem;
}

.announcement-type {
  font-family: var(--mono);
  font-size: 12px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--ink-muted);
  background: var(--paper);
  border: 1px solid var(--rule);
  padding: 2px 8px;
}

.announcement-date {
  font-family: var(--mono);
  font-size: 12px;
  color: var(--ink-faint);
}

.announcement-card h3 {
  font-size: 1.3rem;
  font-weight: 500;
  line-height: 1.3;
  margin-bottom: 0.25rem;
}

.announcement-body {
  max-width: 62ch;
  font-size: 0.97rem;
  color: var(--ink);
  margin-bottom: 1rem;
  line-height: 1.7;
}

.announcement-body a {
  color: var(--accent);
  text-decoration: underline;
}

.announcement-card + .announcement-card {
  margin-top: 1rem;
}

/* ── Upcoming ── */
.upcoming-card {
  border: 1px solid var(--rule);
  border-left: 4px solid var(--accent);
  padding: 1.75rem 2rem;
  background: var(--accent-light);
}

.upcoming-card .tag {
  font-family: var(--mono);
  font-size: 12px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--accent);
  margin-bottom: 0.5rem;
}

.upcoming-card h3 {
  font-size: 1.45rem;
  font-weight: 500;
  margin-bottom: 0.4rem;
  line-height: 1.3;
}

.upcoming-card .speaker {
  color: var(--ink-muted);
  font-style: italic;
  margin-bottom: 0.25rem;
}

.upcoming-card .date-line {
  font-family: var(--mono);
  font-size: 13px;
  color: var(--ink-faint);
  margin-bottom: 1.2rem;
}

.abstract-box {
  width: 100%;              /* fills the upcoming card; was fit-content */
  background: var(--paper);
  border: 1px solid var(--rule);
  padding: 1.25rem 1.5rem;
  margin-top: 1rem;
  font-size: 0.95rem;
}

.abstract-box h4 {
  font-family: var(--mono);
  font-size: 12px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--ink-faint);
  margin-bottom: 0.75rem;
}

.abstract-text {
  max-width: 70ch;          /* keeps lines readable on very wide cards */
  white-space: pre-line;
}

/* ── Gallery ── */
.gallery-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

/* #gallery-grid: the fixed-width clipping viewport */
.gallery-track {
  flex: 1 1 0%;
  min-width: 0;
  overflow: hidden;
}

/* .gallery-track-inner: the wide strip that actually moves (JS sets transform) */
.gallery-track-inner {
  display: flex;
  gap: 1rem;
  width: max-content;
  will-change: transform;
}

.gallery-item {
  flex: 0 0 auto;
}

.gallery-item img {
  width: 320px;
  height: 220px;
  object-fit: cover;
  border-radius: 10px;
  cursor: pointer;
  display: block;
  transition: transform 0.25s ease,
              box-shadow 0.25s ease;
}

.gallery-item img:hover {
  transform: scale(1.03);
  box-shadow: 0 6px 20px rgba(0,0,0,0.15);
}

.gallery-nav {
  background: transparent;
  border: none;

  color: #8b7f72;

  font-family: "EB Garamond", serif;
  font-size: 2.5rem;
  line-height: 1;

  cursor: pointer;

  transition: color 0.2s ease,
              transform 0.2s ease;

  padding: 0 0.5rem;
}

.gallery-nav:hover {
  color: #5f5347;
  transform: scale(1.08);
}

/* ── Lightbox ── */
.lightbox {
  display: none;
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.85);
  z-index: 1000;
  justify-content: center;
  align-items: center;
}

.lightbox.active {
  display: flex;
}

.lightbox img {
  max-width: 90vw;
  max-height: 90vh;
  object-fit: contain;
  border-radius: 4px;
}

.lightbox-close {
  position: fixed;
  top: 1.5rem;
  right: 2rem;
  font-size: 2rem;
  color: white;
  cursor: pointer;
  line-height: 1;
  font-family: Georgia, serif;
}

/* ── Past Lectures ── */
.empty-note {
  color: var(--ink-faint);
  font-style: italic;
  padding: 2rem 0;
}

/* Past lectures as a timeline: dates | rail | talk.
   The rail is one continuous line made of per-row segments. The most
   recent talk gets a filled node; each academic year gets a marker. */
.timeline {
  --tl-date-col: 7.5rem;
}

.timeline-year,
.seminar-entry {
  display: grid;
  grid-template-columns: var(--tl-date-col) 2rem 1fr;
}

.timeline-rail {
  position: relative;
}

.timeline-rail::before {
  content: "";
  position: absolute;
  left: 50%;
  top: 0;
  bottom: 0;
  width: 1px;
  background: var(--line);
  transform: translateX(-0.5px);
}

/* the line starts at the first marker, not above it */
.timeline > :first-child .timeline-rail::before {
  top: calc(1.5rem + 0.875rem);
}

.timeline-node {
  position: absolute;
  left: 50%;
  top: calc(1.25rem + 0.875rem - 5.5px);
  width: 11px;
  height: 11px;
  transform: translateX(-50%);
  border: 2px solid var(--ink-muted);
  border-radius: 50%;
  background: var(--paper);
}

.seminar-entry.is-latest .timeline-node {
  background: var(--accent);
  border-color: var(--accent);
}

/* academic-year marker */
.timeline-year .timeline-rail {
  grid-column: 2;
}

.timeline-year .timeline-node {
  top: calc(1.5rem + 0.875rem - 1px);
  width: 11px;
  height: 2px;
  border: none;
  border-radius: 0;
  background: var(--ink-muted);
}

.timeline-year-label {
  grid-column: 3;
  padding: 1.5rem 0 0.25rem;
  font-style: italic;
  font-size: 1rem;
  line-height: 1.75rem;
  color: var(--ink-muted);
}

.seminar-date {
  grid-column: 1;
  padding: 1.25rem 0.5rem 0 0;
  font-family: var(--mono);
  font-size: 13px;
  line-height: 1.75rem;
  text-align: right;
  color: var(--ink-faint);
}

.seminar-info {
  grid-column: 3;
  padding: 1.25rem 0 1.5rem;
}

.seminar-info h3 {
  font-size: 1.1rem;
  line-height: 1.75rem;
  margin-bottom: 0.2rem;
}

.seminar-info .speaker {
  font-style: italic;
  color: var(--ink-muted);
  font-size: 0.95rem;
  margin-bottom: 0.4rem;
}

.topic-tag {
  font-family: var(--mono);
  font-size: 12px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  background: var(--paper-warm);
  border: 1px solid var(--rule);
  color: var(--ink-muted);
  padding: 2px 8px;
  display: inline-block;
  margin-bottom: 0.6rem;
}

.seminar-info .links a {
  font-family: var(--mono);
  font-size: 12px;
  color: var(--accent);
  text-decoration: none;
  margin-right: 12px;
  border-bottom: 1px solid transparent;
}

.seminar-info .links a:hover {
  border-bottom-color: var(--accent);
}

.abstract-toggle {
  font-family: var(--mono);
  font-size: 12px;
  color: var(--accent);
  background: none;
  border: none;
  padding: 0;
  margin-right: 12px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border-bottom: 1px solid transparent;
}

.abstract-toggle:hover {
  border-bottom-color: var(--accent);
}

.abstract-arrow {
  display: inline-block;
  font-size: 11px;
  line-height: 1;
  color: currentColor; /* stays the same color as "Abstract" */
  transition: transform 0.2s ease;
}

.abstract-toggle.open .abstract-arrow {
  transform: rotate(180deg);
}

.abstract-dropdown {
  width: fit-content;
  max-width: 100%;
  max-height: 0;
  overflow: hidden;
  opacity: 0;
  margin-top: 0;
  background: #ffffff;
  border: 1px solid var(--rule);
  transition: max-height 0.35s ease, opacity 0.25s ease, margin-top 0.35s ease;
}

.abstract-dropdown.open {
  max-height: 1200px;
  opacity: 1;
  margin-top: 0.85rem;
}

.abstract-dropdown-text {
  max-width: 62ch;
  padding: 1rem 1.25rem;
  font-size: 0.92rem;
  line-height: 1.7;
  color: var(--ink);
  white-space: pre-line;
}

/* ── Show More Button ── */
.show-more-btn {
  display: block;
  margin: 1.5rem auto 0;
  font-family: var(--mono);
  font-size: 12px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--accent);
  background: none;
  border: 1px solid var(--rule);
  padding: 0.5rem 1.25rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.timeline .show-more-btn {
  margin: 1.25rem 0 0 calc(var(--tl-date-col) + 2rem);
}

.show-more-btn:hover {
  border-color: var(--accent);
  background: var(--accent-light);
}

/* ── Schedule ── */
.schedule-table {
  width: 100%;
  border-collapse: separate;   /* keeps cell borders when the header row is sticky */
  border-spacing: 0;
  font-size: 0.92rem;
}

.schedule-table th {
  text-align: left;
  padding: 0.6rem 0.75rem 0.6rem 0;
  font-family: var(--mono);
  font-size: 12px;
  text-transform: uppercase;
  color: var(--ink-faint);
  border-bottom: 1px solid var(--rule);
}

.schedule-table td {
  padding: 0.75rem 0.75rem 0.75rem 0;
  border-bottom: 1px solid var(--rule);
}

.schedule-table th:last-child,
.schedule-table td:last-child {
  padding-right: 0;
  white-space: nowrap;
}

.schedule-table .date-cell {
  white-space: nowrap;
}

/* "Show N earlier" row at the top of the current-year table */
.schedule-load-row td {
  padding: 0.6rem 0;
  white-space: normal;
}

.schedule-load-btn {
  margin: 0;
}

.filter-bar {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-bottom: 1.25rem;
}

.filter-btn {
  font-family: var(--mono);
  font-size: 12px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  background: none;
  border: 1px solid var(--rule);
  color: var(--ink-muted);
  padding: 4px 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.filter-btn:hover,
.filter-btn.active {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-light);
}

/* ── Status Badges ── */
.status-badge {
  font-family: var(--mono);
  font-size: 12px;
  padding: 3px 8px;
  border: 1px solid;
  border-radius: 3px;
}

.badge-upcoming {
  color: var(--accent);
  border-color: #d4a0a0;
  background: var(--accent-light);
}

.badge-done {
  color: #2d5a27;
  border-color: #a8c8a0;
  background: #f0f7ee;
}

/* ── Archive Dropdowns ── */
.archive-schedule {
  margin-top: 2rem;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
}

.archive-schedule summary {
  padding: 1rem;
  background-color: #fafafa;
  font-weight: 500;
  cursor: pointer;
  list-style: none; /* Hides default arrow in some browsers */
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* Custom arrow for the dropdown */
.archive-schedule summary::after {
  content: "▼";
  font-size: 0.8rem;
  color: #666;
  transition: transform 0.2s ease;
}

.archive-schedule[open] summary::after {
  transform: rotate(180deg);
}

.archive-schedule[open] summary {
  border-bottom: 1px solid #e0e0e0;
}

/* ── Organizers ── */
.organizer-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
}

.organizer-card {
  border: 1px solid var(--rule);
  padding: 1.4rem;
  background: var(--paper);
  transition: all 0.25s ease;
}

.organizer-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 6px 16px rgba(0,0,0,0.06);
}

.organizer-card .initials {
  width: 42px;
  height: 42px;
  background: var(--paper-warm);
  border: 1px solid var(--rule);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--mono);
  font-size: 13px;
  color: var(--accent);
  margin-bottom: 0.9rem;
}

.organizer-card h3 {
  font-size: 1rem;
  margin-bottom: 0.2rem;
}

.organizer-card p {
  font-size: 0.875rem;
  color: var(--ink-muted);
  font-style: italic;
  margin-bottom: 0.3rem;
}

.organizer-card a {
  font-family: var(--mono);
  font-size: 12px;
  color: var(--accent);
  text-decoration: none;
}

.organizer-card a:hover {
  text-decoration: underline;
}

/* ── Advisor Card ── */
.advisor-card {
  border: 1px solid var(--rule);
  border-left: 4px solid var(--accent);
  padding: 1.5rem;
  background: var(--paper-warm);
}

.advisor-card h3 {
  font-size: 1rem;
  font-weight: 500;
  margin-bottom: 0.2rem;
}

.advisor-card p {
  font-size: 0.875rem;
  color: var(--ink-muted);
  font-style: italic;
}

.advisor-sub {
  font-size: 0.8rem;
  color: var(--ink-faint);
  margin-top: 0.2rem;
}

.advisor-label {
  font-family: var(--mono);
  font-size: 12px;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--accent);
  margin-bottom: 0.6rem;
  font-style: normal;
}

/* ── Footer ── */
footer {
  border-top: 1px solid var(--rule);
  padding: 2rem;
  text-align: center;
  font-family: var(--mono);
  font-size: 12px;
  color: var(--ink-faint);
}

/* ── Responsive ── */
@media (max-width: 700px) {
  .organizer-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .timeline-year,
  .seminar-entry {
    grid-template-columns: 1.5rem 1fr;
  }

  .seminar-entry .timeline-rail,
  .timeline-year .timeline-rail {
    grid-column: 1;
  }

  .seminar-entry .timeline-rail {
    grid-row: 1 / span 2;
  }

  .seminar-date {
    grid-column: 2;
    grid-row: 1;
    padding-right: 0;
    text-align: left;
  }

  .seminar-info {
    grid-column: 2;
    grid-row: 2;
    padding-top: 0.15rem;
  }

  .timeline-year-label {
    grid-column: 2;
  }

  .timeline .show-more-btn {
    margin-left: 1.5rem;
  }

  nav ul {
    overflow-x: auto;
  }

  nav li {
    flex: 1 0 auto;
  }

  nav a {
    padding-left: 1rem;
    padding-right: 1rem;
  }

  /* header, nav and content share one side margin on phones */
  .header-inner,
  nav ul {
    padding-left: 1.2rem;
    padding-right: 1.2rem;
  }

  main {
    padding: 2rem 1.2rem;
  }
}

@media (max-width: 400px) {
  .organizer-grid {
    grid-template-columns: 1fr;
  }
}
