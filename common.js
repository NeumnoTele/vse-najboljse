/* Shared helpers: remembers the letters found so far (in this browser) and shows them in the 8 slots.
   The 8 slots are also where you type the final code: tap them, type the 8 letters, and if they are right
   you are taken to the prize page. */
const STORE_KEY = 'vse-najboljse-koda-vsenajee-v1';   // bump the number when the code changes, so letters saved under an old code are not shown
// (when this file changes, also bump ?v=N where the pages load common.js / common.css, so phones don't keep an old copy)

// The prize page is named after the code in small letters: nagrada-<code>.html (e.g. nagrada-vsenajee.html).
// Typing ignores upper/lower case, so VseNajEE, vsenajee and VSENAJEE all work.
// The code itself is written nowhere else, so the prize page can't be found by reading this file.
// To change the code later, rename that file to match.
const PRIZE_PAGE = code => `nagrada-${code.toLowerCase()}.html`;

function loadCode(){
  try { const a = JSON.parse(localStorage.getItem(STORE_KEY)); if (Array.isArray(a) && a.length === 8) return a; } catch (e) {}
  return Array(8).fill('');
}
function saveCode(a){ try { localStorage.setItem(STORE_KEY, JSON.stringify(a)); } catch (e) {} }

let slotPositions = [];
function renderSlots(positions){
  slotPositions = positions;
  const el = document.getElementById('slots');
  if (!el.querySelector('input')) buildCodeInput(el);
  drawSlots();
}

// a real (invisible) text field lies over the 8 slots, so tapping them opens the phone keyboard natively
function buildCodeInput(el){
  el.innerHTML = '';
  for (let i = 0; i < 8; i++){ const d = document.createElement('div'); d.className = 'slot'; el.appendChild(d); }
  const inp = document.createElement('input');
  Object.assign(inp, { type: 'text', maxLength: 8, autocomplete: 'off', spellcheck: false, className: 'code-input' });
  inp.setAttribute('autocapitalize', 'none'); inp.setAttribute('autocorrect', 'off');
  inp.setAttribute('aria-label', 'Vpiši kodo (8 črk)');
  el.appendChild(inp);
  const note = document.createElement('div'); note.id = 'codeNote'; note.className = 'code-note';
  el.after(note);

  let busy = false;
  inp.addEventListener('input', () => {
    const v = inp.value.replace(/[^a-zA-Z]/g, '').slice(0, 8);   // letters only, kept as typed
    if (v !== inp.value) inp.value = v;
    drawSlots();
    if (v.length === 8) check(v);
  });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter' && inp.value.length === 8) check(inp.value); });
  ['focus', 'blur'].forEach(t => inp.addEventListener(t, drawSlots));
  // keep the caret at the end (tapping a middle slot shouldn't insert letters there)
  inp.addEventListener('focus', () => setTimeout(() => inp.setSelectionRange(8, 8), 0));

  async function check(v){
    if (busy) return; busy = true;
    let ok = false;
    try { ok = (await fetch(PRIZE_PAGE(v), { method: 'HEAD', cache: 'no-store' })).ok; } catch (e) {}
    if (ok){ inp.blur(); location.href = PRIZE_PAGE(v); return; }
    shake(el);
    setNote('Koda ni pravilna – poskusi znova.', true);
    setTimeout(() => { inp.value = ''; drawSlots(); busy = false; }, 700);
  }
}

function setNote(text, warn){
  const n = document.getElementById('codeNote'); if (!n) return;
  n.textContent = text; n.classList.toggle('warn', !!warn);
  clearTimeout(n._t);
  if (warn) n._t = setTimeout(() => setNote(defaultNote()), 2500);
}
const defaultNote = () => document.activeElement && document.activeElement.classList.contains('code-input')
  ? 'Vpiši vseh 8 črk' : 'Tapni črte za vnos kode';

// typed letters are black; slots not typed yet show the letters found in the puzzles in light grey, as a hint
function drawSlots(){
  const el = document.getElementById('slots'), inp = el.querySelector('input'), found = loadCode();
  const typed = inp.value, focused = document.activeElement === inp;
  [...el.querySelectorAll('.slot')].forEach((d, i) => {
    const t = typed[i];
    d.textContent = t || found[i] || '';
    d.classList.toggle('hint', !t && !!found[i]);
    d.classList.toggle('on', slotPositions.includes(i + 1));
    d.classList.toggle('cur', focused && i === Math.min(typed.length, 7));
  });
  el.classList.toggle('typing', focused);
  const n = document.getElementById('codeNote');
  if (n && !n.classList.contains('warn')) n.textContent = defaultNote();
}

function puzzleSolved(positions, letters, nextHref){
  const code = loadCode();
  positions.forEach((p, i) => code[p-1] = letters[i]);
  saveCode(code);
  renderSlots(positions);
  const box = document.getElementById('done');
  box.innerHTML = `Rešeno ✓ &nbsp;Črki: <b>${letters.split('').join(' ')}</b>`;
  box.classList.add('show');
  document.querySelectorAll('[data-clear]').forEach(b => b.style.display = 'none');   // nothing left to clear
  setTimeout(() => box.scrollIntoView({behavior: 'smooth', block: 'center'}), 150);
}

function shake(el){ el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }

// mirror-ball light spots behind every page (styles in common.css)
(function addDiscoLights(){
  if (document.querySelector('.spots')) return;
  const box = document.createElement('div');
  box.className = 'spots'; box.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 130; i++){
    const s = document.createElement('i'), size = 3 + Math.random() * 5;
    s.style.cssText = `left:${Math.random()*100}%; top:${Math.random()*100}%; width:${size}px; height:${size}px;
      color:${Math.random() < .75 ? '#ff4040' : '#ffe9e9'}; --o:${(.25 + Math.random()*.45).toFixed(2)};
      animation-delay:${(-Math.random()*3.2).toFixed(2)}s; animation-duration:${(2.4 + Math.random()*2.4).toFixed(2)}s`;
    box.appendChild(s);
  }
  document.body.prepend(box);
})();
