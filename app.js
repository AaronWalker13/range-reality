'use strict';
const byId = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const defaults = { start: 80, end: 10, efficiency: 90 };
const controls = [
  ['start', 'Start charge', 0, 100, 'M3 7h15v10H3z M21 10v4 M7 10v4m4-4v4m4-4v4'],
  ['end', 'End charge', 0, 100, 'M3 7h15v10H3z M21 10v4 M7 10v4'],
  ['efficiency', 'Driving efficiency', 50, 120, 'M3 18a10 10 0 1 1 18 0H3z M12 14l5-6 M7 12h.1 M12 8h.1']
];
function read(key, fallback, min, max) {
  const n = Number(params.get(key));
  return params.get(key)?.trim() && Number.isInteger(n) && n >= min && n <= max ? n : fallback;
}
for (const [key, label, min, max, path] of controls) {
  byId('sliders').insertAdjacentHTML('beforeend', `
    <div class="slider">
      <div class="row"><label for="${key}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>${label}</label>
      <output for="${key}" id="${key}Value"></output></div>
      <input id="${key}" type="range" min="${min}" max="${max}" value="${read(key, defaults[key], min, max)}">
      <div class="row limits"><span>${min}%</span><span>${max}%</span></div>
    </div>`);
}
byId('sliders').insertAdjacentHTML('beforeend','<p id="hint">100% matches the advertised efficiency. Lower it for cold weather or highway driving.</p>');
byId('efficiency').setAttribute('aria-describedby','hint');
const rated = byId('rated');
let unit = params.get('unit') === 'km' ? 'km' : 'mi';
const factor = () => unit === 'mi' ? 1 : 1.609344;
let baseMiles = read('range', Math.round(300 * factor()), 1, unit === 'km' ? 16092 : 9999) / factor();
const value = key => byId(key).valueAsNumber;
const put = (id, text) => { byId(id).textContent = text; };
const pct = n => n + '%';

function render(changed) {
  if (value('start') < value('end')) {
    if (changed === 'end') byId('end').value = value('start');
    else byId('start').value = value('end');
  }
  for (const [key,,min,max] of controls) {
    const n = value(key);
    put(key+'Value', pct(n));
    byId(key).setAttribute('aria-valuetext', pct(n));
    byId(key).style.setProperty('--fill', pct((n-min)*100/(max-min)));
  }
  const start = value('start'), end = value('end'), efficiency = value('efficiency');
  const valid = rated.validity.valid;
  const { usable, percent, distance } = estimate(valid ? value('rated') : 1, start, end, efficiency);
  byId('charged').style.width = pct(start);
  byId('reserve').style.width = pct(end);
  put('left', pct(end));
  put('usable', pct(usable));
  put('empty', pct(100-start));
  put('ratio', pct(percent));
  byId('miles').parentElement.classList.toggle('long', distance >= 9999.5);
  byId('share').disabled = !valid;
  put('miles', valid ? Math.round(distance).toLocaleString('en-US') : '—');
  put('formula', valid ?
    `${rated.value} ${unit} × (${start}% − ${end}%) × ${efficiency}% ≈ ${Math.round(distance)} ${unit}` :
    `Enter a whole advertised range from 1 to ${rated.max} ${unit}.`);
}
function setUnit(next) {
  unit = next;
  document.querySelectorAll('.unit').forEach(el => el.textContent = unit);
  for (const id of ['mi','km']) byId(id).setAttribute('aria-pressed', String(unit === id));
  rated.value = Math.round(baseMiles * factor());
  rated.max = unit === 'km' ? 16092 : 9999;
  render();
}
for (const id of ['mi','km']) byId(id).onclick = () => setUnit(id);
byId('sliders').oninput = e => render(e.target.id);
rated.oninput = () => {
  if (rated.validity.valid) baseMiles = value('rated') / factor();
  render();
};
byId('reset').onclick = () => {
  for (const key in defaults) byId(key).value = defaults[key];
  baseMiles = 300;
  setUnit(unit);
};
const dialog = document.querySelector('dialog');
byId('share').onclick = () => {
  const url = new URL(location.href);
  url.search = new URLSearchParams({ unit, range: rated.value,
    start: value('start'), end: value('end'), efficiency: value('efficiency') });
  byId('url').value = url.href;
  put('copy','Copy link');
  dialog.querySelector('p').textContent = location.protocol === 'file:' ?
    'Local preview: this link only works with the same file path. Host the project to share online.' :
    'Anyone with this link can open your trip settings.';
  dialog.showModal();
};
byId('close').onclick = () => dialog.close();
byId('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(byId('url').value);
    put('copy','Copied!');
  } catch {
    byId('url').select();
    put('copy','Copy manually');
  }
};
setUnit(unit);
