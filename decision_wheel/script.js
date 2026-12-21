/* ==========================================================================
 *
 *   【程式地圖】
 *    1. 資料設定      食物清單、配色、小精靈台詞
 *    2. 小工具        幾個常用的小函式
 *    3. 畫面元素      把網頁上要操作的元素集中取好
 *    4. 狀態與儲存    程式記住的資料，以及存進瀏覽器
 *    5. 小精靈        換表情、說話、做動作
 *    6. 音效          用程式產生滴答聲與勝利音
 *    7. 篩選與內容    決定「轉盤上放哪些食物」
 *    8. 繪製轉盤      用 Canvas 把轉盤畫出來
 *    9. 轉動轉盤      按 GO 之後的動畫與停止判斷
 *   10. 抽中結果      彈窗、統計、收藏、排除
 *   11. 彩帶特效      抽中時的慶祝動畫
 *   12. 名單與統計    口袋名單、排除、收藏、紀錄的畫面更新
 *   13. 啟動         網頁一開始要做的事
 * 
 * ========================================================================== */

/* ==========================================================================
 *  1. 資料設定
 * ========================================================================== */

// 食物資料庫，每筆格式：[名稱, 表情符號, 類別, 價位]
// 價位：1 = $（平價）、2 = $$（小奢）、3 = $$$（大餐）
// 想新增食物，只要在這裡多加一行即可
const FOODS = [
  // --- 早餐 ---
  ["豆漿", "🥛", "早餐", 30],
  ["三明治", "🥪", "早餐", 40],
  ["厚片吐司", "🍞", "早餐", 40],
  ["蛋餅", "🌯", "早餐", 50], 
  ["飯糰", "🍙", "早餐", 55],
  ["蘿蔔糕", "🍘", "早餐", 55],
  ["蔥抓餅", "🌯", "早餐", 55],
  ["燒餅油條", "🥖", "早餐", 60],
  ["漢堡", "🍔", "早餐", 65],
  // --- 正餐 ---
  ["水餃", "🥟", "正餐", 80],
  ["鍋貼", "🥟", "小吃", 85],
  ["滷肉飯", "🍚", "正餐", 85],
  ["雞肉飯", "🍗", "正餐", 85],
  ["炒飯", "🥡", "正餐", 95],
  ["自助餐", "🍽️", "正餐", 120],
  ["排骨便當", "🍱", "正餐", 120],
  ["燒臘飯", "🦆", "正餐", 120],
  ["咖哩飯", "🍛", "正餐", 150],
  ["披薩", "🍕", "正餐", 220],
  ["牛肉麵", "🍜", "正餐", 230],
  ["義大利麵", "🍝", "正餐", 260],
  ["日式拉麵", "🍜", "正餐", 280],
  ["鐵板燒", "🥘", "正餐", 350],
  ["牛排", "🥩", "正餐", 350],
  ["麻辣火鍋", "🍲", "正餐", 400],
  ["熱炒", "🥬", "正餐", 400],
  ["燒肉", "🍖", "正餐", 800],
  ["無菜單料理", "🍣", "正餐", 1600],
  // --- 小吃 ---
  ["肉圓", "🧆", "小吃", 55],
  ["刈包", "🥙", "小吃", 60],
  ["蚵仔麵線", "🥣", "小吃", 70],
  ["大腸包小腸", "🌭", "小吃", 85],
  ["蚵仔煎", "🦪", "小吃", 85],
  ["臭豆腐", "🍢", "小吃", 85],
  ["雞排", "🍗", "小吃", 90],
  ["鹽酥雞", "🍤", "小吃", 100],
  ["滷味", "🍢", "小吃", 150],
  ["小籠包", "🥟", "小吃", 150],
  // --- 飲料甜點 ---
  ["甜甜圈", "🍩", "飲料甜點", 45],
  ["湯圓", "🍡", "飲料甜點", 50],
  ["地瓜圓", "🍠", "飲料甜點", 50],
  ["雞蛋糕", "🧁", "飲料甜點", 50],
  ["豆花", "🍮", "飲料甜點", 60],
  ["霜淇淋", "🍦", "飲料甜點", 60],
  ["咖啡", "☕", "飲料甜點", 85],
  ["珍珠奶茶", "🧋", "飲料甜點", 85],
  ["鬆餅", "🧇", "飲料甜點", 120],
  ["芒果冰", "🍧", "飲料甜點", 120],
];

// 篩選按鈕的類別（最後一個是使用者自己新增的口袋名單）
const CATEGORIES = ["早餐", "正餐", "小吃", "飲料甜點", "我的名單"];
const CUSTOM_CATEGORY = "我的名單";

// 預算按鈕：[顯示文字, 價格下限, 價格上限]（新台幣元）
// 價格要「大於下限、小於等於上限」才會出現；上限 0 代表沒有上限
const BUDGETS = [
  ["不限", 0, 0],
  ["$ 平價（100 內）", 0, 100],
  ["$$ 小奢（100～300）", 100, 300],
  ["$$$ 大餐（300 以上）", 300, 0],
];

// 條件標籤：[代號, 按鈕文字, 判斷函式]
// 判斷函式回傳 true 代表「這道食物可以留下」；標籤亮起來時才會套用
// 做法很省力：不用幫每個食物貼標籤，直接看名字有沒有出現關鍵字
const hasWord = (name, words) => words.some((w) => name.includes(w));

