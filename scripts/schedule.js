// The current-year table starts collapsed: upcoming talks plus the last few
// completed ones. Rows before that carry data-older="true" and are revealed
// by the "Show N earlier" row. Picking a topic filter always searches ALL
// rows, so a match is never hidden by the collapse.
export function initSchedule(olderCount) {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const scheduleRows = document.querySelectorAll('.schedule-table tbody tr[data-topic]');
  const loadRow = document.querySelector('.schedule-load-row');
  const loadBtn = loadRow ? loadRow.querySelector('button') : null;

  let activeFilter = 'all';
  let expanded = false;

  function applyScheduleView() {
    const filterTerms = activeFilter.split(',').map(t => t.trim());

    scheduleRows.forEach(row => {
      const topicMatch = filterTerms.some(term => row.dataset.topic.includes(term));
      const matches = activeFilter === 'all' || topicMatch;
      const hiddenByCollapse =
        activeFilter === 'all' && !expanded && row.dataset.older === 'true';

      row.style.display = (matches && !hiddenByCollapse) ? '' : 'none';
    });

    if (loadRow && loadBtn) {
      loadRow.style.display = activeFilter === 'all' ? '' : 'none';
      loadBtn.textContent = expanded ? 'Show fewer' : `Show ${olderCount} earlier`;
      loadBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    }
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.filter;
      applyScheduleView();
    });
  });

  if (loadBtn) {
    loadBtn.addEventListener('click', () => {
      expanded = !expanded;
      applyScheduleView();
    });
  }

  applyScheduleView();
}
