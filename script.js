
const $ = s => document.querySelector(s);
const C = CONFIG;

const bday = $('#bdaySong');
const special = $('#specialSong');

let cur = 1;

// =====================================
// 1. SCREEN NAVIGATION
// =====================================

function go(n) {
  const current = document.querySelector('.screen.active');
  const next = $('#s' + n);

  if (!next) return;

  if (current) current.classList.remove('active');
  next.classList.add('active');
  cur = n;

  if (n === 2) {
    setTimeout(() => $('.stage')?.classList.add('show'), 300);
  }

  if (n === 3) startBday();
  if (n === 4) {
  stopBday();
  startLetterWriting();
}

  if (n === 5) {
    special.play().catch(() => {});
    $('#pp')?.classList.remove('paused');
  }
}

document.querySelectorAll('[data-next]').forEach(button => {
  button.onclick = () => go(cur + 1);
});

// =====================================
// 2. FILL WEBSITE TEXT
// =====================================

const t = C.ticket;

$('#tInvite').textContent = t.invite;
$('#tName').textContent = C.herName;
$('#tRole').textContent = t.role;
$('#tDate').textContent = C.date;
$('#tPlace').textContent = t.place;
$('#tDress').textContent = t.dress;
$('#tTime1').textContent = t.time1.join(': ');
$('#tTime2').textContent = t.time2.join(': ');
$('#tFoot').textContent = t.footer;

$('#sNames').innerHTML =
  C.yourName + '<br>&amp;<br>' + C.herName;

// =====================================


// =====================================
// 3. BENGALI LETTER — HANDWRITTEN REVEAL
// =====================================

function decorateDoodles(text) {
  return text
    .replaceAll('❤️', '<span class="doodle doodle-heart">♡</span>')
    .replaceAll('😂', '<span class="doodle doodle-laugh">☺</span>');
}

$('#dear').innerHTML = decorateDoodles(C.dear);

$('#letterBody').innerHTML =
  C.letter.map(p =>
    `<p>${decorateDoodles(p)}</p>`
  ).join('') +
  `<p class="sign">${decorateDoodles(C.signoff)}</p>`;

// Wrap complete words without splitting Bengali characters
function prepareHandwriting() {
  let delay = 0.8;

  const paragraphs = $('#letterBody').querySelectorAll('p');

  paragraphs.forEach(paragraph => {
    const walker = document.createTreeWalker(
      paragraph,
      NodeFilter.SHOW_TEXT
    );

    const nodes = [];
    let node;

    while ((node = walker.nextNode())) {
      nodes.push(node);
    }

    nodes.forEach(textNode => {
      const parts = textNode.nodeValue.split(/(\s+)/u);
      const fragment = document.createDocumentFragment();

      parts.forEach(part => {
        if (!part) return;

        if (/^\s+$/u.test(part)) {
          fragment.appendChild(document.createTextNode(part));
          return;
        }

        const word = document.createElement('span');

        word.className = 'handwriting-word';
        word.textContent = part;
        word.style.setProperty(
          '--write-delay',
          `${delay.toFixed(3)}s`
        );

        fragment.appendChild(word);

        delay += 0.075;
      });

      textNode.parentNode.replaceChild(fragment, textNode);
    });

    // Natural pause before the next paragraph
    delay += 0.65;
  });
}

prepareHandwriting();

// Start or replay the handwriting animation
function startLetterWriting() {
  const paper = $('.paper');

  paper.classList.remove('letter-writing');

  paper.scrollTop = 0;

  // Reset the animation before replaying
  void paper.offsetWidth;

  paper.classList.add('letter-writing');
}

// =====================================
// 4. ENVELOPE
// =====================================

function openEnv() {
  $('#env').classList.add('open');
  bday.load();

  setTimeout(() => go(2), 2200);
}

$('#env').onclick = openEnv;

$('#openBtn').onclick = e => {
  e.stopPropagation();
  openEnv();
};

// =====================================
// 5. CAKE AND CANDLES
// =====================================

const cw = $('#candles');

let lit = 0;
let done = false;

for (let i = 0; i < C.candles; i++) {
  const candle = document.createElement('div');

  candle.className = 'candle';
  candle.innerHTML = '<div class="flame"></div>';

  candle.onclick = () => {
    if (done || candle.classList.contains('lit')) return;

    candle.classList.add('lit');
    lit++;

    if (lit === C.candles) {
      listenBlow();
    }
  };

  cw.appendChild(candle);
}

// No microphone access.
// The visitor taps the button to blow out the candles.

function listenBlow() {
  $('#cakeHint').textContent =
    'Make a wish, then tap the button to blow out your candles!';

  $('#blowBtn').classList.remove('hide');
}

function blown() {
  if (done || lit !== C.candles) return;

  done = true;

  document.querySelectorAll('.candle').forEach(candle => {
    candle.classList.add('out');
  });

  $('#cakeTitle').textContent =
    'Happy Birthday, ' + C.herName + '!';

  $('#cakeHint').textContent =
    'May every wish come true ❤️';

  $('#blowBtn').classList.add('hide');

  document.querySelector('#s3 .tri').classList.remove('hide');

  boom();
}

$('#blowBtn').onclick = blown;

// =====================================
// 6. CONFETTI ANIMATION
// =====================================

const cv = $('#confetti');
const cx = cv.getContext('2d');

let ps = [];

function size() {
  cv.width = window.innerWidth;
  cv.height = window.innerHeight;
}

size();

window.addEventListener('resize', size);

