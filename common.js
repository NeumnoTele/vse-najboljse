/* Shared helpers: remembers the letters found so far (in this browser) and shows them in the 8 slots. */
const STORE_KEY = 'vse-najboljse-koda';

function loadCode(){
  try { const a = JSON.parse(localStorage.getItem(STORE_KEY)); if (Array.isArray(a) && a.length === 8) return a; } catch (e) {}
  return Array(8).fill('');
}
function saveCode(a){ try { localStorage.setItem(STORE_KEY, JSON.stringify(a)); } catch (e) {} }

function renderSlots(positions){
  const el = document.getElementById('slots'), code = loadCode();
  el.innerHTML = '';
  for (let i = 1; i <= 8; i++){
    const d = document.createElement('div');
    d.className = 'slot' + (positions.includes(i) ? ' on' : '');
    d.textContent = code[i-1] || '';
    el.appendChild(d);
  }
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
