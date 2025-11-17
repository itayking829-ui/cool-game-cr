/* פונקציות עזר ל localStorage */
function lsGet(key, def) {
  const v = localStorage.getItem(key);
  return v === null ? def : JSON.parse(v);
}

function lsSet(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

/* מצב משחק גלובלי */
let gameRunning = false;
let scoreValue = 0;
let timeLeft = 30;
let coins = [];
let x = 0;
let y = 0;

let intervalCoins = null;
let intervalTick = null;
let intervalTime = null;

/* מצביעים לאלמנטים של המשחק */
let scoreEl = null;
let timeEl = null;
let bestScoreEl = null;
let playerEl = null;
let boardEl = null;

/* הפעלת לוגיקה לפי העמוד */
window.addEventListener("load", () => {
  const name = localStorage.getItem("userName");
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.style.display = name ? "inline-block" : "none";
  }

  if (document.getElementById("helloName")) {
    prepareHome();
  }

  if (document.getElementById("playerName")) {
    prepareGame();
  }

  if (document.getElementById("feedbackList")) {
    prepareAbout();
  }
});

/* התחברות */
function login(e) {
  if (e) e.preventDefault();

  const form = document.getElementById("loginForm");
  if (form && !form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const nameInput = document.getElementById("userName");
  const passInput = document.getElementById("password");

  const name = nameInput.value.trim();
  const pass = passInput.value.trim();

  localStorage.setItem("userName", name);
  localStorage.setItem("password", pass);

  const bestKey = "bestScore:" + name;
  if (localStorage.getItem(bestKey) === null) {
    localStorage.setItem(bestKey, "0");
  }

  if (document.getElementById("helloName")) {
    prepareHome();
    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) logoutBtn.style.display = "inline-block";
  } else {
    window.location.href = "index.html";
  }
}

/* התנתקות */
function logout() {
  localStorage.removeItem("userName");
  localStorage.removeItem("password");
  alert("התנתקת בהצלחה");
  window.location.href = "index.html";
}

/* דף הבית */
function prepareHome() {
  const name = localStorage.getItem("userName");
  const loginBox = document.getElementById("loginBox");
  const welcomeBox = document.getElementById("welcomeBox");
  const helloName = document.getElementById("helloName");
  const bestScoreHome = document.getElementById("bestScoreHome");

  if (name) {
    if (helloName) helloName.innerText = name;
    const best = parseInt(localStorage.getItem("bestScore:" + name) || "0", 10);
    if (bestScoreHome) bestScoreHome.innerText = best.toString();
    if (loginBox) loginBox.style.display = "none";
    if (welcomeBox) welcomeBox.style.display = "block";
  } else {
    if (loginBox) loginBox.style.display = "block";
    if (welcomeBox) welcomeBox.style.display = "none";
  }
}

/* משחק */

/* הכנה לעמוד המשחק */
function prepareGame() {
  const name = localStorage.getItem("userName");
  if (!name) {
    alert("צריך להתחבר קודם");
    window.location.href = "index.html";
    return;
  }

  const playerNameEl = document.getElementById("playerName");
  if (playerNameEl) playerNameEl.innerText = name;

  scoreEl = document.getElementById("score");
  timeEl = document.getElementById("time");
  bestScoreEl = document.getElementById("bestScore");
  playerEl = document.getElementById("player");
  boardEl = document.getElementById("board");

  const best = parseInt(localStorage.getItem("bestScore:" + name) || "0", 10);
  if (bestScoreEl) bestScoreEl.innerText = best.toString();

  scoreValue = 0;
  timeLeft = 30;

  if (scoreEl) scoreEl.innerText = "0";
  if (timeEl) timeEl.innerText = "30";

  if (boardEl && playerEl) {
    x = (boardEl.clientWidth - playerEl.offsetWidth) / 2;
    y = (boardEl.clientHeight - playerEl.offsetHeight) / 2;
    playerEl.style.left = x + "px";
    playerEl.style.top = y + "px";
  }

  document.addEventListener("keydown", handleKeys);

  const startBtn = document.getElementById("startBtn");
  const stopBtn = document.getElementById("stopBtn");
  const resetBtn = document.getElementById("resetBtn");

  if (startBtn) startBtn.addEventListener("click", startGame);
  if (stopBtn) stopBtn.addEventListener("click", () => endGame(false));
  if (resetBtn) resetBtn.addEventListener("click", resetGame);
}

