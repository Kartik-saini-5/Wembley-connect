import Toast from '/js/components/toast.js';

const MONTHS = [
  { m: 'Jul', pct: 92 }, { m: 'Aug', pct: 88 }, { m: 'Sep', pct: 95 },
  { m: 'Oct', pct: 90 }, { m: 'Nov', pct: 86 }, { m: 'Dec', pct: 94, active: true }
];

export function mount(root) {
  if (!root) return;
  let status = 'present';
  
  function render() {
    root.innerHTML = `
      <section class="sd-profile-card">
        <div class="sd-avatar" aria-hidden="true">SN</div>
        <div>
          <div class="sd-profile-name">Student Name</div>
          <div class="sd-profile-meta">Class 10-A &nbsp;|&nbsp; Roll No. 24</div>
          <div class="sd-school-label">[SCHOOL NAME]</div>
        </div>
      </section>

      <div class="sd-mid-grid">
        <section class="sd-attendance-card">
          <div class="sd-card-head">
            <h2 class="sd-card-title">Monthly Attendance</h2>
            <span class="sd-card-note">Sample data</span>
          </div>
          <div class="sd-bars" role="img" aria-label="Monthly attendance bar chart">
            ${MONTHS.map(x => `
              <div class="sd-bar-col ${x.active ? 'active' : ''}">
                <span class="sd-bar-pct">${x.pct}%</span>
                <div class="sd-bar-track"><div class="sd-bar-fill" style="height:${x.pct}%"></div></div>
                <span class="sd-bar-month">${x.m}</span>
              </div>`).join('')}
          </div>
        </section>

        <section class="sd-status-card">
          <div class="sd-status-row">
            <span class="sd-status-label">Aaj ka status</span>
            <div class="sd-status-btns">
              <button type="button" class="sd-status-btn present ${status === 'present' ? 'active' : ''}" data-status="present">
                ${status === 'present' ? '✓ ' : ''}Present
              </button>
              <button type="button" class="sd-status-btn absent ${status === 'absent' ? 'active' : ''}" data-status="absent">
                ${status === 'absent' ? '✕ ' : ''}Absent
              </button>
            </div>
          </div>
        </section>
      </div>

      <section class="sd-actions-grid">
        <a class="sd-action-card" href="/pages/student/notices.html">
          <svg class="icon sd-icon-red"><use href="/assets/icons/icon-placeholder.svg#icon-notice"></use></svg>
          <span>Important Notice</span>
        </a>
        <a class="sd-action-card" href="/pages/student/communication.html">
          <svg class="icon sd-icon-blue"><use href="/assets/icons/icon-placeholder.svg#icon-chat"></use></svg>
          <span>Message / Query Box</span>
        </a>
        <a class="sd-action-card" href="/pages/student/academic-records.html">
          <svg class="icon sd-icon-purple"><use href="/assets/icons/icon-placeholder.svg#icon-records"></use></svg>
          <span>Exam Report</span>
        </a>
        <a class="sd-action-card" href="/pages/student/academic-records.html#fees">
          <svg class="icon sd-icon-green"><use href="/assets/icons/icon-placeholder.svg#icon-finance"></use></svg>
          <span>Fees Details</span>
        </a>
        <a class="sd-action-card" href="/pages/student/homework.html">
          <svg class="icon sd-icon-amber"><use href="/assets/icons/icon-placeholder.svg#icon-homework"></use></svg>
          <span>Homework</span>
        </a>
        <a class="sd-action-card" href="/pages/student/timetable.html">
          <svg class="icon sd-icon-teal"><use href="/assets/icons/icon-placeholder.svg#icon-timetable"></use></svg>
          <span>Time Table</span>
        </a>
      </section>
    `;
    
    root.querySelectorAll('.sd-status-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        status = btn.dataset.status;
        render();
        Toast.info(status === 'present' ? 'Marked Present for today' : 'Marked Absent for today');
      });
    });
  }
  
  render();
}
export default { mount };