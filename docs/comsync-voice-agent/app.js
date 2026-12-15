// PrepTalk — voice interview-practice agent using the Web Speech API.
// SpeechRecognition for input (with text fallback), SpeechSynthesis for replies.
(function () {
  var cfg = window.PREPTALK_CONFIG;
  var chat = document.getElementById("chat");
  var statusEl = document.getElementById("status");
  var micBtn = document.getElementById("mic");
  var modeSel = document.getElementById("mode");
  var qIndex = {};
  var lastAnswer = "";
  var listening = false;

  function addMsg(text, who) {
    var div = document.createElement("div");
    div.className = "msg " + who;
    div.textContent = text;
    chat.appendChild(div);
    chat.scrollTop = chat.scrollHeight;
  }

  function speak(text) {
    addMsg(text, "agent");
    if (!("speechSynthesis" in window)) {
      statusEl.textContent = "Speech output not supported in this browser — read the reply above.";
      return;
    }
    window.speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = cfg.voice.lang; u.rate = cfg.voice.rate; u.pitch = cfg.voice.pitch;
    window.speechSynthesis.speak(u);
  }

  function nextQuestion() {
    var mode = modeSel.value;
    var list = cfg.questions[mode];
    var idx = qIndex[mode] || 0;
    qIndex[mode] = (idx + 1) % list.length;
    speak("Here is your question: " + list[idx] + " Take your time, then answer out loud or type it.");
  }

  function feedback() {
    if (!lastAnswer) { speak("Answer a question first, then ask me for feedback."); return; }
    var words = lastAnswer.trim().split(/\s+/).length;
    var tips = [];
    if (words < 25) tips.push("your answer was quite short — add one concrete example from your internship or projects");
    else if (words > 180) tips.push("your answer was long — try to land the main point in the first two sentences");
    else tips.push("your answer length was good for an interview");
    if (!/example|project|internship|built|used/i.test(lastAnswer))
      tips.push("mention a real example or project to make it convincing");
    if (!/result|improved|learned|because/i.test(lastAnswer))
      tips.push("end with the result or what you learned");
    speak("Quick feedback: " + tips.join("; ") + ". Want another question? Say 'give me a question'.");
  }

  function handle(raw) {
    var text = (raw || "").trim();
    if (!text) return;
    addMsg(text, "user");
    var t = text.toLowerCase();
    if (/question|ask me|next/.test(t)) return nextQuestion();
    if (/feedback|how was|review/.test(t)) return feedback();
    if (/^(hi|hello|hey)\b/.test(t)) return speak(cfg.greeting);
    if (/thank/.test(t)) return speak("You are welcome. Keep practising — consistency beats cramming. Say 'give me a question' whenever you are ready.");
    for (var i = 0; i < cfg.knowledge.length; i++) {
      var k = cfg.knowledge[i];
      for (var j = 0; j < k.keys.length; j++) {
        if (t.indexOf(k.keys[j]) !== -1) return speak(k.reply);
      }
    }
    // Treat anything else as an interview answer.
    lastAnswer = text;
    speak("Got it, I noted your answer. Say 'feedback' for quick tips, or 'next question' to continue.");
  }

  // --- Speech recognition (input) with graceful fallback ---
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var recog = null;
  if (SR) {
    recog = new SR();
    recog.lang = cfg.voice.lang;
    recog.interimResults = false;
    recog.maxAlternatives = 1;
    recog.onresult = function (e) { handle(e.results[0][0].transcript); };
    recog.onerror = function (e) {
      statusEl.textContent = "Mic error (" + e.error + "). Check mic permission, or type your answer below.";
    };
    recog.onend = function () {
      listening = false;
      micBtn.classList.remove("listening");
      micBtn.textContent = "🎤 Start speaking";
    };
  } else {
    statusEl.textContent = "Voice input is not supported in this browser (try Chrome/Edge). Text mode works fully below.";
    micBtn.disabled = true;
    micBtn.textContent = "🎤 Voice input unavailable";
  }

  micBtn.addEventListener("click", function () {
    if (!recog) return;
    if (listening) { recog.stop(); return; }
    try {
      window.speechSynthesis && window.speechSynthesis.cancel();
      recog.start();
      listening = true;
      micBtn.classList.add("listening");
      micBtn.textContent = "🔴 Listening… tap to stop";
      statusEl.textContent = "Listening… speak now.";
    } catch (err) {
      statusEl.textContent = "Could not start the mic: " + err.message;
    }
  });

  document.getElementById("next").addEventListener("click", nextQuestion);
  document.getElementById("stop").addEventListener("click", function () {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  });
  document.getElementById("textForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var input = document.getElementById("textInput");
    handle(input.value);
    input.value = "";
  });
  modeSel.addEventListener("change", function () {
    speak("Switched to " + modeSel.options[modeSel.selectedIndex].text + " mode. Say 'give me a question'.");
  });

  addMsg(cfg.greeting, "agent");
})();