function boom() {
  const col = [
    '#d9b77e',
    '#f6efe4',
    '#b02343',
    '#e8a0b0',
    '#fff'
  ];

  ps = [];

  for (let i = 0; i < 160; i++) {
    ps.push({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
      vx: (Math.random() - 0.5) * 14,
      vy: Math.random() * -14 - 2,
      s: Math.random() * 7 + 3,
      c: col[i % 5],
      r: Math.random() * 6
    });
  }

  (function f() {
    cx.clearRect(0, 0, cv.width, cv.height);

    ps.forEach(p => {
      p.vy += 0.25;
      p.x += p.vx;
      p.y += p.vy;
      p.r += 0.2;

      cx.fillStyle = p.c;
      cx.save();
      cx.translate(p.x, p.y);
      cx.rotate(p.r);
      cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      cx.restore();
    });

    ps = ps.filter(p => p.y < window.innerHeight + 20);

    if (ps.length) {
      requestAnimationFrame(f);
    } else {
      cx.clearRect(0, 0, cv.width, cv.height);
    }
  })();
}

// =====================================
// 7. BIRTHDAY SONG
// =====================================

let sc = null;
let synthOn = false;
let timers = [];

function startBday() {
  bday.play().catch(() => playSynth());
}

function stopBday() {
  bday.pause();

  synthOn = false;

  timers.forEach(clearTimeout);
  timers = [];

  if (sc) {
    sc.close();
    sc = null;
  }

  $('#lyric').textContent = '';
}

function playSynth() {
  if (synthOn) return;

  const AudioCtx = window.AudioContext || window.webkitAudioContext;

  if (!AudioCtx) return;

  synthOn = true;
  sc = new AudioCtx();

  sc.resume().catch(() => {});

  const G = 392;
  const A = 440;
  const B = 493.88;
  const Cn = 523.25;
  const D = 587.33;
  const E = 659.25;
  const F = 698.46;
  const G2 = 783.99;

  const beat = 0.55;
  const name = C.herName;

  const lines = [
    [
      'Happy birthday to you',
      [[G, .75], [G, .25], [A, 1], [G, 1], [Cn, 1], [B, 2]]
    ],
    [
      'Happy birthday to you',
      [[G, .75], [G, .25], [A, 1], [G, 1], [D, 1], [Cn, 2]]
    ],
    [
      'Happy birthday dear ' + name,
      [[G, .75], [G, .25], [G2, 1], [E, 1], [Cn, 1], [B, 1], [A, 2]]
    ],
    [
      'Happy birthday to you',
      [[F, .75], [F, .25], [E, 1], [Cn, 1], [D, 1], [Cn, 2.5]]
    ]
  ];

  function round() {
    if (!synthOn || !sc) return;

    let t = sc.currentTime + 0.3;
    let ms = 300;

    lines.forEach(([txt, notes]) => {
      timers.push(setTimeout(() => {
        if (synthOn) $('#lyric').textContent = txt;
      }, ms));

      notes.forEach(([f, d]) => {
        tone(f, t, d * beat);

        t += d * beat;
        ms += d * beat * 1000;
      });
    });

    timers.push(setTimeout(() => {
      if (synthOn) round();
    }, ms + 1500));
  }

  function tone(f, t, d) {
    if (!sc || !synthOn) return;

    [
      [f, 'triangle', 0.25],
      [f * 2, 'sine', 0.08]
    ].forEach(([fr, ty, g]) => {
      const oscillator = sc.createOscillator();
      const volume = sc.createGain();

      oscillator.type = ty;
      oscillator.frequency.value = fr;

      volume.gain.setValueAtTime(g, t);
      volume.gain.exponentialRampToValueAtTime(
        0.001,
        t + Math.max(d, 0.5)
      );

      oscillator.connect(volume).connect(sc.destination);

      oscillator.start(t);
      oscillator.stop(t + Math.max(d, 0.5) + 0.05);
    });
  }

  round();
}

// =====================================
// 8. MUSIC PLAYER
// =====================================

function fm(s) {
  if (!Number.isFinite(s)) return '0:00';

  return (
    Math.floor(s / 60) +
    ':' +
    String(Math.floor(s % 60)).padStart(2, '0')
  );
}

special.ontimeupdate = () => {
  const duration = special.duration;
  const current = special.currentTime;

  if (!Number.isFinite(duration) || duration <= 0) {
    $('#fill').style.width = '0%';
    $('#tc').textContent = fm(current);
    $('#tr').textContent = '-0:00';
    return;
  }

  $('#fill').style.width = (current / duration * 100) + '%';
  $('#tc').textContent = fm(current);
  $('#tr').textContent = '-' + fm(duration - current);
};

$('#pp').onclick = () => {
  if (special.paused) {
    special.play().catch(() => {});
    $('#pp').classList.remove('paused');
  } else {
    special.pause();
    $('#pp').classList.add('paused');
  }
};

$('#bar').onclick = e => {
  if (!Number.isFinite(special.duration) || special.duration <= 0) return;

  const r = e.currentTarget.getBoundingClientRect();

  const position = Math.max(
    0,
    Math.min(1, (e.clientX - r.left) / r.width)
  );

  special.currentTime = position * special.duration;
};

$('#prev').onclick = () => {
  special.currentTime = 0;
};

$('#next').onclick = () => {
  if (Number.isFinite(special.duration)) {
    special.currentTime = Math.min(
      special.duration,
      special.currentTime + 15
    );
  }
};