/* התחלת המשחק */
function startGame() {
  if (gameRunning) return;
  gameRunning = true;

  scoreValue = 0;
  timeLeft = 30;

  if (scoreEl) scoreEl.innerText = "0";
  if (timeEl) timeEl.innerText = "30";

  clearIntervals();
  removeAllCoins();

  intervalTime = setInterval(() => {
    timeLeft--;
    if (timeEl) timeEl.innerText = timeLeft.toString();
    if (timeLeft <= 0) {
      endGame(true);
    }
  }, 1000);

  intervalCoins = setInterval(spawnCoin, 900);
  intervalTick = setInterval(tick, 120);
}

/* ניקוי אינטרוואלים */
function clearIntervals() {
  if (intervalTime) {
    clearInterval(intervalTime);
    intervalTime = null;
  }
  if (intervalCoins) {
    clearInterval(intervalCoins);
    intervalCoins = null;
  }
  if (intervalTick) {
    clearInterval(intervalTick);
    intervalTick = null;
  }
}

/* סיום המשחק */
function endGame(timeEnded) {
  clearIntervals();
  gameRunning = false;

  const name = localStorage.getItem("userName");
  if (name) {
    const bestKey = "bestScore:" + name;
    const currentBest = parseInt(localStorage.getItem(bestKey) || "0", 10);
    if (scoreValue > currentBest) {
      localStorage.setItem(bestKey, scoreValue.toString());
      if (bestScoreEl) bestScoreEl.innerText = scoreValue.toString();
    }
  }

  if (timeEnded) {
    const winSound = document.getElementById("winSound");
    if (winSound) winSound.play();
  }

  alert("המשחק הסתיים. הניקוד שלך: " + scoreValue);
}

/* איפוס המשחק למצב התחלתי */
function resetGame() {
  clearIntervals();
  gameRunning = false;
  scoreValue = 0;
  timeLeft = 30;
  if (scoreEl) scoreEl.innerText = "0";
  if (timeEl) timeEl.innerText = "30";
  removeAllCoins();

  if (boardEl && playerEl) {
    x = (boardEl.clientWidth - playerEl.offsetWidth) / 2;
    y = (boardEl.clientHeight - playerEl.offsetHeight) / 2;
    playerEl.style.left = x + "px";
    playerEl.style.top = y + "px";
  }
}

/* יצירת מטבע חדש במקום אקראי */
function spawnCoin() {
  if (!boardEl) return;

  const coin = document.createElement("div");
  coin.className = "coin";

  const maxX = boardEl.clientWidth - 32;
  const maxY = boardEl.clientHeight - 32;

  const cx = Math.floor(Math.random() * maxX);
  const cy = Math.floor(Math.random() * maxY);

  coin.style.left = cx + "px";
  coin.style.top = cy + "px";

  boardEl.appendChild(coin);
  coins.push(coin);

  setTimeout(() => {
    if (coin.parentNode === boardEl) {
      boardEl.removeChild(coin);
      coins = coins.filter(c => c !== coin);
    }
  }, 4000);
}

/* לולאת בדיקה של פגיעה במטבעות */
function tick() {
  if (!gameRunning || !playerEl) return;

  const playerRect = playerEl.getBoundingClientRect();

  for (let i = coins.length - 1; i >= 0; i--) {
    const coin = coins[i];
    const coinRect = coin.getBoundingClientRect();

    if (rectsOverlap(playerRect, coinRect)) {
      if (coin.parentNode === boardEl) {
        boardEl.removeChild(coin);
      }
      coins.splice(i, 1);

      scoreValue++;
      if (scoreEl) scoreEl.innerText = scoreValue.toString();

      const coinSound = document.getElementById("coinSound");
      if (coinSound) coinSound.play();
    }
  }
}

