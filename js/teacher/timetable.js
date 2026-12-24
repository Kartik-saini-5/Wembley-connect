(function (global) {
  var ROOT = '../../';
  var icon = function (n) { return ROOT + 'assets/icons/icon-placeholder.svg#' + n; };
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  var DEFAULT_TIMETABLE = {
    Mon: [
      { period: 1, time: '8:00–8:45', cls: 'Class 10-A', subject: 'Mathematics', room: 'Room 204' },
      { period: 2, time: '8:45–9:30', cls: 'Class 12-A Science', subject: 'Mathematics', room: 'Room 301' },
      { period: 3, time: '9:45–10:30', cls: 'Class 9-B', subject: 'Mathematics', room: 'Room 108' },
      { period: 4, time: '10:30–11:15', cls: 'Free Period / Prep', subject: '—', room: 'Staff Room' },
      { period: 5, time: '11:30–12:15', cls: 'Class 8-A', subject: 'Mathematics', room: 'Room 102' },
      { period: 6, time: '12:15–1:00', cls: 'Class 10-B', subject: 'Mathematics', room: 'Room 205' }
    ],
    Tue: [
      { period: 1, time: '8:00–8:45', cls: 'Class 10-A', subject: 'Mathematics', room: 'Room 204' },
      { period: 2, time: '8:45–9:30', cls: 'Class 9-B', subject: 'Mathematics', room: 'Room 108' },
      { period: 3, time: '9:45–10:30', cls: 'Class 8-A', subject: 'Mathematics', room: 'Room 102' },
      { period: 4, time: '10:30–11:15', cls: 'Class 12-A Science', subject: 'Mathematics', room: 'Room 301' }
    ],
    Wed: [
      { period: 1, time: '8:00–8:45', cls: 'Class 9-B', subject: 'Mathematics', room: 'Room 108' },
      { period: 2, time: '8:45–9:30', cls: 'Class 10-A', subject: 'Mathematics', room: 'Room 204' },
      { period: 3, time: '9:45–10:30', cls: 'Class 8-A', subject: 'Mathematics', room: 'Room 102' }
    ],
    Thu: [
      { period: 1, time: '8:00–8:45', cls: 'Class 12-A Science', subject: 'Mathematics', room: 'Room 301' },
      { period: 2, time: '8:45–9:30', cls: 'Class 10-A', subject: 'Mathematics', room: 'Room 204' },
      { period: 3, time: '9:45–10:30', cls: 'Class 9-B', subject: 'Mathematics', room: 'Room 108' }
    ],
    Fri: [
      { period: 1, time: '8:00–8:45', cls: 'Class 8-A', subject: 'Mathematics', room: 'Room 102' },
      { period: 2, time: '8:45–9:30', cls: 'Class 10-A', subject: 'Mathematics', room: 'Room 204' },
      { period: 3, time: '9:45–10:30', cls: 'Class 12-A Science', subject: 'Mathematics', room: 'Room 301' }
    ],
    Sat: [
      { period: 1, time: '8:00–8:45', cls: 'Class 10-A', subject: 'Mathematics', room: 'Room 204' },
      { period: 2, time: '8:45–9:30', cls: 'Class 9-B', subject: 'Mathematics', room: 'Room 108' }
    ]
  };

  function mount(root) {
    if (!root) return;
    var days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    var activeDay = days[new Date().getDay() === 0 ? 1 : Math.min(5, Math.max(0, new Date().getDay() - 1))];

    function render() {
      var slots = DEFAULT_TIMETABLE[activeDay] || [];
      root.innerHTML =
        '<div class="page-header">' +
          '<div><h1 class="page-title">My Timetable</h1><p class="page-subtitle">Mr. Verma · Mathematics</p></div>' +
        '</div>' +
        '<div class="pill-row">' +
          days.map(function (d) {
            return '<button type="button" class="pill ' + (activeDay === d ? 'active' : '') + '" data-day="' + d + '">' + d + '</button>';
          }).join('') +
        '</div>' +
        '<div class="card">' +
          (slots.length ? slots.map(function (s) {
            return '<div class="period-card">' +
              '<div class="period-time">' + esc(s.time) + '<br>Period ' + s.period + '</div>' +
              '<div><div class="period-subject">' + esc(s.cls) + ' · ' + esc(s.subject) + '</div>' +
              '<div class="period-meta">' + esc(s.room) + '</div></div>' +
            '</div>';
          }).join('') : '<div class="empty-state"><div class="empty-state-text">No periods scheduled.</div></div>') +
        '</div>';

      var pills = root.querySelectorAll('[data-day]');
      for (var i = 0; i < pills.length; i++) {
        (function (btn) {
          btn.addEventListener('click', function () {
            activeDay = btn.getAttribute('data-day');
            render();
          });
        })(pills[i]);
      }
    }

    render();
  }

  global.TeacherTimetable = { mount: mount };
})(window);