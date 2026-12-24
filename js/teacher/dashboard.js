(function(global) {
  var ROOT = '../../';
  var icon = function(n) { return ROOT + 'assets/icons/icon-placeholder.svg#' + n; };
  
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  
  function getPublished() {
    try {
      var raw = localStorage.getItem('wc_teacher_publishing_v1');
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return [
      { id: 1, cls: 'Class 10', section: 'A', subject: 'Mathematics', type: 'Homework', title: 'Exercise 5.2 Q9–Q15', dueDate: '17 Dec 2025', date: '16 Dec 2025' },
      { id: 2, cls: 'Class 9', section: 'B', subject: 'Mathematics', type: 'Classwork', title: 'Linear Equations examples', dueDate: '', date: '15 Dec 2025' }
    ];
  }
  
  function getAttendanceAvg() {
    try {
      var raw = localStorage.getItem('wc_teacher_attendance_v1');
      if (raw) {
        var list = JSON.parse(raw);
        if (list && list.length) {
          var totalPct = 0;
          for (var i = 0; i < list.length; i++) {
            var sum = list[i].summary || {};
            var total = (sum.present || 0) + (sum.absent || 0) + (sum.late || 0) + (sum.half_day || 0);
            var presentEq = (sum.present || 0) + (sum.late || 0) * 0.5 + (sum.half_day || 0) * 0.5;
            if (total > 0) totalPct += (presentEq / total) * 100;
          }
          return Math.round(totalPct / list.length);
        }
      }
    } catch (e) {}
    return 94;
  }
  
  function mount(root) {
    if (!root) return;
    var teacher = global.TeacherStore ? TeacherStore.getTeacher() : { name: 'Mr. Verma', employeeId: 'TCH-0012', subject: 'Mathematics', classes: [] };
    var published = getPublished().slice(0, 4);
    var avgAtt = getAttendanceAvg();
    
    root.innerHTML =
      '<section class="teacher-hero">' +
      '<div class="avatar">MV</div>' +
      '<div>' +
      '<div class="teacher-hero-name">' + esc(teacher.name) + '</div>' +
      '<div class="teacher-hero-meta">' + esc(teacher.subject) + ' · Employee ID ' + esc(teacher.employeeId) + '</div>' +
      '<div class="teacher-hero-meta">Wembley Academy, Khatauli · Nursery to Class 12</div>' +
      '</div>' +
      '</section>' +
      
      '<div class="teacher-stats">' +
      '<div class="teacher-stat"><div class="teacher-stat-val">' + teacher.classes.length + '</div><div class="teacher-stat-label">Assigned Classes</div></div>' +
      '<div class="teacher-stat"><div class="teacher-stat-val">' + teacher.classes.length + '</div><div class="teacher-stat-label">Subjects</div></div>' +
      '<div class="teacher-stat"><div class="teacher-stat-val">' + avgAtt + '%</div><div class="teacher-stat-label">Avg Attendance</div></div>' +
      '</div>' +
      
      '<div class="section-title">Quick Actions</div>' +
      '<div class="teacher-actions-grid">' +
      '<a class="teacher-action-card" href="attendance.html">' +
      '<div class="teacher-action-icon"><svg class="icon"><use href="' + icon('icon-attendance') + '"></use></svg></div>' +
      '<div class="teacher-action-title">Mark Attendance</div>' +
      '<div class="teacher-action-sub">Select class, section, date & submit</div>' +
      '</a>' +
      '<a class="teacher-action-card" href="academic-publishing.html">' +
      '<div class="teacher-action-icon"><svg class="icon"><use href="' + icon('icon-homework') + '"></use></svg></div>' +
      '<div class="teacher-action-title">Publish Homework / Diary</div>' +
      '<div class="teacher-action-sub">Classwork, homework & study material</div>' +
      '</a>' +
      '<a class="teacher-action-card" href="class-management.html">' +
      '<div class="teacher-action-icon"><svg class="icon"><use href="' + icon('icon-users') + '"></use></svg></div>' +
      '<div class="teacher-action-title">Class Management</div>' +
      '<div class="teacher-action-sub">Students list & Class Notice Board 1</div>' +
      '</a>' +
      '<a class="teacher-action-card" href="../staff/staff-connect.html">' +
      '<div class="teacher-action-icon"><svg class="icon"><use href="' + icon('icon-chat') + '"></use></svg></div>' +
      '<div class="teacher-action-title">Staff Connect</div>' +
      '<div class="teacher-action-sub">Private staff chat & substitutions</div>' +
      '</a>' +
      '</div>' +
      
      '<div class="card mb-4">' +
      '<div class="card-header"><div class="card-title">My Assigned Classes</div><a class="link text-xs" href="class-management.html">Manage</a></div>' +
      (teacher.classes.length ? teacher.classes.map(function(c) {
        return '<div class="list-item">' +
          '<div class="list-item-icon"><svg class="icon"><use href="' + icon('icon-users') + '"></use></svg></div>' +
          '<div class="list-item-content">' +
          '<div class="list-item-title">' + esc(c.cls) + '-' + esc(c.section) + ' · ' + esc(c.subject) + '</div>' +
          '<div class="list-item-subtitle">' + c.students.length + ' students · ' + esc(c.room) + '</div>' +
          '</div>' +
          '<a class="btn btn-outline btn-sm" href="attendance.html?class=' + encodeURIComponent(c.id) + '">Attend</a>' +
          '</div>';
      }).join('') : '<div class="empty-state"><div class="empty-state-text">No classes assigned.</div></div>') +
      '</div>' +
      
      '<div class="card mb-4">' +
      '<div class="card-header"><div class="card-title">Today\'s Schedule</div><span class="badge badge-primary">Tue</span></div>' +
      '<div class="schedule-item"><div class="schedule-time">8:00 – 8:45</div><div><div class="schedule-title">Class 10-A · Mathematics</div><div class="schedule-sub">Room 204 · Period 1</div></div></div>' +
      '<div class="schedule-item"><div class="schedule-time">9:45 – 10:30</div><div><div class="schedule-title">Class 9-B · Mathematics</div><div class="schedule-sub">Room 108 · Period 3</div></div></div>' +
      '<div class="schedule-item"><div class="schedule-time">11:30 – 12:15</div><div><div class="schedule-title">Class 8-A · Mathematics</div><div class="schedule-sub">Room 102 · Period 5</div></div></div>' +
      '</div>' +
      
      '<div class="card">' +
      '<div class="card-header"><div class="card-title">Recently Published</div><a class="link text-xs" href="academic-publishing.html">Open</a></div>' +
      (published.length ? published.map(function(p) {
        return '<div class="schedule-item">' +
          '<div class="schedule-time">' + esc(p.date) + '</div>' +
          '<div><div class="schedule-title">' + esc(p.cls) + '-' + esc(p.section) + ' · ' + esc(p.type) + '</div>' +
          '<div class="schedule-sub">' + esc(p.title) + '</div></div>' +
          '</div>';
      }).join('') : '<div class="empty-state"><div class="empty-state-text">Nothing published yet.</div></div>') +
      '</div>';
  }
  
  global.TeacherDashboard = { mount: mount };
})(window);