// 外送方便的食物（名字要跟 FOODS 裡的一模一樣，想增減直接改這裡）
const DELIVERY = [
  "蛋餅", "漢堡", "三明治", "炒飯", "滷肉飯", "雞肉飯", "水餃", "排骨便當", "燒臘飯",
  "咖哩飯", "披薩", "牛肉麵", "義大利麵", "日式拉麵", "麻辣火鍋", "熱炒",
  "鍋貼", "雞排", "鹽酥雞", "滷味", "小籠包", "豆花", "咖啡", "珍珠奶茶", "鬆餅", "芒果冰",
];

const RULES = [
  ["noBeef", "🚫 不吃牛", (name) => !hasWord(name, ["牛"])],
  ["noNoodle", "🚫 不吃麵", (name) => !hasWord(name, ["麵"])],
  ["noSpicy", "🚫 不吃辣", (name) => !hasWord(name, ["辣"])],
  ["noSeafood", "🚫 不吃海鮮", (name) => !hasWord(name, ["蚵", "海鮮"])],
  ["delivery", "🛵 外送方便", (name) => DELIVERY.includes(name)],
];

// 情境主題包：[按鈕文字, 要勾選的類別, 預算編號, 是否只要外送方便]
// 預算編號對應上面的 BUDGETS：0 = 不限、1 = 平價、2 = 小奢、3 = 大餐
const ALL = ["早餐", "正餐", "小吃", "飲料甜點", CUSTOM_CATEGORY];
const PACKS = [
  ["💰 月底省錢", ALL, 1, false],
  ["🌙 宵夜時間", ["小吃", "飲料甜點", CUSTOM_CATEGORY], 0, false],
  ["🛵 懶得走遠", ALL, 0, true],
  ["🎉 犒賞自己", ["正餐", CUSTOM_CATEGORY], 3, false],
];

// 轉盤扇形與彩帶共用的「全色系水彩調色盤」（跳色排列，每格分明且柔和不刺眼）
const COLORS = [
  "#d4828f", // 1. 乾燥玫瑰紅
  "#7da8c3", // 2. 晴空水彩藍
  "#dfb46b", // 3. 暖陽藤黃
  "#9e84b8", // 4. 霧光紫藤
  "#7eb59b", // 5. 鼠尾草水綠
  "#df9578", // 6. 柔珊瑚蜜桃
  "#78b3b8", // 7. 湖水青藍
  "#c98cb3", // 8. 薔薇粉紫
];



// 加碼任務：抽中食物後隨機顯示一則
const QUESTS = [
  "配一杯無糖茶，替身體減點負擔",
  "吃完散步十分鐘，算是運動",
  "拍張照傳給朋友，邀他下次一起",
  "點大份的，今天值得",
  "吃之前先說聲謝謝",
  "約個朋友一起吃，更好吃",
  "最後一口留給最愛的配料",
  "吃飯時不看手機，專心享用",
];

// 飯糰小精靈的台詞，依情境分類
const SPEECH = {
  idle: [                                   // 剛開啟網頁時
    "我是飯糰小精靈，今天由我來幫你決定！",
    "肚子餓了嗎？按 GO 交給命運吧～",
    "選擇困難沒關係，我來扛！",
    "要不要先篩選一下類別？",
  ],
  spin: [                                   // 轉盤轉動中
    "咕嚕咕嚕⋯⋯",
    "轉啊轉～要停在哪呢？",
    "我快暈了！",
    "命運之輪啟動！",
  ],
  byCategory: {                             // 抽中後，依食物類別回應
    早餐: "一日之計在於晨！",
    正餐: "吃得好才有力氣！",
    小吃: "夜市魂覺醒！",
    飲料甜點: "甜點是另一個胃的！",
    我的名單: "你的口袋名單果然有料～",
  },
  rejected: [                               // 按「不要這個」之後
    "好吧，我們再轉一次～",
    "你的口味真挑！",
    "再轉再轉！",
  ],
  tooPicky: "再排除下去，就要餓肚子囉！",   // 排除超過 3 個時
};

// 小精靈四種表情（SVG 圖形內容，會寫進臉上的 #fc 群組）
const FACES = {
  idle:  '<circle cx="30" cy="38" r="3" fill="#4a423b"/><circle cx="50" cy="38" r="3" fill="#4a423b"/><path d="M33 47 Q40 54 47 47"/>',
  spin:  '<path d="M26 34 L34 38 L26 42"/><path d="M54 34 L46 38 L54 42"/><circle cx="40" cy="50" r="4"/>',
  happy: '<path d="M26 40 Q30 33 34 40"/><path d="M46 40 Q50 33 54 40"/><path d="M31 46 Q40 60 49 46Z" fill="#c98a82"/>',
  sad:   '<circle cx="30" cy="38" r="3" fill="#4a423b"/><circle cx="50" cy="38" r="3" fill="#4a423b"/><path d="M33 52 Q40 45 47 52"/><path d="M26 44 Q24 50 26 52" stroke="#7f9bad"/>',
};


/* ==========================================================================
 *  2. 小工具
 * ========================================================================== */

// 用 id 取得網頁元素（縮短 document.getElementById）
const $ = (id) => document.getElementById(id);

// 從陣列隨機取一項
const pick = (array) => array[Math.floor(Math.random() * array.length)];

// 把文字中的特殊符號轉成安全格式，避免使用者輸入的內容被當成 HTML 執行（防 XSS）
const escapeHtml = (text) =>
  String(text).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);

