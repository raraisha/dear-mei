// ========== GAME DATA & STATE ==========
const gameState = {
  // State untuk Game Tangkap Bunga/Love
  gameScore: 0,
  targetScore: 23, // Jumlah bunga/love yang harus ditangkap untuk menang
  isGameActive: false,
  spawnInterval: null,
  gameLoopActive: false,
  fallingObjects: [],
  
  // State umum
  isComplete: false
};

// Photo Data - Sudah dilengkapi dengan caption/deskripsi
const photoData = [
  {
    src: "photo1.jpg",
    caption: "ini first flowerku yang cuma kamu yang kasii, terimakasih sayangg "
  },
  {
    src: "photo2.jpg",
    caption: "ini gift kesekian kalinya yang aku kasii untuk kamu"
  },
  {
    src: "photo3.jpg",
    caption: "tetap jadi orang baik ya, sehat selalu sayangkuu.. "
  }
];

let currentPhotoIndex = 0;

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', () => {
  initializePhotos();
});

// ========== FALLING FLOWERS GAME ==========
function initializeFallingGame() {
  const gameContainer = document.getElementById('fallingGameContainer');
  if (!gameContainer) return;

  // Bersihkan sisa-sisa game lama & reset kontainer agar kosong bersih di awal
  resetFallingGame();
  gameContainer.innerHTML = ''; 

  gameState.gameScore = 0;
  gameState.isComplete = false;
  gameState.isGameActive = true;

  // Update UI Awal
  const continueBtn = document.getElementById('continueBtn');
  if (continueBtn) continueBtn.style.display = 'none';
  
  updateGameProgress(0);
  updateGameStatus('Ketuk/pencet bunga & love yang berjatuhan! 🌸✨');

  // Mulai memunculkan objek bunga/love setiap 500ms
  gameState.spawnInterval = setInterval(spawnFallingObject, 500);

  // Jalankan loop animasi gerakan jatuh
  gameState.gameLoopActive = true;
  requestAnimationFrame(updateFallingObjects);
}

function spawnFallingObject() {
  if (!gameState.isGameActive || gameState.isComplete) return;

  const gameContainer = document.getElementById('fallingGameContainer');
  if (!gameContainer) return;

  const emojis = ['🌸', '🌷', '🌹', '💕', '💗', '💘'];
  const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];

  const obj = document.createElement('div');
  obj.className = 'falling-item';
  obj.textContent = randomEmoji;
  
  // Styling dasar via script untuk mempermudah pergerakan animasi
  obj.style.position = 'absolute';
  obj.style.top = '-40px';
  obj.style.left = `${5 + Math.random() * 85}%`;
  obj.style.fontSize = `${2 + Math.random() * 1.2}rem`;
  obj.style.cursor = 'pointer';
  obj.style.userSelect = 'none';
  obj.style.webkitUserSelect = 'none';
  obj.style.touchAction = 'none'; // Mencegah screen ikut ketarik di HP pas main cepat
  
  // Kecepatan jatuh acak
  const speed = 2 + Math.random() * 3;

  const objectData = {
    element: obj,
    top: -40,
    speed: speed,
    clicked: false
  };

  // Mekanika tangkap objek
  const handleCatch = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (objectData.clicked || gameState.isComplete) return;
    
    objectData.clicked = true;
    gameState.gameScore++;
    
    // Efek pop mengecil saat berhasil ditangkap
    obj.style.transform = 'scale(0)';
    obj.style.opacity = '0';
    
    // Ledakan confetti kecil tepat di posisi koordinat klik
    const rect = obj.getBoundingClientRect();
    burstConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 8, false);

    // Hitung progress game
    const progressPercent = Math.min((gameState.gameScore / gameState.targetScore) * 100, 100);
    updateGameProgress(progressPercent);

    // Cek kondisi menang
    if (gameState.gameScore >= gameState.targetScore) {
      endFallingGame(true);
    }

    setTimeout(() => obj.remove(), 100);
  };

  obj.addEventListener('mousedown', handleCatch);
  obj.addEventListener('touchstart', handleCatch, { passive: false });

  gameContainer.appendChild(obj);
  gameState.fallingObjects.push(objectData);
}

