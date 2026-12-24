(function(global) {
  var CHAT_KEY = 'wc_staff_chat_v1';
  var ANN_KEY = 'wc_staff_announcements_v1';
  var UNREAD_KEY = 'wc_staff_unread_v1';
  
  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return fallback;
  }
  
  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }
  
  function getDefaultMessages() {
    return [
      { id: 1, sender: 'Principal', role: 'Admin', text: 'Staff meeting today at 3:30 PM in the conference room. Attendance is mandatory.', time: '9:10 AM', date: 'Today', own: false, attachment: '' },
      { id: 2, sender: 'Mrs. Sharma', role: 'Teacher', text: 'Noted, Ma\'am. Class 10-A English period will be adjusted accordingly.', time: '9:18 AM', date: 'Today', own: false, attachment: '' },
      { id: 3, sender: 'Mr. Verma', role: 'Teacher', text: 'Noted. I will complete Class 10-A Mathematics revision before the meeting.', time: '9:22 AM', date: 'Today', own: true, attachment: '' }
    ];
  }
  
  global.StaffRealtime = {
    loadMessages: function() {
      var list = readJSON(CHAT_KEY, null);
      if (!list) {
        list = getDefaultMessages();
        writeJSON(CHAT_KEY, list);
      }
      return list;
    },
    saveMessages: function(list) {
      writeJSON(CHAT_KEY, list.slice(-100));
    },
    loadAnnouncements: function() {
      var list = readJSON(ANN_KEY, null);
      if (!list) {
        list = [
          { id: 1, title: 'Staff Meeting — 3:30 PM', body: 'All teachers must attend the staff meeting in the conference room today.', type: 'Meeting', date: '16 Dec 2025', author: 'Principal' },
          { id: 2, title: 'Mid-Term Invigilation Duty', body: 'Invigilation chart updated on Notice Board. Check before Friday.', type: 'Timetable', date: '14 Dec 2025', author: 'Exam Coordinator' }
        ];
        writeJSON(ANN_KEY, list);
      }
      return list;
    },
    saveAnnouncements: function(list) {
      writeJSON(ANN_KEY, list.slice(0, 50));
    },
    getUnread: function() {
      var n = readJSON(UNREAD_KEY, 3);
      return typeof n === 'number' ? n : 3;
    },
    setUnread: function(n) {
      writeJSON(UNREAD_KEY, Math.max(0, Number(n) || 0));
    },
    subscribe: function(callback) {
      window.addEventListener('storage', function(e) {
        if (e.key === CHAT_KEY || e.key === ANN_KEY) {
          if (typeof callback === 'function') callback();
        }
      });
    }
  };
})(window);