// 依名稱找食物資料；找不到就當成使用者自訂的項目（用 🍽️ 當圖示）
const getFood = (name) =>
  FOODS.find((food) => food[0] === name) || [name, "🍽️", CUSTOM_CATEGORY, 0];


/* ==========================================================================
 *  3. 畫面元素：把要操作的網頁元素集中在這裡，後面程式就能用有意義的名字
 * ========================================================================== */

const ui = {
  face: $("face"),             // 小精靈整個圖
  faceParts: $("fc"),          // 小精靈臉上的五官（換表情就是換這裡）
  speech: $("say"),            // 小精靈的對話框
  categoryBox: $("cats"),      // 類別按鈕區
  budgetBox: $("prices"),      // 預算按鈕區
  packBox: $("packs"),         // 情境主題包按鈕區
  ruleBox: $("rules"),         // 條件標籤按鈕區（不吃牛、外送方便…）
  canvas: $("c"),              // 轉盤畫布
  goButton: $("go"),           // 中央 GO 按鈕
  countText: $("cnt"),         // 「符合條件 N 項」提示
  soundButton: $("sound"),       // 音效開關
  musicButton: $("music"),     // 背景音樂開關
  themeButton: $("theme"),     // 亮暗主題切換
  bgm: $("bgm"),               // 背景音樂
  nameInput: $("nm"),          // 新增名單的輸入框
  addButton: $("add"),         // 加入按鈕
  customBox: $("mine"),        // 自訂名單顯示區
  excludedBox: $("exc"),       // 已排除顯示區
  statText: $("stat"),         // 命運統計文字
  favoriteList: $("fav"),      // 收藏清單
  historyList: $("hist"),      // 最近抽到清單
  confettiCanvas: $("fx"),     // 彩帶畫布
  // --- 結果彈窗 ---
  overlay: $("ov"),            // 彈窗遮罩
  resultEmoji: $("mE"),        // 大表情符號
  resultName: $("mN"),         // 食物名稱
  resultInfo: $("mC"),         // 類別與價位
  resultStars: $("mS"),        // 幸運指數
  resultQuest: $("mQ"),        // 加碼任務
  mapLink: $("mp"),            // 找附近店家
  rejectButton: $("mx"),       // 不要這個
  favoriteButton: $("mf"),     // 收藏
  closeButton: $("mc"),        // 關閉
};


/* ==========================================================================
 *  4. 狀態與儲存：程式「記住」的資料
 * ========================================================================== */

let customFoods = [];                          // 使用者新增的口袋名單（只存名稱）
let drawHistory = [];                          // 最近抽到的紀錄：[名稱, 時間]
let favorites = [];                            // 收藏的名稱
let drawCounts = {};                           // 各食物被抽到的次數：{ 名稱: 次數 }
let isMuted = false;                           // 是否靜音

let selectedCategories = new Set(CATEGORIES);  // 目前勾選的類別
let budget = BUDGETS[0];                       // 目前選的預算（預設不限）
let excluded = new Set();                      // 按過「不要這個」的食物（會記住）
let activeRules = new Set();                   // 目前亮著的條件標籤（會記住）
let wheelItems = [];                           // 目前放在轉盤上的食物名稱
let currentFood = null;                        // 最近一次抽中的食物

let rotation = 0;                              // 轉盤目前的旋轉角度（弧度）
let isSpinning = false;                        // 是否正在轉動
let bulbPhase = 0;                             // 外框燈泡閃爍狀態（0 或 1）

// 網頁開啟時，從瀏覽器的 localStorage 讀回上次的資料；讀取失敗就沿用預設值
function loadData() {
  try {
    customFoods = JSON.parse(localStorage.getItem("w3c") || "[]");
    drawHistory = JSON.parse(localStorage.getItem("w3h") || "[]");
    favorites = JSON.parse(localStorage.getItem("w3f") || "[]");
    drawCounts = JSON.parse(localStorage.getItem("w3n") || "{}");
    isMuted = localStorage.getItem("w3m") === "1";
    excluded = new Set(JSON.parse(localStorage.getItem("w3x") || "[]"));
    activeRules = new Set(JSON.parse(localStorage.getItem("w3r") || "[]"));
  } catch (e) {}
}

// 把資料存進 localStorage，重新整理網頁後也不會消失
function saveData() {
  try {
    localStorage.setItem("w3c", JSON.stringify(customFoods));
    localStorage.setItem("w3h", JSON.stringify(drawHistory));
    localStorage.setItem("w3f", JSON.stringify(favorites));
    localStorage.setItem("w3n", JSON.stringify(drawCounts));
    localStorage.setItem("w3m", isMuted ? "1" : "0");
    localStorage.setItem("w3x", JSON.stringify([...excluded]));
    localStorage.setItem("w3r", JSON.stringify([...activeRules]));
  } catch (e) {}
}


/* ==========================================================================
 *  5. 小精靈：換表情、說話、做動作
 * ========================================================================== */

// mood：表情名稱（idle / spin / happy / sad）｜text：要說的話｜animation：動作（wob 搖晃 / hop 跳起）
function setMood(mood, text, animation) {
  ui.faceParts.innerHTML = FACES[mood];
  if (text) ui.speech.textContent = text;

  // 先移除舊動畫，再強制瀏覽器重新計算版面，動畫才能「重新播放」
  ui.face.classList.remove("wob", "hop");
  if (animation) {
    void ui.face.getBoundingClientRect();
    ui.face.classList.add(animation);
  }
}


