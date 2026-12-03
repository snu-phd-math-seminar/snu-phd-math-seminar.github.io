import { SEMINAR_CONFIG } from "./config.js";
import { escapeAttr } from "./utils.js";

export function createUpcomingHTML(lec, formattedDate) {
  const location = lec.location && lec.location.trim() !== ""
    ? lec.location
    : `Hall ${SEMINAR_CONFIG.hall}`;

  return `
    <div class="upcoming-card">
      <p class="tag">Next · ${formattedDate}</p>
      <h3>${lec.title || ""}</h3>
      <p class="speaker">Presented by ${lec.speaker || ""}</p>
      <p class="date-line">${formattedDate} · ${SEMINAR_CONFIG.startTime} · ${location}</p>
      ${lec.abstract_text ? `
        <div class="abstract-box">
          <h4>Abstract</h4>
          <p class="abstract-text">${lec.abstract_text}</p>
        </div>
      ` : ''}
    </div>
  `;
}

// Academic-year marker on the timeline (shown before the first talk of each year)
function createTimelineYearHTML(label) {
  return `
    <div class="timeline-year">
      <div class="timeline-rail" aria-hidden="true"><span class="timeline-node"></span></div>
      <p class="timeline-year-label">${label}</p>
    </div>
  `;
}

export function createPastEntryHTML(entry) {
  const { lec, formattedDate } = entry;

  const hasAbstractText = lec.abstract_text && lec.abstract_text.trim() !== "";
  const hasAbstractFile = lec.abstract && lec.abstract.trim() !== "" && lec.abstract.trim().toUpperCase() !== "N/A" && lec.abstract.trim() !== "#";
  const hasNotes = lec.notes && lec.notes.trim() !== "" && lec.notes.trim().toUpperCase() !== "N/A" && lec.notes.trim() !== "#";

  const showSpeaker = lec.speaker && lec.speaker.trim() !== "" && lec.speaker.trim().toUpperCase() !== "N/A";
  const showTopic = lec.topic && lec.topic.trim() !== "" && lec.topic.trim().toUpperCase() !== "N/A";
  const showLocation = lec.location && lec.location.trim() !== "" && lec.location.trim().toUpperCase() !== "N/A";

  // Prefer the inline text dropdown; fall back to a plain PDF link when
  // an entry has a file but no abstract_text populated yet.
  const abstractLinkHTML = hasAbstractText
    ? `<button class="abstract-toggle" type="button" aria-expanded="false">Abstract <span class="abstract-arrow">▾</span></button>`
    : (hasAbstractFile ? `<a href="${lec.abstract}" target="_blank" rel="noopener noreferrer">Abstract</a>` : '');

  return `
    ${entry.yearLabel ? createTimelineYearHTML(entry.yearLabel) : ""}
    <div class="seminar-entry${entry.isLatest ? " is-latest" : ""}">
      <div class="seminar-date">${formattedDate}</div>
      <div class="timeline-rail" aria-hidden="true"><span class="timeline-node"></span></div>
      <div class="seminar-info">
        <h3>${lec.title || ""}</h3>

        ${showSpeaker ? `<p class="speaker">${lec.speaker}</p>` : ""}
        ${showTopic ? `<span class="topic-tag">${lec.topic}</span>` : ""}
        ${showLocation ? `<p class="location-line">${lec.location}</p>` : ""}

        <div class="links">
          ${abstractLinkHTML}
          ${hasNotes ? `<a href="${lec.notes}" target="_blank" rel="noopener noreferrer">Notes</a>` : ''}
        </div>

        ${hasAbstractText ? `
          <div class="abstract-dropdown">
            <p class="abstract-dropdown-text">${lec.abstract_text}</p>
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

export function createScheduleRowHTML(lec, formattedDate, isPast, isOlder = false) {
  return `
    <tr data-topic="${(lec.topic || '').toLowerCase()}"${isOlder ? ' data-older="true"' : ''}>
      <td class="date-cell">${formattedDate}</td>
      <td>${lec.speaker || ""}</td>
      <td>${lec.topic || ""}</td>
      <td>
        <span class="status-badge ${isPast ? 'badge-done' : 'badge-upcoming'}">
          ${isPast ? 'Completed' : 'Upcoming'}
        </span>
      </td>
    </tr>
  `;
}

// #8: alt text names the speaker (also shown if the image fails to load,
// and read out by the lightbox)
export function createGalleryHTML(lec) {
  const alt = lec.speaker ? `Photo of ${lec.speaker}` : "Seminar speaker";
  return `
    <div class="gallery-item">
      <img src="${lec.image}" alt="${escapeAttr(alt)}" loading="lazy">
    </div>
  `;
}
