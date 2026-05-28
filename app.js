/* ==========================================================================
   ココ行こ！お城ガチャ - 旅の行き先決定トイ
   アプリケーション・ロジック (かわいいちびマスコット & 旅先決定)
   ========================================================================== */

// 1. お城データベース（かわいいちびキャラ ＆ 旅の情報）
const CASTLE_DATABASE = [
  {
    id: "himeji",
    name: "ひめじちゃん",
    fullName: "姫路城 (兵庫県)",
    subname: "世界遺産 / 白鷺城",
    rarity: "UR",
    image: "assets/himeji.png",
    quote: "「白鷺の妖精だよ！お城が真っ白で綺麗って褒められると、うれしくなっちゃうな〜♪一緒にお出かけしよっ！」",
    gourmet: "姫路おでん / 生姜醤油が絶品！",
    spot: "大天守最上階からの大パノラマ 🏯"
  },
  {
    id: "matsumoto",
    name: "まつもとくん",
    fullName: "松本城 (長野県)",
    subname: "現存最古 / 深志城",
    rarity: "SSR",
    image: "assets/matsumoto.png",
    quote: "「アルプスの山からヤッホー！黒漆塗りのカッコいいお洋服が自慢なんだ！お堀のスワンさんたちと仲良しだよ！」",
    gourmet: "信州そば / 地元名物・山賊焼き 🍗",
    spot: "水面に映る、北アルプスと逆さ天守 🏔"
  },
  {
    id: "matsue",
    name: "まつえちゃん",
    fullName: "松江城 (島根県)",
    subname: "千鳥城 / 実戦派",
    rarity: "SR",
    image: "assets/matsue.png",
    quote: "「雨の日もへっちゃらな黒い雨覆板の服を着てるの！天守の中には冷たいお水が湧く秘密の井戸があるんだよ！」",
    gourmet: "出雲そば / 宍道湖のしじみ汁 🥣",
    spot: "宍道湖に沈む夕日と天守のシルエット 🌅"
  },
  {
    id: "hikone",
    name: "ひこねちゃん",
    fullName: "彦根城 (滋賀県)",
    subname: "金亀城 / 華雅天守",
    rarity: "SR",
    image: "assets/hikone.png",
    quote: "「頭の兜についてるゴールドのツノがとってもおしゃれでしょ？琵琶湖を眺めるのが大好きなんだ〜！」",
    gourmet: "近江牛バーガー / ひこね丼 🍔",
    spot: "名勝「玄宮園」の池越しに見上げる天守 🌾"
  },
  {
    id: "inuyama",
    name: "いぬやまくん",
    fullName: "犬山城 (愛知県)",
    subname: "白帝城 / 最古様式",
    rarity: "R",
    image: "assets/inuyama.png",
    quote: "「木曽川の崖の上で、のんび〜り川を流れる小舟を眺めるのがお気に入りなんだ。みんなのお兄ちゃん的存在だよ！」",
    gourmet: "犬山名物・五平餅 / 味噌カツ 🍡",
    spot: "回廊から見下ろす木曽川のダイナミックな流れ 🌊"
  }
];

// 2. グローバル状態（State）
let state = {
  selectedDestinationId: null // 決定した旅先のID
};

// 3. Web Audio API による、かわいいポップ効果音合成
const soundEffects = {
  ctx: null,
  
  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  },

  // ぽよよんボタン音
  playCuteClick() {
    this.init();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now); // A4
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.15); // A5 (ぽよん)
    
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    
    osc.start(now);
    osc.stop(now + 0.18);
  },

  // ガチャクランク音（カチャリ）
  playCrank() {
    this.init();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.setValueAtTime(150, now + 0.05);
    
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    
    osc.start(now);
    osc.stop(now + 0.1);
  },

  // ガラガラシャッフル音
  playShuffle() {
    this.init();
    const now = this.ctx.currentTime;
    const duration = 0.8;
    
    // バブルっぽいポップ音を高速で鳴らす
    for (let i = 0; i < 6; i++) {
      const delay = i * 0.12;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.type = 'sine';
      const pitch = 400 + Math.random() * 400;
      osc.frequency.setValueAtTime(pitch, now + delay);
      osc.frequency.exponentialRampToValueAtTime(100, now + delay + 0.08);
      
      gain.gain.setValueAtTime(0.04, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.08);
      
      osc.start(now + delay);
      osc.stop(now + delay + 0.08);
    }
  },

  // カプセルコトッと落下音
  playDrop() {
    this.init();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.12);
    
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    
    osc.start(now);
    osc.stop(now + 0.15);
  },

  // ポヨヨン！きらーん！開封音
  playPop() {
    this.init();
    const now = this.ctx.currentTime;
    
    // ぽよよん！
    const osc1 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    osc1.connect(gain1);
    gain1.connect(this.ctx.destination);
    
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(329.63, now); // E4
    osc1.frequency.exponentialRampToValueAtTime(659.25, now + 0.2); // E5
    gain1.gain.setValueAtTime(0.12, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    
    osc1.start(now);
    osc1.stop(now + 0.35);
    
    // きらきら〜（高音コード）
    const pitches = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 (C major)
    pitches.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.type = 'sine';
      const delay = 0.1 + (idx * 0.06);
      osc.frequency.setValueAtTime(freq, now + delay);
      
      gain.gain.setValueAtTime(0.05, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.4);
      
      osc.start(now + delay);
      osc.stop(now + delay + 0.45);
    });
  }
};