/* ==========================================================================
 *  6. 音效：用 Web Audio API 即時產生聲音，不需要任何音檔
 * ========================================================================== */

let audioCtx; // 音訊系統，第一次播放時才建立

// frequency：音高（Hz）｜duration：持續秒數｜volume：音量
function playTone(frequency, duration, volume) {
  if (isMuted) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator(); // 負責發出聲音
    const gain = audioCtx.createGain();             // 負責控制音量
    oscillator.type = "triangle";
    oscillator.frequency.value = frequency;
    gain.gain.value = volume;
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration); // 音量漸漸變小
    oscillator.connect(gain);
    gain.connect(audioCtx.destination);
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + duration);
  } catch (e) {}
}

/* ==========================================================================
 *  7. 篩選與內容：決定「轉盤上放哪些食物」
 * ========================================================================== */

// 產生「類別」與「預算」兩排按鈕；點擊後更新條件並重建轉盤
function renderFilters() {
  // 情境主題包：一鍵設好類別與預算；目前條件剛好相符的會亮起來
  ui.packBox.innerHTML = "";
  PACKS.forEach(([name, categories, budgetIndex, delivery]) => {
    const button = document.createElement("button");
    const active =
      budget === BUDGETS[budgetIndex] &&
      categories.length === selectedCategories.size &&
      categories.every((c) => selectedCategories.has(c)) &&
      activeRules.has("delivery") === delivery;
    button.className = "chip" + (active ? " on" : "");
    button.textContent = name;
    button.onclick = () => {
      if (isSpinning) return; // 轉動中不能換條件
      selectedCategories = new Set(categories);
      budget = BUDGETS[budgetIndex];
      delivery ? activeRules.add("delivery") : activeRules.delete("delivery"); // 其他「不吃…」標籤不受影響
      saveData();
      renderFilters();
      rebuildWheel();
      setMood("idle", "已切換成「" + name + "」！");
    };
    ui.packBox.appendChild(button);
  });
  ui.categoryBox.innerHTML = "";
  CATEGORIES.forEach((category) => {
    const button = document.createElement("button");
    button.className = "chip" + (selectedCategories.has(category) ? " on" : "");
    button.textContent = category;
    button.onclick = () => {
      // 已選就取消，沒選就加入（可複選）
      selectedCategories.has(category)
        ? selectedCategories.delete(category)
        : selectedCategories.add(category);
      renderFilters();
      rebuildWheel();
    };
    ui.categoryBox.appendChild(button);
  });

    ui.budgetBox.innerHTML = "";
  BUDGETS.forEach((item) => {
    const button = document.createElement("button");
    button.className = "chip" + (budget === item ? " on" : "");
    button.textContent = item[0];
    button.onclick = () => {
      budget = item; // 預算只能單選
      renderFilters();
      rebuildWheel();
    };
    ui.budgetBox.appendChild(button);
  });

  // 條件標籤：可以多選，亮著就套用，選擇會被記住
  ui.ruleBox.innerHTML = "";
  RULES.forEach(([id, label]) => {
    const button = document.createElement("button");
    button.className = "chip" + (activeRules.has(id) ? " on" : "");
    button.textContent = label;
    button.onclick = () => {
      if (isSpinning) return;
      activeRules.has(id) ? activeRules.delete(id) : activeRules.add(id);
      saveData();
      renderFilters();
      rebuildWheel();
    };
    ui.ruleBox.appendChild(button);
  });
}

// 依目前條件（已選類別、預算、沒被排除）找出所有可以抽的食物名稱
function getAvailableFoods() {
  const customList = customFoods.map((name) => [name, "🍽️", CUSTOM_CATEGORY, 0]);
  return FOODS.concat(customList)
      .filter(([name, , category, price]) => {
      const [, min, max] = budget;
      const categoryOk = selectedCategories.has(category);
      const budgetOk = price === 0 || (price > min && (!max || price <= max)); // 自訂項目價格為 0，不受預算限制
      const notExcluded = !excluded.has(name);
      const rulesOk = RULES.every(([id, , pass]) => !activeRules.has(id) || pass(name)); // 亮著的條件都要通過
      return categoryOk && budgetOk && notExcluded && rulesOk;
    })
    .map((food) => food[0]);
}

// 重新洗牌，從可抽的食物中取最多 10 項放上轉盤，並更新提示文字與按鈕
function rebuildWheel() {
  const available = getAvailableFoods().sort(() => Math.random() - 0.5); // 隨機打亂
  wheelItems = available.slice(0, 10);

  ui.countText.textContent = available.length
    ? `符合條件 ${available.length} 項，轉盤顯示 ${wheelItems.length} 項`
    : "沒有符合的選項，請調整篩選";
  ui.goButton.disabled = !available.length || isSpinning;

  drawWheel();
  renderLists();
}


/* ==========================================================================
 *  8. 繪製轉盤：用 Canvas（畫布）一筆一筆畫出來
 * ========================================================================== */

const ctx = ui.canvas.getContext("2d"); // 取得繪圖工具

