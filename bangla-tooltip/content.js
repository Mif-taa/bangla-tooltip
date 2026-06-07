// বাংলা Tooltip v3.2 — no star, clean UI

let tooltip      = null;
let hoverTimer   = null;
let hideTimer    = null;
let currentWord  = null;
let cache        = {};
let enabled      = true;
let mouseOverTip = false;
let lastX = 0, lastY = 0;

chrome.storage.local.get(['enabled'], (res) => { enabled = res.enabled !== false; });
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'TOGGLE') { enabled = msg.enabled; if (!enabled) hideTooltip(true); }
});

// ── Ask background to translate ──────────────────────
function fetchWordData(word) {
  const key = word.toLowerCase();
  if (cache[key]) return Promise.resolve(cache[key]);
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage({ type: 'TRANSLATE', word }, (res) => {
      if (chrome.runtime.lastError) return reject(new Error(chrome.runtime.lastError.message));
      if (!res || !res.ok) return reject(new Error(res?.error || 'failed'));
      cache[key] = res;
      resolve(res);
    });
  });
}

// ── Tooltip DOM ──────────────────────────────────────
function createTooltip() {
  const el = document.createElement('div');
  el.id = 'bt-root';
  el.innerHTML = `
    <div class="bt-header">
      <span class="bt-flag">🇧🇩</span>
      <span class="bt-label">বাংলা</span>
      <span class="bt-word-en"></span>
    </div>
    <div class="bt-divider"></div>
    <div class="bt-loading">অনুবাদ হচ্ছে<span class="bt-dots"></span></div>
    <div class="bt-body" style="display:none">
      <div class="bt-meaning"></div>
      <div class="bt-pos"></div>
      <div class="bt-synonyms-wrap" style="display:none">
        <div class="bt-syn-label">Synonyms</div>
        <div class="bt-synonyms"></div>
      </div>
    </div>
    <div class="bt-error" style="display:none"></div>
  `;
  document.body.appendChild(el);
  el.addEventListener('mouseenter', () => { mouseOverTip = true;  clearTimeout(hideTimer); });
  el.addEventListener('mouseleave', () => { mouseOverTip = false; scheduleHide(); });
  animateDots(el.querySelector('.bt-dots'));
  return el;
}
function animateDots(el) {
  let i = 0; setInterval(() => { el.textContent = ['','.','..',  '...'][i++%4]; }, 400);
}
function getTooltip() { if (!tooltip) tooltip = createTooltip(); return tooltip; }

// ── Position ─────────────────────────────────────────
function positionTooltip(x, y) {
  const tip = getTooltip();
  tip.style.visibility = 'hidden'; tip.style.display = 'block';
  const tw = tip.offsetWidth, th = tip.offsetHeight;
  const vw = window.innerWidth,  vh = window.innerHeight;
  let left = x + 16, top = y + 16;
  if (left + tw > vw - 10) left = x - tw - 16;
  if (top  + th > vh - 10) top  = y - th - 16;
  if (left < 10) left = 10; if (top < 10) top = 10;
  tip.style.left = left + 'px'; tip.style.top = top + 'px';
  tip.style.visibility = 'visible';
}

function showLoading(word, x, y) {
  const tip = getTooltip();
  tip.querySelector('.bt-word-en').textContent   = word;
  tip.querySelector('.bt-loading').style.display = 'block';
  tip.querySelector('.bt-body').style.display    = 'none';
  tip.querySelector('.bt-error').style.display   = 'none';
  positionTooltip(x, y);
}

function showResult(bangla, pos, synonyms) {
  const tip = getTooltip();
  tip.querySelector('.bt-loading').style.display = 'none';
  tip.querySelector('.bt-error').style.display   = 'none';
  tip.querySelector('.bt-body').style.display    = 'block';
  tip.querySelector('.bt-meaning').textContent   = bangla;
  tip.querySelector('.bt-pos').textContent       = pos ? `(${pos})` : '';

  const wrap = tip.querySelector('.bt-synonyms-wrap');
  if (synonyms && synonyms.length) {
    wrap.style.display = 'block';
    const container = tip.querySelector('.bt-synonyms');
    container.innerHTML = '';
    synonyms.forEach(s => {
      const chip = document.createElement('span');
      chip.className = 'bt-syn-chip';
      chip.textContent = s;
      container.appendChild(chip);
    });
  } else {
    wrap.style.display = 'none';
  }
}

function showError(msg) {
  const tip = getTooltip();
  tip.querySelector('.bt-loading').style.display = 'none';
  tip.querySelector('.bt-body').style.display    = 'none';
  const err = tip.querySelector('.bt-error');
  err.textContent = msg || 'অনুবাদ পাওয়া যায়নি';
  err.style.display = 'block';
}

function scheduleHide() {
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => { if (!mouseOverTip) hideTooltip(true); }, 300);
}
function hideTooltip(force) {
  if (mouseOverTip && !force) return;
  clearTimeout(hoverTimer); clearTimeout(hideTimer);
  mouseOverTip = false; currentWord = null;
  if (tooltip) tooltip.style.display = 'none';
}

// ── Word under cursor ────────────────────────────────
function getWordUnderCursor(cx, cy) {
  if (!document.caretRangeFromPoint) return null;
  const range = document.caretRangeFromPoint(cx, cy);
  if (!range || range.startContainer.nodeType !== Node.TEXT_NODE) return null;
  const text = range.startContainer.textContent, off = range.startOffset;
  const re = /[a-zA-Z'-]/;
  let s = off, e = off;
  while (s > 0 && re.test(text[s-1])) s--;
  while (e < text.length && re.test(text[e])) e++;
  const w = text.slice(s, e).replace(/^['-]+|['-]+$/g, '');
  return (w.length > 1 && /^[a-zA-Z]+$/.test(w)) ? w : null;
}

// ── Hover ────────────────────────────────────────────
document.addEventListener('mousemove', async (e) => {
  if (!enabled || mouseOverTip) return;
  lastX = e.clientX + window.scrollX;
  lastY = e.clientY + window.scrollY;
  const word = getWordUnderCursor(e.clientX, e.clientY);
  if (!word) { scheduleHide(); return; }
  if (word === currentWord) { clearTimeout(hideTimer); return; }
  currentWord = word;
  clearTimeout(hoverTimer); clearTimeout(hideTimer);
  hoverTimer = setTimeout(async () => {
    if (currentWord !== word) return;
    showLoading(word, lastX, lastY);
    try {
      const d = await fetchWordData(word);
      if (currentWord !== word) return;
      showResult(d.bangla, d.pos, d.synonyms);
    } catch (err) { showError(err.message); }
  }, 420);
});

document.addEventListener('mouseleave', () => { if (!mouseOverTip) scheduleHide(); });
document.addEventListener('click', (e) => {
  if (tooltip && !tooltip.contains(e.target)) hideTooltip(true);
});