// 4. アプリケーション初期化
document.addEventListener("DOMContentLoaded", () => {
  loadData();
  setupUI();
  setupGachaDome();
  setup3DCardInteractions();
});

// 5. ローカルストレージセーブ/ロード
function saveData() {
  localStorage.setItem("castle_travel_save", JSON.stringify(state));
}

function loadData() {
  const saved = localStorage.getItem("castle_travel_save");
  if (saved) {
    try {
      state = JSON.parse(saved);
    } catch (e) {
      console.error("セーブデータのロードに失敗しました", e);
    }
  }
  updateDestinationPanel();
}

// 6. 行き先決定パネルの表示更新
function updateDestinationPanel() {
  const display = document.getElementById("destination-display");
  const panel = document.getElementById("destination-panel");
  
  if (state.selectedDestinationId) {
    const castle = CASTLE_DATABASE.find(c => c.id === state.selectedDestinationId);
    if (castle) {
      display.innerHTML = `
        <div class="destination-chosen">
          <div class="dest-main-row">
            <img src="${castle.image}" alt="${castle.name}">
            <span>${castle.fullName.split(" (")[0]} に決定！🎒✨</span>
          </div>
          <div class="destination-info-compact">
            <span class="dest-gourmet-tag"><i class="fa-solid fa-utensils"></i> ${castle.gourmet.split(" / ")[0]}</span>
          </div>
        </div>
      `;
      // パネルに決定済みのワクワク感を出すため、ソフトなボーダーカラーのアニメーション
      panel.style.borderColor = "#20bf6b"; // みどり
      return;
    }
  }
  
  // 未決定の場合
  display.innerHTML = `
    <span class="dest-placeholder">
      <i class="fa-solid fa-map-pin pin-bounce"></i> ガチャを回して行き先を決めよう！
    </span>
  `;
  panel.style.borderColor = "#ff7675"; // ピンク
}

// 7. ガチャドームのカプセル初期配置（パステルカラー）
function setupGachaDome() {
  const dome = document.getElementById("capsules-area");
  dome.innerHTML = "";
  
  const colors = ["red", "gold", "blue", "purple", "green"];
  
  for (let i = 0; i < 24; i++) {
    const capsule = document.createElement("div");
    const color = colors[Math.floor(Math.random() * colors.length)];
    capsule.className = `gacha-capsule capsule-${color}`;
    
    const rotation = Math.floor(Math.random() * 360);
    const delay = (Math.random() * 0.4).toFixed(2);
    
    capsule.style.setProperty("--r", `${rotation}deg`);
    capsule.style.setProperty("--delay", `${delay}s`);
    
    dome.appendChild(capsule);
  }
}

// 8. イベント紐付け
let isSpinning = false;

function setupUI() {
  const spinBtn = document.getElementById("spin-button");
  spinBtn.addEventListener("click", triggerGacha);
  
  const crank = document.getElementById("gacha-crank");
  crank.addEventListener("click", () => {
    if (!isSpinning) {
      triggerGacha();
    }
  });
  
  // 落ちてきたカプセルをクリック
  const droppedCapsule = document.getElementById("dropped-capsule");
  droppedCapsule.addEventListener("click", () => {
    if (droppedCapsule.classList.contains("active")) {
      openCapsuleRevealModal();
    }
  });
  
  // モーダルの「ここに旅行に行く！🌟（決定）」ボタン
  const selectBtn = document.getElementById("select-destination-btn");
  selectBtn.addEventListener("click", () => {
    if (currentAwardedCastle) {
      soundEffects.playCuteClick();
      state.selectedDestinationId = currentAwardedCastle.id;
      saveData();
      updateDestinationPanel();
      
      // おめでとうの星屑バースト演出（メイン画面に少しキラキラを降らせる）
      createCelebrateStarBurst();
      
      // モーダルを閉じる
      document.getElementById("reveal-modal").classList.remove("active");
      resetRevealStage();
    }
  });
  
  // モーダルの「もう一度回す」ボタン
  const closeModalBtn = document.getElementById("close-reveal-button");
  closeModalBtn.addEventListener("click", () => {
    soundEffects.playCuteClick();
    document.getElementById("reveal-modal").classList.remove("active");
    resetRevealStage();
  });
}