function drawWheel() {
  const size = ui.canvas.clientWidth || 340;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (ui.canvas.width !== Math.round(size * dpr)) {
    ui.canvas.width = Math.round(size * dpr);
    ui.canvas.height = Math.round(size * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, size, size);

  const center = size / 2;
  const radius = size / 2 - 20;
  const count = wheelItems.length || 1;
  const slice = (2 * Math.PI) / count;

  // (1) 外框：適中明度的粉紫水彩漸層（粉霧櫻花 → 清透紫羅蘭 → 淡藕粉）
  const rimGradient = ctx.createLinearGradient(0, 0, size, size);
  rimGradient.addColorStop(0, "#f2d5e2");   // 粉霧櫻花（柔和不死白）
  rimGradient.addColorStop(0.5, "#cfb4e3"); // 清透紫羅蘭（明顯但不厚重）
  rimGradient.addColorStop(1, "#ebd0dc");   // 淡藕粉
  ctx.beginPath();
  ctx.arc(center, center, size / 2 - 2, 0, 7);
  ctx.fillStyle = rimGradient;
  ctx.fill();

  // 加上一圈極淡的煙燻紫水彩外邊線，維持輪廓清晰
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(108, 86, 123, 0.24)";
  ctx.stroke();

  // (2) 外框上的 24 顆水彩圓點燈泡（亮紙白與柔煙燻紫交錯）
  for (let i = 0; i < 24; i++) {
    const angle = (i * Math.PI) / 12;
    ctx.beginPath();
    ctx.arc(
      center + Math.cos(angle) * (size / 2 - 11),
      center + Math.sin(angle) * (size / 2 - 11),
      3.4, 0, 7
    );
    ctx.fillStyle = (i + bulbPhase) % 2 ? "#fffafc" : "#866d96";
    ctx.fill();
  }

  // (3) 逐格畫扇形與文字
  for (let i = 0; i < count; i++) {
    let color = COLORS[i % 8];
    if (i === count - 1 && count % 8 === 1) color = "#d6b4b8"; // 9 格防撞色

    ctx.beginPath();
    ctx.moveTo(center, center);
    ctx.arc(center, center, radius, rotation + i * slice, rotation + (i + 1) * slice);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = "rgba(250, 247, 248, 0.78)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    if (!wheelItems[i]) continue;

    const food = getFood(wheelItems[i]);
    let label = food[0];
    if (label.length > 6) label = label.slice(0, 5) + "…";

    const hubEdge = size * 0.115 + 12;
    const emojiSize = size * 0.065;
    const emojiX = radius - size * 0.025;
    const textRight = emojiX - emojiSize - 6;
    const maxTextWidth = Math.max(textRight - hubEdge, 20);

    ctx.save();
    ctx.translate(center, center);
    ctx.rotate(rotation + (i + 0.5) * slice);
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";

    let fontSize = size * 0.05;
    ctx.font = "600 " + fontSize + "px 'Cormorant Garamond', Georgia, 'Songti SC', serif";
    const textWidth = ctx.measureText(label).width;
    if (textWidth > maxTextWidth) {
      fontSize = fontSize * (maxTextWidth / textWidth);
      ctx.font = "600 " + fontSize + "px 'Cormorant Garamond', Georgia, 'Songti SC', serif";
    }

    ctx.fillStyle = "#faf7f8";
    ctx.shadowColor = "rgba(108, 86, 123, 0.45)"; // 煙燻紫藤柔陰影
    ctx.shadowBlur = 4;
    ctx.fillText(label, textRight, 0);
    ctx.shadowBlur = 0;
    ctx.font = emojiSize + "px sans-serif";
    ctx.fillText(food[1], emojiX, 0);
    ctx.restore();
  }

  // (4) 扇形外圍的極細粉紫水彩線
  ctx.beginPath();
  ctx.arc(center, center, radius, 0, 7);
  ctx.strokeStyle = "rgba(108, 86, 123, 0.35)";
  ctx.lineWidth = 2;
  ctx.stroke();
}

// 轉盤閒置時，每 0.7 秒切換一次燈泡亮暗
setInterval(() => {
  if (!isSpinning) {
    bulbPhase ^= 1; // 在 0 和 1 之間切換
    drawWheel();
  }
}, 700);

// 視窗大小改變時重畫，轉盤才會跟著縮放
window.addEventListener("resize", drawWheel);


/* ==========================================================================
 *  9. 轉動轉盤：按 GO 之後發生的事
 * ========================================================================== */

function spin() {
  if (isSpinning || !wheelItems.length) return; // 轉動中或沒選項時不能按
  isSpinning = true;
  ui.goButton.disabled = true;
  setMood("spin", pick(SPEECH.spin), "wob");

  const count = wheelItems.length;
  const slice = (2 * Math.PI) / count;
  const startRotation = rotation;
  // 總共要轉的角度：5~8 圈再加一點隨機角度，所以每次停的位置都不一樣
  const totalRotation = Math.PI * 2 * (5 + Math.random() * 3) + Math.random() * 6.28;
  const startTime = performance.now();
  const DURATION = 5200; // 動畫總長（毫秒）
  let lastIndex = -1;
  let index = 0;

  // 動畫迴圈：每一個畫面更新都會呼叫一次，直到時間到
  function animate(now) {
    const progress = Math.min(1, (now - startTime) / DURATION); // 進度 0~1
    const eased = 1 - Math.pow(1 - progress, 4);                // 減速曲線：一開始快、越來越慢
    rotation = startRotation + totalRotation * eased;
    bulbPhase = Math.floor(now / 90) % 2;                       // 轉動時燈泡閃得更快
    drawWheel();

    // 指針在正上方（-90°），換算目前停在第幾格
    const pointerAngle = (((-Math.PI / 2 - rotation) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    index = Math.floor(pointerAngle / slice);

    // 指針跨到新的一格就發出一聲「滴答」
    if (index !== lastIndex) {
      lastIndex = index;
      playTone(650 + Math.random() * 120, 0.06, 0.08);
    }

    if (progress < 1) return requestAnimationFrame(animate); // 還沒結束，繼續下一幀

    // 動畫結束
    isSpinning = false;
    ui.goButton.disabled = false;
    showResult(wheelItems[index % count]);
  }
  animate(startTime);
}


/* ==========================================================================
 *  10. 抽中結果：彈窗、統計、收藏、排除
 * ========================================================================== */

function showResult(name) {
  currentFood = name;
  const food = getFood(name); // [名稱, 表情, 類別, 價位]

  // 記錄這次結果：加進最近紀錄（最多留 6 筆）並累計次數
  const time = new Date().toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" });
  drawHistory.unshift([name, time]);
  drawHistory = drawHistory.slice(0, 6);
  drawCounts[name] = (drawCounts[name] || 0) + 1;
  saveData();
  renderLists();

  // 填入彈窗內容
  const stars = 3 + Math.floor(Math.random() * 3); // 幸運指數 3~5 顆星
  ui.resultEmoji.textContent = food[1];
  ui.resultName.textContent = name;
  ui.resultInfo.textContent =
    food[2] === CUSTOM_CATEGORY ? "我的口袋名單" : food[2] + (food[3] ? "・約 NT$" + food[3] : "");
  ui.resultStars.textContent = "★".repeat(stars) + "☆".repeat(5 - stars);
  ui.resultQuest.textContent = "🎯 加碼任務：" + pick(QUESTS);
  ui.mapLink.href = "https://www.google.com/maps/search/" + encodeURIComponent(name); // 開 Google 地圖搜尋
  ui.overlay.classList.add("on"); // 顯示彈窗

  // 勝利音效（四個音依序播放）、手機震動、小精靈開心、彩帶
  [523, 659, 784, 1047].forEach((freq, i) => setTimeout(() => playTone(freq, 0.25, 0.12), i * 110));
  try {
    navigator.vibrate && navigator.vibrate(120);
  } catch (e) {}
  setMood("happy", SPEECH.byCategory[food[2]] || "決定了！", "hop");
  launchConfetti();
}

// 關閉彈窗（按關閉鈕，或點彈窗外的暗色區域）
function closeResult() {
  ui.overlay.classList.remove("on");
}
ui.closeButton.onclick = closeResult;
ui.overlay.onclick = (event) => {
  if (event.target === ui.overlay) closeResult();
};

// 「不要這個」：加入排除清單，重新洗牌，小精靈難過
ui.rejectButton.onclick = () => {
  excluded.add(currentFood);
  saveData(); // 記住排除清單
  closeResult();
  rebuildWheel();
  setMood("sad", excluded.size >= 3 ? SPEECH.tooPicky : pick(SPEECH.rejected));
};

// 「收藏」：加進收藏清單（最多 8 筆），按鈕短暫顯示「已收藏」
ui.favoriteButton.onclick = () => {
  if (!favorites.includes(currentFood)) favorites.unshift(currentFood);
  favorites = favorites.slice(0, 8);
  saveData();
  renderLists();
  ui.favoriteButton.textContent = "✅ 已收藏";
  setTimeout(() => (ui.favoriteButton.textContent = "⭐ 收藏"), 1200);
};


/* ==========================================================================
 *  11. 彩帶特效：蓋滿整個畫面的小方塊粒子動畫
 * ========================================================================== */

function launchConfetti() {
  const canvas = ui.confettiCanvas;
  const c = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  // 建立 110 個粒子，從畫面中央偏上往四面八方噴出
  const particles = Array.from({ length: 110 }, () => ({
    x: window.innerWidth / 2,
    y: window.innerHeight * 0.45,
    vx: (Math.random() - 0.5) * 14,     // 水平速度（左右隨機）
    vy: -Math.random() * 14 - 4,        // 垂直速度（向上噴）
    size: Math.random() * 6 + 3,
    color: COLORS[Math.floor(Math.random() * 8)],
    angle: Math.random() * 6,           // 旋轉角度
  }));

  let frame = 0;
  function animate() {
    c.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.35;   // 重力：往上的速度越來越小，之後往下掉
      p.angle += 0.2; // 邊掉邊旋轉
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.angle);
      c.fillStyle = p.color;
      c.fillRect(-p.size, -p.size / 2, p.size * 2, p.size);
      c.restore();
    });
    if (++frame < 130) requestAnimationFrame(animate); // 約 2 秒後結束
    else c.clearRect(0, 0, canvas.width, canvas.height);
  }
  animate();
}


