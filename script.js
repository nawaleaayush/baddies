const $ = id => document.getElementById(id);
const show = id => ['create', 'ask', 'done'].forEach(s =>
  $(s).classList.toggle('hidden', s !== id));

// Save/load the proposal inside the link (works with any language/emoji)
const enc = o => btoa(unescape(encodeURIComponent(JSON.stringify(o))));
const dec = s => JSON.parse(decodeURIComponent(escape(atob(s))));
const base = () => location.href.split('#')[0];

let data = null;
let dodges = 0;

/* ---------- CREATE ---------- */
document.querySelectorAll('.chip').forEach(c =>
  c.addEventListener('click', () => $('q').value = c.dataset.q));

$('make').addEventListener('click', () => {
  data = {
    to:   $('to').value.trim()   || 'You',
    from: $('from').value.trim() || 'Someone who likes you',
    q:    $('q').value.trim()    || 'Will you go out with me?',
    y:    $('y').value.trim()    || 'Yes!',
    n:    $('n').value.trim()    || 'No'
  };
  const url = base() + '#' + enc(data);
  $('link').value = url;
  $('wa').href = 'https://wa.me/?text=' +
    encodeURIComponent('I have a question for you 👉 ' + url);
  $('result').classList.remove('hidden');
});

$('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('link').value);
    $('copy').textContent = 'Copied';
  } catch {
    $('link').select();
  }
  setTimeout(() => $('copy').textContent = 'Copy', 1500);
});

$('preview').addEventListener('click', () => startAsk(data));

/* ---------- ASK ---------- */
const taunts = ['Are you sure?', 'Think again', 'Too slow', 'Not today',
                'Nice try', 'Almost…', 'Really?'];

function startAsk(d) {
  data = d;
  dodges = 0;
  document.title = 'Baddies';
  $('dear').textContent = 'For ' + d.to;
  $('askText').textContent = d.q;
  $('yesBtn').textContent = d.y;

  const no = $('noBtn');
  no.textContent = d.n;
  no.classList.remove('flying');
  no.style.left = no.style.top = '';
  show('ask');
}

function dodge(e) {
  e.preventDefault();
  dodges++;

  const no = $('noBtn');
  const yes = $('yesBtn');
  no.textContent = taunts[dodges % taunts.length];
  no.classList.add('flying');

  const pad = 12;
  const w = no.offsetWidth;
  const h = no.offsetHeight;
  const yr = yes.getBoundingClientRect();
  let x, y, tries = 0;

  // pick a random spot that doesn't cover the Yes button
  do {
    x = pad + Math.random() * (innerWidth  - w - pad * 2);
    y = pad + Math.random() * (innerHeight - h - pad * 2);
    tries++;
  } while (
    tries < 15 &&
    x < yr.right + 10 && x + w > yr.left - 10 &&
    y < yr.bottom + 10 && y + h > yr.top - 10
  );

  no.style.left = x + 'px';
  no.style.top  = y + 'px';
}

['pointerenter', 'pointerdown', 'focus'].forEach(ev =>
  $('noBtn').addEventListener(ev, dodge));
$('noBtn').addEventListener('click', dodge);

/* ---------- DONE ---------- */
function verdict(n) {
  if (n === 0)  return 'INSTANT YES';
  if (n <= 4)   return 'NEEDED A MOMENT';
  if (n <= 12)  return 'PLAYING HARD TO GET';
  return 'CERTIFIED STUBBORN';
}

$('yesBtn').addEventListener('click', () => {
  $('sTo').textContent   = data.to;
  $('sFrom').textContent = data.from;
  $('sQ').textContent    = data.q;
  $('sA').textContent    = data.y;
  $('sN').textContent    = dodges;
  $('sD').textContent    = new Date().toLocaleDateString();
  $('sV').textContent    = verdict(dodges);
  show('done');

  if (window.confetti && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    confetti({ particleCount: 140, spread: 80, origin: { y: .6 } });
  }
});

$('save').addEventListener('click', async () => {
  try {
    const png = await htmlToImage.toPng($('slip'),
      { pixelRatio: 2, backgroundColor: '#fffdf4' });
    const a = document.createElement('a');
    a.href = png;
    a.download = 'answer-slip.png';
    a.click();
  } catch {
    alert('Could not save the image. Take a screenshot instead.');
  }
});

$('send').addEventListener('click', () => {
  const note = $('reply').value.trim();
  const msg = `${data.to} said "${data.y}" to: ${data.q}\n` +
              `"No" dodges: ${dodges} (${verdict(dodges)})` +
              (note ? `\n\n"${note}"` : '');

  if (navigator.share) navigator.share({ text: msg }).catch(() => {});
  else window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank');
});

/* ---------- ROUTER (decides which screen to show) ---------- */
function route() {
  const h = location.hash.slice(1);
  if (!h) return show('create');
  try { startAsk(dec(h)); } catch { show('create'); }
}
addEventListener('hashchange', route);
route();
/* ---------- FLOATING HEARTS ---------- */
const heartColors = ['#FF4D8D', '#FF85B3', '#FFFFFF', '#B28DFF', '#FF2E63'];
const heartSVG =
  '<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 2.8 4.5 6.4 4.5c2 0 3.5 1.1 4.6 2.7h2c1.1-1.6 2.6-2.7 4.6-2.7 3.6 0 5.5 3.7 4 7.2C19.5 16.4 12 21 12 21z"/></svg>';

function spawnHeart() {
  const layer = document.getElementById('hearts');
  if (!layer || document.hidden) return;

  const h = document.createElement('div');
  h.className = 'heart';
  h.innerHTML = heartSVG;

  const size = 14 + Math.random() * 34;          // 14–48px
  h.style.left = Math.random() * 100 + '%';
  h.style.setProperty('--size', size + 'px');
  h.style.setProperty('--dur', (7 + Math.random() * 7) + 's');
  h.style.setProperty('--sway', (2 + Math.random() * 3) + 's');
  h.style.setProperty('--alpha', (0.35 + Math.random() * 0.5).toFixed(2));
  h.style.setProperty('--color',
    heartColors[Math.floor(Math.random() * heartColors.length)]);

  layer.appendChild(h);
  h.addEventListener('animationend', () => h.remove());   // clean up
}

// start with a few hearts already on screen, then keep spawning
for (let i = 0; i < 8; i++) setTimeout(spawnHeart, i * 250);
setInterval(spawnHeart, 600);