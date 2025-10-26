const chatLog = document.getElementById('chat-log');
const userInput = document.getElementById('user-input');
const sendBtn   = document.getElementById('send-btn');
const typingInd = document.getElementById('typing-indicator');
const themeBtn  = document.getElementById('theme-toggle');
const voiceBtn  = document.getElementById('voice-btn');

let darkMode = false;

// AVATARS
const avatars = {
  user: 'https://i.pravatar.cc/32?img=3',
  bot:  'https://i.pravatar.cc/32?img=12'
};

const jokes = [
  "Why don’t robots ever panic? They’ve got nerves of steel!",
  "Why did the computer go to therapy? Too many 'bytes' of trauma.",
  "I’m reading a book on anti-gravity—it's impossible to put down!"
];

function timestamp() {
  return new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
}

function appendMessage(text, who) {
  const li = document.createElement('li');
  li.className = `message ${who}`;
  li.innerHTML = `
    <div class="avatar" style="background-image:url('${avatars[who]}')"></div>
    <div>
      <div class="bubble">${text}</div>
      <div class="timestamp">${timestamp()}</div>
    </div>`;
  chatLog.appendChild(li);
  chatLog.scrollTop = chatLog.scrollHeight;
}

function showTyping(on = true) {
  typingInd.style.display = on ? 'block' : 'none';
}

function getBotReply(input) {
  input = input.toLowerCase();
  if (input.includes('hello'))       return "Hey there! 👋";
  if (input.includes('how are you')) return "I'm feeling electric ⚡";
  if (input.includes('joke'))        return jokes[Math.floor(Math.random() * jokes.length)];
  if (input.includes('thanks'))      return "Anytime! Happy to help 😊";
  if (input.includes('bye'))         return "Goodbye human! 👋";
  return "Hmm… I don’t know that one. Try asking me for a joke!";
}

function talk() {
  const text = userInput.value.trim();
  if (!text) return;
  appendMessage(text, 'user');
  userInput.value = '';
  showTyping(true);

  // simulate “typing…” delay
  setTimeout(() => {
    showTyping(false);
    const reply = getBotReply(text);
    appendMessage(reply, 'bot');
    // speak reply
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(reply));
  }, 800 + Math.random() * 800);
}

// VOICE INPUT (Web Speech API)
if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const rec = new SpeechRec();
  rec.lang = 'en-US';
  rec.onresult = e => {
    userInput.value = e.results[0][0].transcript;
    talk();
  };
  voiceBtn.onclick = () => rec.start();
} else {
  voiceBtn.style.display = 'none';
}

// THEME TOGGLE
themeBtn.onclick = () => {
  darkMode = !darkMode;
  document.body.classList.toggle('dark', darkMode);
  themeBtn.textContent = darkMode ? '☀️' : '🌙';
};

// EVENTS
sendBtn.addEventListener('click', talk);
userInput.addEventListener('keypress', e => e.key==='Enter' && talk());