function updateFallingObjects() {
  if (!gameState.gameLoopActive) return;

  const gameContainer = document.getElementById('fallingGameContainer');
  if (!gameContainer) return;
  
  const containerHeight = gameContainer.offsetHeight || 400;

  for (let i = gameState.fallingObjects.length - 1; i >= 0; i--) {
    const obj = gameState.fallingObjects[i];
    
    if (obj.clicked) {
      gameState.fallingObjects.splice(i, 1);
      continue;
    }

    // Gerakkan koordinat top perlahan ke bawah
    obj.top += obj.speed;
    obj.element.style.top = `${obj.top}px`;

    // Jika lewat batas bawah area game, bersihkan dari DOM
    if (obj.top > containerHeight) {
      obj.element.remove();
      gameState.fallingObjects.splice(i, 1);
    }
  }

  if (gameState.isGameActive && !gameState.isComplete) {
    requestAnimationFrame(updateFallingObjects);
  }
}

function updateGameProgress(percentage) {
  const progressFill = document.getElementById('progressFill');
  const progressText = document.getElementById('progressText');
  
  if (progressFill) progressFill.style.width = Math.round(percentage) + '%';
  if (progressText) progressText.textContent = `${gameState.gameScore} / ${gameState.targetScore} Dikumpulkan`;
}

function updateGameStatus(message) {
  const gameStatus = document.getElementById('gameStatus');
  if (gameStatus) gameStatus.textContent = message;
}

function resetFallingGame() {
  clearInterval(gameState.spawnInterval);
  gameState.isGameActive = false;
  gameState.gameLoopActive = false;
  
  // Hapus semua sisa item yang berjatuhan di DOM
  gameState.fallingObjects.forEach(obj => {
    if (obj.element) obj.element.remove();
  });
  gameState.fallingObjects = [];
}

function endFallingGame(isWin) {
  resetFallingGame();
  gameState.isComplete = true;

  if (isWin) {
    updateGameProgress(100);
    updateGameStatus('🎉 Hebat! Semua bunga dan cinta sudah terkumpul!');
    
    // Munculkan info teks reward kejutan baru di dalam kotak SETELAH menang
    const gameContainer = document.getElementById('fallingGameContainer');
    if (gameContainer) {
      gameContainer.innerHTML = `
        <div class="scratch-reward" style="animation: card-in 0.5s ease both;">
          <div class="reward-content">
            <span style="font-size: 3rem; display: block; margin-bottom: 10px; animation: pulse-heart 1.5s infinite;">📸</span>
            <p style="font-family: 'Playfair Display', serif; font-size: 1.4rem; color: var(--rose-dark); font-weight: bold;">
              Kamu berhasil! Kejutan menantimu... ❤️
            </p>
          </div>
        </div>
      `;
    }

    const continueBtn = document.getElementById('continueBtn');
    if (continueBtn) {
      continueBtn.style.display = 'block';
      continueBtn.style.animation = 'card-in 0.7s ease both';
    }
    
    // Ledakan selebrasi utama penuh layar
    triggerCelebration();
  }
}

function goToFinal() {
  triggerCelebration();
  setTimeout(() => {
    goTo('s-photos');
  }, 500);
}

// ========== PHOTO SLIDER ==========
function initializePhotos() {
  const photoIndicators = document.getElementById('photoIndicators');
  if (!photoIndicators) return;
  
  photoIndicators.innerHTML = '';
  
  // Create indicators
  photoData.forEach((_, index) => {
    const indicator = document.createElement('div');
    indicator.className = `indicator ${index === 0 ? 'active' : ''}`;
    indicator.onclick = () => goToPhoto(index);
    photoIndicators.appendChild(indicator);
  });
  
  updatePhotoDisplay();
}