/* ==========================================================================
 *  12. 名單與統計：畫面上各個清單的更新
 * ========================================================================== */

// 新增口袋名單：加入後自動勾選「我的名單」類別並重建轉盤
function addCustomFood() {
  const name = ui.nameInput.value.trim();
  if (!name) return;
  if (!customFoods.includes(name)) customFoods.push(name);
  selectedCategories.add(CUSTOM_CATEGORY);
  ui.nameInput.value = "";
  saveData();
  renderFilters();
  rebuildWheel();
  setMood("happy", "收下了！「" + name + "」加進口袋名單", "hop");
}
ui.addButton.onclick = addCustomFood;
ui.nameInput.onkeydown = (event) => {
  if (event.key === "Enter") addCustomFood(); // 按 Enter 也能送出
};

// 自訂名單：每項後面有 × 可以刪除
function renderCustomList() {
  ui.customBox.innerHTML = customFoods.length
    ? customFoods
        .map((name, i) => `<span class="tag">${escapeHtml(name)}<button data-i="${i}" aria-label="刪除">×</button></span>`)
        .join("")
    : '<span class="mute" style="font-size:.85rem">還沒有自訂項目</span>';

  ui.customBox.querySelectorAll("button").forEach((button) => {
    button.onclick = () => {
      customFoods.splice(+button.dataset.i, 1); // 依位置刪除
      saveData();
      rebuildWheel();
    };
  });
}

