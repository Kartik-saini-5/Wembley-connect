(function(global) {
  var ROOT = '../../';
  var icon = function(n) { return ROOT + 'assets/icons/icon-placeholder.svg#' + n; };
  
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  
  global.StaffGroupChat = {
    renderHTML: function(messages) {
      if (!messages || !messages.length) {
        return '<div class="empty-state"><div class="empty-state-text">No messages yet. Start the conversation.</div></div>';
      }
      return '<div class="chat-list" id="staffChatList">' +
        messages.map(function(m) {
          return '<div class="chat-bubble-wrap ' + (m.own ? 'own' : '') + '">' +
            '<span class="chat-meta">' + esc(m.sender) + (m.role ? ' (' + esc(m.role) + ')' : '') + ' · ' + esc(m.time || '') + '</span>' +
            '<div class="chat-bubble">' + esc(m.text) +
            (m.attachment ? '<div class="chat-attachment-chip"><svg class="icon icon-sm"><use href="' + icon('icon-download') + '"></use></svg>' + esc(m.attachment) + '</div>' : '') +
            '</div>' +
            '</div>';
        }).join('') +
        '</div>';
    },
    renderComposer: function() {
      return '<div class="chat-composer-row">' +
        '<input type="file" id="chatFileInput" style="display:none">' +
        '<button type="button" class="btn btn-ghost btn-icon" id="chatAttachBtn" aria-label="Attach file" title="Attach file">' +
        '<svg class="icon"><use href="' + icon('icon-upload') + '"></use></svg>' +
        '</button>' +
        '<textarea class="form-textarea" id="chatInput" placeholder="Write message to staff group..."></textarea>' +
        '<button type="button" class="btn btn-primary btn-icon" id="chatSendBtn" aria-label="Send message" title="Send message">' +
        '<svg class="icon"><use href="' + icon('icon-send') + '"></use></svg>' +
        '</button>' +
        '</div>';
    },
    bind: function(root, onUpdate) {
      var input = root.querySelector('#chatInput');
      var sendBtn = root.querySelector('#chatSendBtn');
      var attachBtn = root.querySelector('#chatAttachBtn');
      var fileInput = root.querySelector('#chatFileInput');
      var pendingAttachment = '';
      
      if (attachBtn && fileInput) {
        attachBtn.addEventListener('click', function() { fileInput.click(); });
        fileInput.addEventListener('change', function() {
          if (fileInput.files && fileInput.files[0]) {
            pendingAttachment = fileInput.files[0].name;
            if (global.Toast) global.Toast.info('Attachment ready: ' + pendingAttachment);
          }
        });
      }
      
      function send() {
        if (!input) return;
        var text = input.value.trim();
        if (!text && !pendingAttachment) {
          if (global.Toast) global.Toast.error('Message ya attachment add karein');
          return;
        }
        var messages = global.StaffRealtime.loadMessages();
        var now = new Date();
        var time = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
        messages.push({
          id: Date.now(),
          sender: 'You',
          role: 'Teacher',
          text: text || '(Attachment)',
          time: time,
          date: 'Today',
          own: true,
          attachment: pendingAttachment
        });
        global.StaffRealtime.saveMessages(messages);
        global.StaffRealtime.setUnread(0);
        if (global.Toast) global.Toast.success('Message sent to General Staff Group');
        if (typeof onUpdate === 'function') onUpdate();
      }
      
      if (sendBtn) sendBtn.addEventListener('click', send);
      if (input) {
        input.addEventListener('keydown', function(e) {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            send();
          }
        });
      }
    }
  };
})(window);