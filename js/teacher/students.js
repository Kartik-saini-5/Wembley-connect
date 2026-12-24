(function (global) {
  var ROOT = '../../';

  var DEFAULT_TEACHER = {
    name: 'Mr. Verma',
    employeeId: 'TCH-0012',
    subject: 'Mathematics',
    classes: [
      { id: '10-A', cls: 'Class 10', section: 'A', subject: 'Mathematics', room: 'Room 204', students: [
        { roll: '01', name: 'Aarav Sharma' },
        { roll: '02', name: 'Ananya Verma' },
        { roll: '03', name: 'Kabir Singh' },
        { roll: '04', name: 'Diya Gupta' },
        { roll: '05', name: 'Ishan Yadav' },
        { roll: '06', name: 'Meera Khan' },
        { roll: '07', name: 'Rohan Patel' },
        { roll: '08', name: 'Sara Ali' }
      ]},
      { id: '9-B', cls: 'Class 9', section: 'B', subject: 'Mathematics', room: 'Room 108', students: [
        { roll: '01', name: 'Dev Malhotra' },
        { roll: '02', name: 'Isha Singh' },
        { roll: '03', name: 'Karan Chaudhary' },
        { roll: '04', name: 'Neha Tyagi' },
        { roll: '05', name: 'Pranav Jain' },
        { roll: '06', name: 'Riya Saini' }
      ]},
      { id: '8-A', cls: 'Class 8', section: 'A', subject: 'Mathematics', room: 'Room 102', students: [
        { roll: '01', name: 'Aditi Rao' },
        { roll: '02', name: 'Harsh Vardhan' },
        { roll: '03', name: 'Kritika Sharma' },
        { roll: '04', name: 'Manav Gupta' },
        { roll: '05', name: 'Simran Kaur' }
      ]},
      { id: '12-A', cls: 'Class 12 (Science)', section: 'A', subject: 'Mathematics', room: 'Room 301', students: [
        { roll: '01', name: 'Aman Verma' },
        { roll: '02', name: 'Bhavya Kapoor' },
        { roll: '03', name: 'Chirag Mittal' },
        { roll: '04', name: 'Dhruv Sethi' },
        { roll: '05', name: 'Esha Goel' }
      ]}
    ]
  };

  var NOTICES_KEY = 'wc_teacher_class_notices_v1';
  var DEFAULT_NOTICES = [
    { id: 1, classId: '10-A', title: 'Mathematics Test on Friday', body: 'Chapter 5 Algebra test will be held on Friday, 19 Dec 2025.', date: '16 Dec 2025', teacher: 'Mr. Verma' },
    { id: 2, classId: '10-A', title: 'Bring Geometry Box', body: 'Bring your geometry instruments for practical work tomorrow.', date: '14 Dec 2025', teacher: 'Mr. Verma' }
  ];

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getTeacher() {
    return JSON.parse(JSON.stringify(DEFAULT_TEACHER));
  }

  function loadNotices() {
    try {
      var raw = localStorage.getItem(NOTICES_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    try { localStorage.setItem(NOTICES_KEY, JSON.stringify(DEFAULT_NOTICES)); } catch (e) {}
    return DEFAULT_NOTICES.slice();
  }

  function saveNotices(list) {
    try { localStorage.setItem(NOTICES_KEY, JSON.stringify(list)); } catch (e) {}
  }

  global.TeacherStore = {
    ROOT: ROOT,
    esc: esc,
    getTeacher: getTeacher,
    loadNotices: loadNotices,
    saveNotices: saveNotices,
    iconUrl: function (n) { return ROOT + 'assets/icons/icon-placeholder.svg#' + n; }
  };
})(window);