// 行き先決定時のお祝い星屑バースト
function createCelebrateStarBurst() {
  const panel = document.getElementById("destination-panel");
  const rect = panel.getBoundingClientRect();
  const colors = ["#ff7675", "#ffeaa7", "#74b9ff", "#55efc4", "#ff9ff3"];
  
  for (let i = 0; i < 40; i++) {
    const star = document.createElement("i");
    star.className = "fa-solid fa-star particle-star";
    
    const color = colors[Math.floor(Math.random() * colors.length)];
    star.style.color = color;
    star.style.left = `${rect.left + rect.width / 2}px`;
    star.style.top = `${rect.top + rect.height / 2}px`;
    
    const angle = Math.random() * Math.PI * 2;
    const distance = 50 + Math.random() * 150;
    const mx = (Math.cos(angle) * distance) + "px";
    const my = (Math.sin(angle) * distance) + "px";
    
    star.style.setProperty("--mx", mx);
    star.style.setProperty("--my", my);
    
    document.body.appendChild(star);
    
    setTimeout(() => {
      star.remove();
    }, 1000);
  }
}

// 9. ガチャガチャ抽選・演出実行
let currentAwardedCastle = null;

function triggerGacha() {
  if (isSpinning) return;
  isSpinning = true;
  
  // 落ちていたカプセルを片付ける
  const dropped = document.getElementById("dropped-capsule");
  dropped.className = "dropped-capsule";
  dropped.classList.remove("active");
  
  // クランクを回すアニメーション
  soundEffects.playCrank();
  const crank = document.getElementById("gacha-crank");
  crank.classList.add("crank-spinning");
  
  // ドームカプセルシャッフル
  const dome = document.getElementById("capsules-area");
  dome.classList.add("shuffling");
  soundEffects.playShuffle();
  
  // 均等確率でランダムにお城を決定（簡単に！）
  currentAwardedCastle = CASTLE_DATABASE[Math.floor(Math.random() * CASTLE_DATABASE.length)];
  
  setTimeout(() => {
    dome.classList.remove("shuffling");
    crank.classList.remove("crank-spinning");
    
    // カプセルが取り出し口へ落下
    soundEffects.playDrop();
    
    // カプセルの色をお城のレア度カラーにする
    let capColor = "blue";
    if (currentAwardedCastle.rarity === "UR") capColor = "gold";
    else if (currentAwardedCastle.rarity === "SSR") capColor = "red";
    else if (currentAwardedCastle.rarity === "SR") capColor = "purple";
    else capColor = "green";
    
    dropped.className = `dropped-capsule active gacha-capsule capsule-${capColor}`;
    isSpinning = false;
  }, 1000);
}

// 10. カプセル開封モーダル展開
let isCapsuleOpened = false;

function openCapsuleRevealModal() {
  const modal = document.getElementById("reveal-modal");
  modal.classList.add("active");
  isCapsuleOpened = false;
  
  // カプセル初期表示
  const wrapper = document.getElementById("giant-capsule-wrapper");
  wrapper.style.display = "flex";
  
  const giantCap = document.getElementById("giant-capsule");
  giantCap.className = "giant-capsule";
  
  const cardWrapper = document.getElementById("card-3d-wrapper");
  cardWrapper.style.display = "none"; // 初期状態は非表示
  cardWrapper.classList.remove("card-revealed");
  document.getElementById("modal-actions").classList.remove("active");
  
  // カードの中身を流し込む
  setupCardData(currentAwardedCastle);
  
  wrapper.onclick = () => {
    if (!isCapsuleOpened) {
      isCapsuleOpened = true;
      triggerCapsuleOpen();
    }
  };
}

function triggerCapsuleOpen() {
  const giantCap = document.getElementById("giant-capsule");
  giantCap.classList.add("capsule-opening");
  
  soundEffects.playPop();
  
  // 星屑パーティクルバースト
  createStarBurstEffect();
  
  setTimeout(() => {
    document.getElementById("giant-capsule-wrapper").style.display = "none";
    
    const cardWrapper = document.getElementById("card-3d-wrapper");
    cardWrapper.style.display = "block"; // 開封時にブロック要素として表示
    
    // 微小なディレイを入れて transition を効かせる
    setTimeout(() => {
      cardWrapper.classList.add("card-revealed");
    }, 20);
    
    document.getElementById("modal-actions").classList.add("active");
  }, 600);
}


