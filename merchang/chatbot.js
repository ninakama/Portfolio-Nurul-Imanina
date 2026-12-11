(function(){
var cbState = {};

function openChat(){
  var w = document.getElementById('cb-window');
  var o = document.getElementById('cb-overlay');
  if(!w || w.classList.contains('open')) return;
  w.classList.add('open');
  if(o) o.classList.add('show');
  if(document.querySelectorAll('#cb-messages .cb-msg').length === 0) sendAction('start');
}

function addMessage(text, side, isHTML){
  var m = document.getElementById('cb-messages');
  if(!m) return;
  var d = document.createElement('div');
  d.className = 'cb-msg cb-' + side;
  var inner = document.createElement('div');
  inner.className = 'cb-msg-text';
  if(isHTML) inner.innerHTML = text;
  else inner.textContent = text;
  d.appendChild(inner);
  m.appendChild(d);
  m.scrollTop = m.scrollHeight;
}

function addTyping(){
  var m = document.getElementById('cb-messages');
  if(!m) return;
  removeTyping();
  var t = document.createElement('div');
  t.className = 'cb-typing';
  t.id = 'cb-typing-indicator';
  t.innerHTML = '<span></span><span></span><span></span>';
  m.appendChild(t);
  m.scrollTop = m.scrollHeight;
}

function removeTyping(){
  var t = document.getElementById('cb-typing-indicator');
  if(t) t.remove();
}

function addButtons(btns){
  if(!btns || !btns.length) return;
  var m = document.getElementById('cb-messages');
  if(!m) return;
  var d = document.createElement('div');
  d.className = 'cb-btns';
  btns.forEach(function(b){
    var btn = document.createElement('button');
    btn.className = 'cb-btn';
    btn.textContent = b.label || '';
    btn.setAttribute('data-action', b.action || '');
    btn.setAttribute('data-data', JSON.stringify(b.data || {}));
    btn.addEventListener('click', function(e){
      var action = this.getAttribute('data-action');
      var data = {};
      try { data = JSON.parse(this.getAttribute('data-data') || '{}'); } catch(e){}
      if(action === '_ask'){
        showAskInput();
      } else if(action === '_navigate'){
        window.location.href = data.url || 'service.php';
      } else {
        sendAction(action, data);
      }
    });
    d.appendChild(btn);
  });
  m.appendChild(d);
  m.scrollTop = m.scrollHeight;
}

function addCards(cards){
  if(!cards || !cards.length) return;
  var m = document.getElementById('cb-messages');
  if(!m) return;
  cards.forEach(function(c){
    var card = document.createElement('div');
    card.className = 'cb-card';
    var html = '';
    if(c.image) html += '<img class="cb-card-img" src="'+c.image+'" alt="'+(c.title||'')+'" loading="lazy" onerror="this.style.display=\'none\'">';
    html += '<div class="cb-card-body">';
    html += '<div class="cb-card-title">'+ (c.title||'') +'</div>';
    if(c.subtitle) html += '<div class="cb-card-sub">'+c.subtitle+'</div>';
    if(c.desc) html += '<div class="cb-card-desc">'+c.desc+'</div>';
    if(c.button_label) html += '<button class="cb-btn cb-btn-primary" style="margin-top:8px" data-action="'+(c.button_action||'')+'" data-data=\''+JSON.stringify(c.button_data||{})+'\'>'+c.button_label+'</button>';
    html += '</div>';
    card.innerHTML = html;
    var btn = card.querySelector('button');
    if(btn) btn.addEventListener('click', function(){
      var action = this.getAttribute('data-action');
      var data = {};
      try { data = JSON.parse(this.getAttribute('data-data') || '{}'); } catch(e){}
      if(action === '_navigate'){
        window.location.href = data.url || 'service.php';
      } else {
        sendAction(action, data);
      }
    });
    m.appendChild(card);
  });
  m.scrollTop = m.scrollHeight;
}

function showDateInputs(nights){
  removeCustomInputs();
  var m = document.getElementById('cb-messages');
  if(!m) return;
  var d = document.createElement('div');
  d.className = 'cb-input-group';
  d.id = 'cb-custom-inputs';
  var today = new Date().toISOString().split('T')[0];
  var tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + (nights || 1));
  var defaultCout = tomorrow.toISOString().split('T')[0];
  d.innerHTML = '<input type="date" id="cb-cin" min="'+today+'" value="'+today+'">' +
    '<input type="date" id="cb-cout" min="'+today+'" value="'+defaultCout+'">' +
    '<button onclick="chatbotSendDates()">Set</button>';
  m.appendChild(d);
  m.scrollTop = m.scrollHeight;
  var cinEl = document.getElementById('cb-cin');
  var coutEl = document.getElementById('cb-cout');
  if(cinEl){
    cinEl.addEventListener('change', function(){
      var cin = this.value;
      if(cin && coutEl){
        var dt = new Date(cin);
        dt.setDate(dt.getDate() + (nights || 1));
        coutEl.min = cin;
        if(!coutEl.value || coutEl.value <= cin) coutEl.value = dt.toISOString().split('T')[0];
      }
    });
  }
}

function showGuestInputs(){
  removeCustomInputs();
  var m = document.getElementById('cb-messages');
  if(!m) return;
  var d = document.createElement('div');
  d.className = 'cb-input-group';
  d.id = 'cb-custom-inputs';
  d.innerHTML = '<input type="number" id="cb-adults" min="1" max="10" value="2" style="width:70px" placeholder="Adults">' +
    '<input type="number" id="cb-children" min="0" max="10" value="0" style="width:70px" placeholder="Kids">' +
    '<button onclick="chatbotSetGuests()">Set</button>';
  m.appendChild(d);
  m.scrollTop = m.scrollHeight;
}

function showAvailInputs(){
  removeCustomInputs();
  var m = document.getElementById('cb-messages');
  if(!m) return;
  var d = document.createElement('div');
  d.className = 'cb-input-group';
  d.id = 'cb-custom-inputs';
  var today = new Date().toISOString().split('T')[0];
  d.innerHTML = '<input type="date" id="cb-avail-cin" min="'+today+'">' +
    '<input type="date" id="cb-avail-cout" min="'+today+'">' +
    '<button onclick="chatbotShowAvail()">Check</button>';
  m.appendChild(d);
  m.scrollTop = m.scrollHeight;
}

function showAskInput(){
  removeCustomInputs();
  var m = document.getElementById('cb-messages');
  if(!m) return;
  var d = document.createElement('div');
  d.className = 'cb-input-group';
  d.id = 'cb-custom-inputs';
  d.innerHTML = '<input type="text" id="cb-question" placeholder="Type your question..." style="flex:2">' +
    '<button onclick="chatbotAsk()">Ask</button>';
  m.appendChild(d);
  m.scrollTop = m.scrollHeight;
  var q = document.getElementById('cb-question');
  if(q) q.focus();
}

function removeCustomInputs(){
  var existing = document.getElementById('cb-custom-inputs');
  if(existing) existing.remove();
}

function sendAction(action, data, extra){
  if(!action) return;
  addTyping();
  var formData = new FormData();
  formData.append('action', action);
  if(data) formData.append('data', JSON.stringify(data));
  if(extra){
    for(var k in extra){
      if(extra.hasOwnProperty(k)) formData.append(k, extra[k]);
    }
  }
  var x = new XMLHttpRequest();
  x.open('POST', 'chatbot.php', true);
  x.setRequestHeader('X-Requested-With', 'XMLHttpRequest');
  x.onload = function(){
    removeTyping();
    if(x.status !== 200){
      addMessage('Network error. Please try again.', 'bot');
      return;
    }
    try {
      var r = JSON.parse(x.responseText);
      if(r.text && r.text.trim()){
        var isHTML = r.text.indexOf('<') !== -1;
        addMessage(r.text, 'bot', isHTML);
      } else if((r.buttons === undefined || r.buttons.length === 0) && (r.cards === undefined || r.cards.length === 0)){
        if(document.querySelectorAll('#cb-messages .cb-msg').length === 0){
          cbEnabled = false;
          var w = document.getElementById('cb-window');
          if(w) w.classList.remove('open');
          var o = document.getElementById('cb-overlay');
          if(o) o.classList.remove('show');
          return;
        }
      }
      if(r.show_date_inputs) showDateInputs(r.nights || 1);
      if(r.show_guest_inputs) showGuestInputs();
      if(r.show_avail_inputs) showAvailInputs();
      if(r._ask) showAskInput();
      if(r.buttons && r.buttons.length) addButtons(r.buttons);
      if(r.cards && r.cards.length) addCards(r.cards);
    } catch(e){
      addMessage('Sorry, something went wrong. Please try again.', 'bot');
    }
  };
  x.onerror = function(){
    removeTyping();
    addMessage('Network error. Please check your connection.', 'bot');
  };
  x.send(formData);
}

// Global functions for inline onclick
window.chatbotSendDates = function(){
  var cin = document.getElementById('cb-cin');
  var cout = document.getElementById('cb-cout');
  if(!cin || !cout) return;
  var cinVal = cin.value;
  var coutVal = cout.value;
  if(!cinVal || !coutVal){ addMessage('Please select both dates.', 'bot'); return; }
  if(cinVal >= coutVal){ addMessage('Check-out must be after check-in.', 'bot'); return; }
  addMessage('📅 Check-in: '+cinVal+' → Check-out: '+coutVal, 'user');
  removeCustomInputs();
  sendAction('set_dates', null, {checkin: cinVal, checkout: coutVal});
};

window.chatbotSetGuests = function(){
  var adults = document.getElementById('cb-adults');
  var children = document.getElementById('cb-children');
  if(!adults || !children) return;
  var a = parseInt(adults.value) || 1;
  var c = parseInt(children.value) || 0;
  addMessage('👤 '+a+' Adult(s), '+c+' Child(ren)', 'user');
  removeCustomInputs();
  sendAction('set_guests', null, {adults: a, children: c});
};

window.chatbotShowAvail = function(){
  var cin = document.getElementById('cb-avail-cin');
  var cout = document.getElementById('cb-avail-cout');
  if(!cin || !cout) return;
  var cinVal = cin.value;
  var coutVal = cout.value;
  if(!cinVal || !coutVal){ addMessage('Please select both dates.', 'bot'); return; }
  addMessage('🔍 Checking availability: '+cinVal+' → '+coutVal, 'user');
  removeCustomInputs();
  sendAction('show_avail', null, {checkin: cinVal, checkout: coutVal});
};

window.chatbotAsk = function(){
  var q = document.getElementById('cb-question');
  if(!q || !q.value.trim()) return;
  var question = q.value.trim();
  addMessage(question, 'user');
  removeCustomInputs();
  sendAction('ask_question', null, {question: question});
};

var cbEnabled = true;

window.closeChat = function(){
  var w = document.getElementById('cb-window');
  var o = document.getElementById('cb-overlay');
  if(w) w.classList.remove('open');
  if(o) o.classList.remove('show');
};

// Init
document.addEventListener('DOMContentLoaded', function(){
  var btn = document.getElementById('cb-btn');
  if(btn) btn.addEventListener('click', openChat);

  // Send on enter
  var input = document.getElementById('cb-input');
  if(input){
    input.addEventListener('keydown', function(e){
      if(e.key === 'Enter'){
        var q = this.value.trim();
        if(!q) return;
        addMessage(q, 'user');
        this.value = '';
        sendAction('ask_question', null, {question: q});
      }
    });
    var sendBtn = document.getElementById('cb-send');
    if(sendBtn){
      sendBtn.addEventListener('click', function(){
        var q = input.value.trim();
        if(!q) return;
        addMessage(q, 'user');
        input.value = '';
        sendAction('ask_question', null, {question: q});
      });
    }
  }

  // Notification bubble
  var notif = document.getElementById('cb-notif');
  var notifClose = document.getElementById('cb-notif-close');

  function showNotif(){
    if(!notif) return;
    notif.classList.add('show');
    if(btn) btn.classList.add('pulse-attention');
  }

  function hideNotif(){
    if(!notif) return;
    notif.classList.remove('show');
    if(btn) btn.classList.remove('pulse-attention');
  }

  if(notif){
    setTimeout(showNotif, 2000);
    notif.addEventListener('click', function(e){
      if(e.target.closest('#cb-notif-close')) return;
      hideNotif();
      openChat();
    });
    if(notifClose){
      notifClose.addEventListener('click', function(e){
        e.stopPropagation();
        hideNotif();
      });
    }
  }

});
})();