function updatePhotoDisplay() {
  const mainPhoto = document.getElementById('mainPhoto');
  const photoCaption = document.getElementById('photoCaption'); 
  const indicators = document.querySelectorAll('.indicator');
  
  if (!mainPhoto) return;
  
  const photo = photoData[currentPhotoIndex];
  mainPhoto.src = photo.src;
  
  if (photoCaption) {
    photoCaption.innerText = photo.caption || "";
  }
  
  indicators.forEach((ind, idx) => {
    ind.classList.toggle('active', idx === currentPhotoIndex);
  });
}

function nextPhoto() {
  currentPhotoIndex = (currentPhotoIndex + 1) % photoData.length;
  updatePhotoDisplay();
}

function previousPhoto() {
  currentPhotoIndex = (currentPhotoIndex - 1 + photoData.length) % photoData.length;
  updatePhotoDisplay();
}

function goToPhoto(index) {
  currentPhotoIndex = index;
  updatePhotoDisplay();
}

// ========== SCREEN NAVIGATION ==========
function goTo(screenId) {
  document.querySelectorAll('.screen').forEach(s => {
    s.classList.remove('active');
    s.classList.add('hidden');
  });
  
  const el = document.getElementById(screenId);
  if (!el) return;
  
  el.classList.remove('hidden');
  
  // Memicu inisialisasi game jatuh saat layar s-game terbuka
  if (screenId === 's-game') {
    setTimeout(() => {
      el.classList.add('active');
      initializeFallingGame();
    }, 20);
  } else {
    // Jika keluar dari screen game, pastikan interval/loop berhenti
    if (screenId !== 's-game') {
      resetFallingGame();
    }
    setTimeout(() => el.classList.add('active'), 20);
  }
}

// ========== ENVELOPE ANIMATION ==========
function openEnvelope() {
  const flap = document.getElementById('envFlap');
  const seal = document.getElementById('waxSeal');
  const wrap = document.getElementById('envWrap');

  if (wrap) wrap.onclick = null;

  if (seal) {
    seal.style.transition = 'all 0.4s ease';
    seal.style.transform = 'translate(-50%, -50%) scale(0) rotate(180deg)';
    seal.style.opacity = '0';
  }

  setTimeout(() => {
    if (flap) flap.classList.add('open');
  }, 200);

  setTimeout(() => {
    goTo('s-loading');
    startTulipLoad();
  }, 700);
}

// ========== TULIP LOADING ANIMATION ==========
function startTulipLoad() {
  const emojis = document.querySelectorAll('.tulip-emoji');
  const stems = document.querySelectorAll('.tulip-stem');
  const leaves = document.querySelectorAll('.tulip-leaf');

  emojis.forEach(e => { 
    e.style.animation = 'none'; 
    e.offsetHeight; 
    e.style.animation = ''; 
  });
  stems.forEach(s => { 
    s.style.animation = 'none'; 
    s.offsetHeight; 
    s.style.animation = ''; 
  });
  leaves.forEach(l => { 
    l.style.animation = 'none'; 
    l.offsetHeight; 
    l.style.animation = ''; 
  });

  setTimeout(() => {
    spawnFloatingTulips();
    setTimeout(() => {
      goTo('s-letter');
    }, 600);
  }, 2200);
}

// ========== FLOATING TULIPS ==========
function spawnFloatingTulips() {
  const tulips = ['🌷', '🌷', '🌸', '🌹', '🌷', '💕', '🌷'];
  tulips.forEach((t, i) => {
    setTimeout(() => {
      const el = document.createElement('div');
      el.className = 'float-tulip';
      el.textContent = t;
      el.style.left = `${10 + Math.random() * 80}%`;
      el.style.bottom = '-30px';
      el.style.fontSize = `${1.5 + Math.random() * 1.5}rem`;
      el.style.animationDuration = `${2 + Math.random() * 1.5}s`;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 3500);
    }, i * 130);
  });
}

// ========== CONFETTI SYSTEM ==========
const canvasConfetti = document.getElementById('confetti-canvas');
const ctxConfetti = canvasConfetti.getContext('2d');
canvasConfetti.width = window.innerWidth;
canvasConfetti.height = window.innerHeight;