// カプセルが弾けた瞬間の星屑パーティクル
function createStarBurstEffect() {
  const stage = document.getElementById("reveal-stage");
  const colors = ["#ff7675", "#ffeaa7", "#74b9ff", "#55efc4", "#ff9ff3", "#ffffff"];
  
  for (let i = 0; i < 70; i++) {
    const star = document.createElement("i");
    star.className = "fa-solid fa-star particle-star";
    
    const color = colors[Math.floor(Math.random() * colors.length)];
    star.style.color = color;
    
    if (Math.random() > 0.5) {
      star.style.textShadow = `0 0 8px ${color}`;
    }
    
    const angle = Math.random() * Math.PI * 2;
    const distance = 60 + Math.random() * 200;
    const mx = (Math.cos(angle) * distance) + "px";
    const my = (Math.sin(angle) * distance - 20) + "px";
    
    star.style.setProperty("--mx", mx);
    star.style.setProperty("--my", my);
    
    star.style.left = "calc(50% - 8px)";
    star.style.top = "180px";
    
    stage.appendChild(star);
    
    setTimeout(() => {
      star.remove();
    }, 1000);
  }
}

// 11. カードデータの流し込み
function setupCardData(castle) {
  document.getElementById("card-name").textContent = castle.name;
  document.getElementById("card-subname").textContent = castle.fullName;
  document.getElementById("card-quote").textContent = castle.quote;
  document.getElementById("travel-gourmet").textContent = castle.gourmet;
  document.getElementById("travel-spot").textContent = castle.spot;
  
  const img = document.getElementById("card-img");
  img.src = castle.image;
  img.alt = castle.name;
  
  const rarityBadge = document.getElementById("card-rarity");
  rarityBadge.textContent = castle.rarity;
  
  // バッジの色とカード枠線をレア度毎に設定
  const cardFront = document.querySelector(".card-front");
  cardFront.className = "card-face card-front";
  cardFront.style.borderColor = getRarityColor(castle.rarity);
  
  rarityBadge.className = "card-rarity-badge";
  rarityBadge.classList.add(`rarity-${castle.rarity}`);
}

function getRarityColor(rarity) {
  switch (rarity) {
    case "UR": return "#ff7675";
    case "SSR": return "#fdcb6e";
    case "SR": return "#74b9ff";
    default: return "#55efc4";
  }
}

function resetRevealStage() {
  const dropped = document.getElementById("dropped-capsule");
  dropped.className = "dropped-capsule";
  dropped.classList.remove("active");
  
  document.getElementById("giant-capsule").className = "giant-capsule";
  
  const cardWrapper = document.getElementById("card-3d-wrapper");
  cardWrapper.style.display = "none";
  cardWrapper.classList.remove("card-revealed");
  
  const card = document.getElementById("card-3d");
  card.style.transform = "rotateX(0deg) rotateY(0deg)";
}


// 12. 3Dカードの傾きエフェクト (マイルドかわいいバージョン)
function setup3DCardInteractions() {
  const cardWrapper = document.getElementById("card-3d-wrapper");
  const card = document.getElementById("card-3d");
  const holo = document.getElementById("card-holo");
  
  cardWrapper.addEventListener("mousemove", (e) => {
    const rect = cardWrapper.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const px = (x / rect.width) - 0.5;
    const py = (y / rect.height) - 0.5;
    
    // かわいいテイストなので少し優しめに傾ける（最大20度）
    const rotateY = (px * 24).toFixed(2);
    const rotateX = (-py * 24).toFixed(2);
    
    card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.03)`;
    
    // 星のきらめき位置をわずかにずらす
    const holoX = (px * 30).toFixed(2);
    const holoY = (py * 30).toFixed(2);
    holo.style.transform = `translate(${holoX}px, ${holoY}px)`;
  });
  
  cardWrapper.addEventListener("mouseleave", () => {
    card.style.transition = "transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)";
    card.style.transform = "rotateX(0deg) rotateY(0deg) scale(1)";
    holo.style.transform = "translate(0px, 0px)";
  });
  
  cardWrapper.addEventListener("mouseenter", () => {
    card.style.transition = "none";
  });
  
  // スマホ用タッチ
  cardWrapper.addEventListener("touchmove", (e) => {
    if (e.touches.length === 0) return;
    e.preventDefault();
    
    const touch = e.touches[0];
    const rect = cardWrapper.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    
    if (x < 0 || x > rect.width || y < 0 || y > rect.height) {
      card.style.transform = "rotateX(0deg) rotateY(0deg) scale(1)";
      return;
    }
    
    const px = (x / rect.width) - 0.5;
    const py = (y / rect.height) - 0.5;
    
    const rotateY = (px * 24).toFixed(2);
    const rotateX = (-py * 24).toFixed(2);
    
    card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
  }, { passive: false });
  
  cardWrapper.addEventListener("touchend", () => {
    card.style.transition = "transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)";
    card.style.transform = "rotateX(0deg) rotateY(0deg) scale(1)";
  });
}