/* בדיקת חפיפה בין שתי צורות */
function rectsOverlap(a, b) {
  return !(
    a.right < b.left ||
    a.left > b.right ||
    a.bottom < b.top ||
    a.top > b.bottom
  );
}

/* הסרת כל המטבעות מהלוח */
function removeAllCoins() {
  if (!boardEl) return;
  coins.forEach(c => {
    if (c.parentNode === boardEl) {
      boardEl.removeChild(c);
    }
  });
  coins = [];
}

/* תנועה עם מקשי חצים */
function handleKeys(ev) {
  if (!gameRunning || !playerEl || !boardEl) return;

  const key = ev.key;
  const speed = 22;

  if (key === "ArrowRight") {
    x += speed;
    playerEl.setAttribute("src", "player-right.png");
  } else if (key === "ArrowLeft") {
    x -= speed;
    playerEl.setAttribute("src", "player-left.png");
  } else if (key === "ArrowUp") {
    y -= speed;
  } else if (key === "ArrowDown") {
    y += speed;
  } else {
    return;
  }

  const maxX = boardEl.clientWidth - playerEl.offsetWidth;
  const maxY = boardEl.clientHeight - playerEl.offsetHeight;

  if (x < 0) x = 0;
  if (y < 0) y = 0;
  if (x > maxX) x = maxX;
  if (y > maxY) y = maxY;

  playerEl.style.left = x + "px";
  playerEl.style.top = y + "px";
}

/* אודות ומשובים */
function prepareAbout() {
  const list = document.getElementById("feedbackList");
  if (!list) return;

  const arr = lsGet("feedbacks", []);
  list.innerHTML = "";
  arr.forEach(item => {
    const li = document.createElement("li");
    li.textContent = item.name + ": " + item.text;
    list.appendChild(li);
  });
}

function sendFeedback() {
  const nameInput = document.getElementById("feedbackName");
  const textInput = document.getElementById("feedbackText");

  const text = textInput.value.trim();
  if (!text) {
    alert("נא לכתוב משוב");
    return;
  }

  const storedName = localStorage.getItem("userName") || "אורח";
  const name = (nameInput.value.trim() || storedName);

  const arr = lsGet("feedbacks", []);
  arr.push({ name: name, text: text, at: Date.now() });
  lsSet("feedbacks", arr);

  textInput.value = "";
  alert("המשוב נשמר בדפדפן");
  prepareAbout();
}

/* שליחת הודעה בווצאפ */
function sendWhatsAppMessage() {
  const phone = "972528084168";
  const name = localStorage.getItem("userName") || "תלמיד";
  const best = localStorage.getItem("bestScore:" + name) || "0";

  let msg = "היי ממש נהניתי מהמשחק שלך שמח ללמוד להיות מפתח על בפרוגיקס";
  msg += " | שם: " + name + " | שיא: " + best;

  const url = "https://wa.me/" + phone + "?text=" + encodeURIComponent(msg);
  window.open(url, "_blank", "noopener");
}

/* שליחת הודעה במייל */
function sendEmailMessage() {
  const email = "dvicabi@gmail.com";
  const name = localStorage.getItem("userName") || "תלמיד";
  const best = localStorage.getItem("bestScore:" + name) || "0";
  const feedbackEl = document.getElementById("feedbackText");
  const extra = feedbackEl ? feedbackEl.value.trim() : "";

  let msg = "היי ממש נהניתי מהמשחק שלך שמח ללמוד להיות מפתח על בפרוגיקס";
  msg += " | שם: " + name + " | שיא: " + best;
  if (extra) {
    msg += " | משוב נוסף: " + extra;
  }

  const subject = "משוב על המשחק";

  const url =
    "https://mail.google.com/mail/?view=cm"
    + "&to=" + encodeURIComponent(email)
    + "&su=" + encodeURIComponent(subject)
    + "&body=" + encodeURIComponent(msg);

  window.open(url, "_blank", "noopener");
}