let pieces = [];
let animFrame;

const COLORS = ['#e8637a','#f5a0b0','#ffccd5','#c94860','#ffe5ec','#ff8fa3','#ffd6df'];

class ConfettiPiece {
  constructor(x, y, big) {
    this.x = x;
    this.y = y;
    this.vx = (Math.random() - 0.5) * (big ? 14 : 8);
    this.vy = (Math.random() - 0.5) * (big ? 14 : 8);
    this.rot = Math.random() * Math.PI * 2;
    this.rotV = (Math.random() - 0.5) * 0.3;
    this.life = 1;
    this.decay = Math.random() * 0.018 + (big ? 0.008 : 0.013);
    this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
    this.size = Math.random() * (big ? 10 : 7) + 3;
    this.shape = Math.random() > 0.4 ? 'rect' : 'circle';
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += 0.25;
    this.rot += this.rotV;
    this.life -= this.decay;
  }

  draw() {
    ctxConfetti.save();
    ctxConfetti.globalAlpha = Math.max(0, this.life);
    ctxConfetti.translate(this.x, this.y);
    ctxConfetti.rotate(this.rot);
    ctxConfetti.fillStyle = this.color;
    
    if (this.shape === 'circle') {
      ctxConfetti.beginPath();
      ctxConfetti.arc(0, 0, this.size, 0, Math.PI * 2);
      ctxConfetti.fill();
    } else {
      ctxConfetti.fillRect(-this.size, -this.size / 2, this.size * 2, this.size);
    }
    ctxConfetti.restore();
  }
}

function burstConfetti(x, y, count, big) {
  for (let i = 0; i < count; i++) {
    pieces.push(new ConfettiPiece(x, y, big));
  }
  if (!animFrame || pieces.length === count) {
    animateConfetti();
  }
}

function animateConfetti() {
  ctxConfetti.clearRect(0, 0, canvasConfetti.width, canvasConfetti.height);
  pieces = pieces.filter(p => p.life > 0);
  pieces.forEach(p => {
    p.update();
    p.draw();
  });
  
  if (pieces.length > 0) {
    animFrame = requestAnimationFrame(animateConfetti);
  } else {
    animFrame = null;
  }
}

function triggerCelebration() {
  setTimeout(() => {
    for (let i = 0; i < 10; i++) {
      setTimeout(() => {
        const x = Math.random() * window.innerWidth;
        const y = Math.random() * window.innerHeight * 0.5;
        burstConfetti(x, y, 20, true);
      }, i * 150);
    }
    spawnFloatingTulips();
  }, 500);
}

// ========== WINDOW RESIZE ==========
window.addEventListener('resize', () => {
  canvasConfetti.width = window.innerWidth;
  canvasConfetti.height = window.innerHeight;
});

// ========== TOUCH SUPPORT (SWIPE PREVENTION) ==========
document.addEventListener('touchmove', (e) => {
  const gameScreen = document.getElementById('s-game');
  const letterScreen = document.getElementById('s-letter');
  const photoScreen = document.getElementById('s-photos');
  
  if (gameScreen && letterScreen && photoScreen) {
    if (!gameScreen.classList.contains('active') && 
        !letterScreen.classList.contains('active') &&
        !photoScreen.classList.contains('active')) {
      e.preventDefault();
    }
  }
}, { passive: true });

/* ── AUDIO AUTOPLAY HANDLER ── */
const song = document.getElementById('mySong');

function startAudio() {
  if (!song) return;
  song.play().then(() => {
    document.removeEventListener('click', startAudio);
    document.removeEventListener('touchstart', startAudio);
    document.removeEventListener('scroll', startAudio);
  }).catch(error => {
    console.log("Autoplay prevented by browser. Waiting for interaction.");
  });
}

startAudio();
document.addEventListener('click', startAudio);
document.addEventListener('touchstart', startAudio);
document.addEventListener('scroll', startAudio);