// 已排除：每項後面有 ↺ 可以恢復
function renderExcludedList() {
  ui.excludedBox.innerHTML = excluded.size
    ? [...excluded]
        .map((name) => `<span class="tag">${escapeHtml(name)}<button data-n="${escapeHtml(name)}" aria-label="恢復">↺</button></span>`)
        .join("")
    : '<span class="mute" style="font-size:.85rem">無</span>';

  ui.excludedBox.querySelectorAll("button").forEach((button) => {
    button.onclick = () => {
      excluded.delete(button.dataset.n);
      saveData();
      rebuildWheel();
    };
  });
}

// 命運統計：總抽選次數與最常抽到的食物
function renderStats() {
  const top = Object.entries(drawCounts).sort((a, b) => b[1] - a[1])[0]; // 次數最多的一筆
  const total = Object.values(drawCounts).reduce((sum, n) => sum + n, 0);
  ui.statText.textContent = top
    ? `共抽了 ${total} 次，最常抽到「${top[0]}」（${top[1]} 次）`
    : "還沒抽過，快去轉轉看！";
}

// 收藏清單
function renderFavorites() {
  ui.favoriteList.innerHTML = favorites.length
    ? favorites.map((name) => `<li><span>${getFood(name)[1]} ${escapeHtml(name)}</span></li>`).join("")
    : '<li class="mute">還沒有收藏</li>';
}

// 最近抽到的紀錄（含時間）
function renderHistory() {
  ui.historyList.innerHTML = drawHistory.length
    ? drawHistory
        .map(([name, time]) => `<li><span>${getFood(name)[1]} ${escapeHtml(name)}</span><span class="mute">${time}</span></li>`)
        .join("")
    : '<li class="mute">還沒有紀錄</li>';
}

// 一次更新所有清單
function renderLists() {
  renderCustomList();
  renderExcludedList();
  renderStats();
  renderFavorites();
  renderHistory();
}


/* ==========================================================================
 *  13. 啟動：網頁載入完成後要做的事
 * ========================================================================== */

// 音效開關按鈕
ui.soundButton.onclick = () => {
  isMuted = !isMuted;
  ui.soundButton.textContent = isMuted ? "🔇" : "🔊";
  saveData();
};

// 背景音樂：網頁開啟自動播放（若被瀏覽器阻擋，則在使用者第一次點擊網頁時自動開始）
ui.bgm.volume = 0.4;
ui.bgm.loop = true; // 循環播放
let userStoppedBgm = false; // 記錄使用者是否手動按了「關掉音樂」

function autoStartBgm() {
  if (userStoppedBgm || !ui.bgm.paused) return;
  ui.bgm.play().then(() => {
    ui.musicButton.textContent = "🎵"; // 播放中顯示音符（代表可點擊關閉）
    ui.musicButton.title = "關掉音樂";
    ui.musicButton.classList.add("playing");
  }).catch(() => {
    // 若瀏覽器擋住自動播放，等使用者在畫面隨便點一下就立刻自動播放
    document.addEventListener("pointerdown", autoStartBgm, { once: true });
  });
}

// 網頁一載入就嘗試直接播放
autoStartBgm();

// 關掉音樂 / 重新開啟音樂按鈕
ui.musicButton.onclick = (e) => {
  e.stopPropagation(); // 避免觸發上面的全頁點擊監聽
  if (!ui.bgm.paused) {
    // 目前正在播放 -> 關掉音樂
    userStoppedBgm = true;
    ui.bgm.pause();
    ui.musicButton.textContent = "🚫"; // 或改成 "🔇" / "🎵" 依你喜好
    ui.musicButton.title = "開啟音樂";
    ui.musicButton.classList.remove("playing");
  } else {
    // 目前已關閉 -> 重新開啟音樂
    userStoppedBgm = false;
    ui.bgm.play().then(() => {
      ui.musicButton.textContent = "🎵";
      ui.musicButton.title = "關掉音樂";
      ui.musicButton.classList.add("playing");
    }).catch(() => {
      ui.speech.textContent = "找不到音樂檔 City Sync BGM.mp3，請確認檔案放在同一個資料夾";
    });
  }
};

// 亮暗主題切換：沒按過就跟著系統設定，按過之後會記住你的選擇
const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
const isDarkNow = () => {
  const chosen = document.documentElement.dataset.theme; // CSS 靠 <html data-theme> 切換配色
  return chosen ? chosen === "dark" : darkQuery.matches;
};
const updateThemeIcon = () => {
  ui.themeButton.textContent = isDarkNow() ? "☀️" : "🌙"; // 深色時顯示太陽，淺色時顯示月亮
};
ui.themeButton.onclick = () => {
  const next = isDarkNow() ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem("w3t", next); } catch (e) {}
  updateThemeIcon();
};
try {
  const saved = localStorage.getItem("w3t");
  if (saved === "light" || saved === "dark") document.documentElement.dataset.theme = saved;
} catch (e) {}
updateThemeIcon();
darkQuery.addEventListener("change", updateThemeIcon); // 系統主題改變時，圖示也跟著換

ui.goButton.onclick = spin; // GO 按鈕開始轉動

loadData();                                            // 1. 讀回上次的資料
ui.soundButton.textContent = isMuted ? "🔇" : "🔊";   // 2. 還原音效圖示
renderFilters();                                       // 3. 畫出篩選按鈕
rebuildWheel();                                        // 4. 建立轉盤與清單
setMood("idle", pick(SPEECH.idle));                    // 5. 小精靈打招呼

/* ===== 自動對戰：小精靈當裁判 ===== */
const duelBox = $("duel");
let battleTimer;

$("md").onclick = () => {
  const others = wheelItems.filter((name) => name !== currentFood);
  if (!others.length) return;
  const fighters = [currentFood, pick(others)].map((name) => ({ name, hp: 100 }));
  $("md").disabled = true;
  // 擂台：兩個大圖示左右對峙
  duelBox.innerHTML =
    '<div style="display:flex;justify-content:space-between">' +
    fighters.map((f) => '<div class="fighter" style="width:44%;position:relative">' +
      '<div class="big">' + getFood(f.name)[1] + "</div>" + escapeHtml(f.name) +
      '<progress max="100" value="100" style="width:100%"></progress>' +
      '<b style="position:absolute;top:0;left:0;right:0;font-size:1.6rem;color:#e5383b;opacity:0"></b></div>').join("") +
    "</div><p>預備……開打！</p>";
  const rows = duelBox.querySelectorAll(".fighter");
  const log = duelBox.querySelector("p");
  duelBox.scrollIntoView({ block: "nearest" });
  setMood("spin", "我來當裁判！", "wob");

  // 每 0.9 秒打一回合
  battleTimer = setInterval(() => {
    const a = Math.random() < 0.5 ? 0 : 1; // 攻擊方
    const b = 1 - a;
    const critical = Math.random() < 0.2; // 兩成機率爆擊
    const damage = (critical ? 40 : 15) + Math.floor(Math.random() * 11);
    const dir = a === 0 ? 1 : -1;

    // 攻擊方衝過去再彈回來
    rows[a].querySelector(".big").animate(
      [{ transform: "none" }, { transform: `translateX(${dir * 90}px) rotate(${dir * 25}deg) scale(1.3)` }, { transform: "none" }],
      { duration: 350, easing: "ease-in" }
    );

    // 撞到的瞬間：扣血、晃動、跳出傷害數字
    setTimeout(() => {
      if (!rows[b].isConnected) return; // 已經關掉就不做
      fighters[b].hp = Math.max(0, fighters[b].hp - damage);
      rows[b].querySelector("progress").value = fighters[b].hp;
      rows[b].animate(
        [0, 12, -12, 8, -8, 0].map((x) => ({ transform: `translateX(${critical ? x * 2 : x}px)` })),
        { duration: 300 }
      );
      const number = rows[b].querySelector("b");
      number.textContent = (critical ? "💥爆擊 -" : "-") + damage;
      number.animate(
        [{ opacity: 1, transform: "translateY(20px)" }, { opacity: 0, transform: "translateY(-25px)" }],
        { duration: 700 }
      );
      log.textContent = fighters[a].name + (critical ? " 使出全力一撞！" : " 撞了 " + fighters[b].name + "！");
      playTone(critical ? 120 : 220, critical ? 0.3 : 0.12, 0.2);
      try { navigator.vibrate && navigator.vibrate(critical ? 150 : 40); } catch (e) {}
      if (fighters[b].hp === 0) {
        clearInterval(battleTimer);
        rows[b].querySelector(".big").textContent = "😵";
        setTimeout(() => rows[b].isConnected && endBattle(fighters[a].name), 500);
      }
    }, 170);
  }, 900);
};

function endBattle(name) {
  clearInterval(battleTimer);
  $("md").disabled = false;
  const food = getFood(name);
  currentFood = name; // 之後的收藏、不要這個，都以贏家為準
  ui.resultEmoji.textContent = food[1];
  ui.resultName.textContent = name;
  ui.resultInfo.textContent =
    food[2] === CUSTOM_CATEGORY ? "我的口袋名單" : food[2] + (food[3] ? "・約 NT$" + food[3] : "");
  ui.mapLink.href = "https://www.google.com/maps/search/" + encodeURIComponent(name);
  duelBox.querySelector("p").textContent = "🏆 " + name + " 獲勝！";
  setMood("happy", "勝負已定！", "hop");
  launchConfetti();
}

// 關閉彈窗時，停止對戰並清掉畫面
ui.overlay.addEventListener("click", (event) => {
  if (event.target === ui.overlay || ["mc", "mx"].includes(event.target.id)) {
    clearInterval(battleTimer);
    $("md").disabled = false;
    duelBox.innerHTML = "";
  }
});
