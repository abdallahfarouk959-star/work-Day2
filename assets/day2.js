'use strict';

const $ = id => document.getElementById(id);
const stage = $('stage');
const slides = [...document.querySelectorAll('#deck > .s')];
const reference = JSON.parse($('reference-data').textContent);
const blueprints = reference.tabs;
let idx = 0;
let introFadeTimer;
let overviewReturnFocus;
let currentBp = 1;
let currentBpPage = 0;
const bpLinesPerPage = 20;

function escapeHtml(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function highlightCss(source) {
  const tokens = /\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|#[\da-fA-F]{3,8}\b|(?:\d*\.\d+|\d+)(?:px|rem|em|%|s)?|--[\w-]+|[.@#]?[a-zA-Z_][\w-]*/g;
  let output = '', end = 0;
  for (const match of source.matchAll(tokens)) {
    const token = match[0], start = match.index;
    output += escapeHtml(source.slice(end, start));
    let type = 'tk-val';
    if (token.startsWith('/*')) type = 'tk-com';
    else if (/^["']/.test(token)) type = 'tk-val';
    else if (/^#[\da-fA-F]{3,8}$/.test(token) || /^\d|^\.\d/.test(token)) type = 'tk-num';
    else if (/^\s*:/.test(source.slice(start + token.length)) || token.startsWith('--')) type = 'tk-prop';
    else {
      const before = source.slice(0, start);
      const lastBrace = Math.max(before.lastIndexOf('{'), before.lastIndexOf('}'));
      if (/^[.@#]/.test(token) || lastBrace < 0 || before[lastBrace] === '}') type = 'tk-sel';
    }
    output += `<span class="${type}">${escapeHtml(token)}</span>`;
    end = start + token.length;
  }
  return output + escapeHtml(source.slice(end));
}

function highlightHtml(source) {
  return source.split(/(<!--[\s\S]*?-->|<[^>]+>)/g).map(part => {
    if (part.startsWith('<!--')) return `<span class="tk-com">${escapeHtml(part)}</span>`;
    if (!part.startsWith('<')) return escapeHtml(part);
    let output = '', end = 0;
    const tokens = /"[^"]*"|'[^']*'|<\/?[\w!-]+|\/?>|[\w-]+(?=\s*=)/g;
    for (const match of part.matchAll(tokens)) {
      output += escapeHtml(part.slice(end, match.index));
      const token = match[0];
      const type = /^["']/.test(token) ? 'tk-val' : /^<|>$/.test(token) ? 'tk-tag' : 'tk-attr';
      output += `<span class="${type}">${escapeHtml(token)}</span>`;
      end = match.index + token.length;
    }
    return output + escapeHtml(part.slice(end));
  }).join('');
}

document.querySelectorAll('pre[data-lang]').forEach(pre => {
  pre.innerHTML = pre.dataset.lang === 'css' ? highlightCss(pre.textContent) : highlightHtml(pre.textContent);
});

slides.forEach((slide, i) => {
  if (slide.id !== 'intro-slide') {
    const logo = document.createElement('img');
    logo.src = 'logo.jpg';
    logo.alt = 'IEEE Aswan Student Branch';
    logo.className = 'workshop-logo slide-logo';
    slide.prepend(logo);
  }
  slide.setAttribute('role', 'group');
  slide.setAttribute('aria-roledescription', 'slide');
  slide.setAttribute('aria-label', `${i + 1} / ${slides.length} — ${slide.dataset.title}`);
  const item = document.createElement('button');
  item.type = 'button';
  item.className = 'ov-item';
  item.innerHTML = `<span class="ov-num">${String(i + 1).padStart(2, '0')} / ${slides.length}${i === 0 ? ' · INTRO' : ''}</span><span class="ov-title">${escapeHtml(slide.dataset.title)}</span>`;
  item.addEventListener('click', () => { toggleOverview(false); go(i, slide.id !== 'roadmap'); if (slide.id !== 'roadmap') $('btn-ov').focus(); });
  $('ov-grid').appendChild(item);
});

function fitStage() {
  const barHeight = $('bar').getBoundingClientRect().height;
  const reserved = barHeight > 0 ? barHeight + 32 : 0;
  const availableHeight = Math.max(1, innerHeight - reserved);
  const scale = Math.min(innerWidth / 1600, availableHeight / 900);
  stage.style.transform = `translate(${(innerWidth - 1600 * scale) / 2}px, ${(availableHeight - 900 * scale) / 2}px) scale(${scale})`;
  fitPortfolioPreviews();
}

function updateUI() {
  slides.forEach((slide, i) => {
    slide.classList.toggle('on', i === idx);
    slide.inert = i !== idx;
    slide.setAttribute('aria-hidden', String(i !== idx));
  });
  $('ct').textContent = `${idx + 1} / ${slides.length}`;
  $('prog').style.width = `${(idx + 1) / slides.length * 100}%`;
  $('notes-text').textContent = slides[idx].dataset.note;
  [...$('ov-grid').children].forEach((item, i) => {
    item.classList.toggle('cur', i === idx);
    if (i === idx) item.setAttribute('aria-current', 'true'); else item.removeAttribute('aria-current');
  });
  $('btn-prev').disabled = idx === 0;
  $('btn-next').disabled = idx === slides.length - 1 && !slides[idx].querySelector('.step:not(.vis)');
  document.querySelectorAll('.road-step.step').forEach(step => {
    const visible = step.classList.contains('vis');
    step.inert = !visible;
    step.setAttribute('aria-hidden', String(!visible));
  });
}

function go(newIdx, revealAll = false) {
  if (newIdx < 0 || newIdx >= slides.length) return;
  clearTimeout(introFadeTimer);
  stage.classList.toggle('intro-fade', idx === 0 && newIdx !== 0);
  if (stage.classList.contains('intro-fade')) introFadeTimer = setTimeout(() => stage.classList.remove('intro-fade'), 450);
  if (newIdx === 0 && idx !== 0) $('intro-frame').src = 'assets/IEEE-Aswan-Intro-v3.html?embed=1';
  const oldSlide = slides[idx];
  idx = newIdx;
  slides[idx].querySelectorAll('.step').forEach(step => step.classList.toggle('vis', revealAll));
  if (oldSlide !== slides[idx] && oldSlide.contains(document.activeElement)) document.activeElement.blur();
  updateUI();
  try { history.replaceState(null, '', '#' + slides[idx].id); } catch { /* Navigation still works for local files. */ }
  fitPortfolioPreviews();
  if (slides[idx].id === 'roadmap') slides[idx].focus({preventScroll: true});
}

function next() {
  const hidden = slides[idx].querySelector('.step:not(.vis)');
  if (hidden) { hidden.classList.add('vis'); updateUI(); }
  else if (idx < slides.length - 1) go(idx + 1);
}
function prev() {
  const revealed = slides[idx].id === 'roadmap' ? [...slides[idx].querySelectorAll('.road-step.step.vis')].pop() : null;
  if (revealed) { revealed.classList.remove('vis'); updateUI(); }
  else if (idx > 0) go(idx - 1, true);
}
function jumpTo(id) { const index = slides.findIndex(slide => slide.id === id); if (index >= 0) go(index, id !== 'roadmap'); }

function toggleOverview(force) {
  const show = typeof force === 'boolean' ? force : !$('overview').classList.contains('show');
  if (show) overviewReturnFocus = document.activeElement;
  $('overview').classList.toggle('show', show);
  $('overview').inert = !show;
  stage.inert = show;
  $('bar').inert = show;
  $('notes-drawer').inert = show;
  $('sw').inert = show;
  $('btn-ov').setAttribute('aria-expanded', String(show));
  if (show) $('overview-close').focus();
  else if (overviewReturnFocus instanceof HTMLElement && !overviewReturnFocus.closest('[inert]')) overviewReturnFocus.focus();
}

function toggleNotes(force) {
  const show = typeof force === 'boolean' ? force : !$('notes-drawer').classList.contains('show');
  $('notes-drawer').classList.toggle('show', show);
  $('btn-notes').classList.toggle('on', show);
  $('btn-notes').setAttribute('aria-expanded', String(show));
}

function syncFullscreen() {
  const active = !!(document.fullscreenElement || document.webkitFullscreenElement);
  document.body.classList.toggle('fs', active);
  $('btn-fs').setAttribute('aria-pressed', String(active));
  requestAnimationFrame(fitStage);
}

async function toggleFullscreen() {
  const active = document.fullscreenElement || document.webkitFullscreenElement;
  const target = active ? document : document.documentElement;
  const action = active ? document.exitFullscreen || document.webkitExitFullscreen : target.requestFullscreen || target.webkitRequestFullscreen;
  try { if (action) await action.call(target); } catch { /* Browser may decline fullscreen. */ }
  syncFullscreen();
}

$('btn-next').onclick = next;
$('btn-prev').onclick = prev;
$('btn-ov').onclick = () => toggleOverview();
$('overview-close').onclick = () => toggleOverview(false);
$('btn-notes').onclick = () => toggleNotes();
$('notes-close').onclick = () => { toggleNotes(false); $('btn-notes').focus(); };
$('btn-fs').onclick = toggleFullscreen;
window.addEventListener('resize', fitStage);
document.addEventListener('fullscreenchange', syncFullscreen);
document.addEventListener('webkitfullscreenchange', syncFullscreen);
window.addEventListener('hashchange', () => jumpTo(decodeURIComponent(location.hash.slice(1))));
window.addEventListener('message', event => {
  if (event.source === $('intro-frame').contentWindow && event.data?.type === 'intro-done' && idx === 0) next();
});

document.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const target = event.target instanceof Element ? event.target : document.activeElement;
  if ($('overview').classList.contains('show')) {
    if (event.key === 'Escape' || event.key.toLowerCase() === 'o') { event.preventDefault(); toggleOverview(false); }
    if (event.key === 'Tab') {
      const focusable = [...$('overview').querySelectorAll('button')];
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    return;
  }
  if (target.closest('input, textarea, select, [contenteditable="true"]')) return;
  if (target.closest('[role="tablist"]') && ['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) {
    event.preventDefault();
    const tab = event.key === 'Home' ? 1 : event.key === 'End' ? 3 : (currentBp - 1 + (event.key === 'ArrowRight' ? 1 : 2)) % 3 + 1;
    setBlueprint(tab); $('bp-' + tab).focus(); return;
  }
  if (target.closest('pre,.scroll-demo,#overflow-crop') && ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key)) return;
  if ((event.key === ' ' || event.key === 'Enter') && target.closest('button, a')) return;
  if ([' ', 'PageDown', 'ArrowRight'].includes(event.key)) { event.preventDefault(); next(); }
  else if (['PageUp', 'ArrowLeft'].includes(event.key)) { event.preventDefault(); prev(); }
  else if (event.key.toLowerCase() === 'o') toggleOverview();
  else if (event.key.toLowerCase() === 's') toggleNotes();
  else if (event.key.toLowerCase() === 't') toggleTimer();
  else if (event.key.toLowerCase() === 'f') { event.preventDefault(); if (!event.repeat) toggleFullscreen(); }
  else if (event.key.toLowerCase() === 'r') {
    if (idx === 0) $('intro-frame').contentWindow.postMessage({type:'replay'}, '*');
    else { slides[idx].querySelectorAll('.step').forEach(step => step.classList.remove('vis')); updateUI(); }
  } else if (event.key === 'Escape') { toggleNotes(false); toggleTimer(false); }
});

let touchStart;
document.addEventListener('touchstart', event => {
  if (event.target.closest('input,select,button,a,pre,iframe,#overview,#notes-drawer,.scroll-demo,#overflow-crop')) { touchStart = null; return; }
  const touch = event.changedTouches[0]; touchStart = {x:touch.clientX,y:touch.clientY};
}, {passive:true});
document.addEventListener('touchend', event => {
  if (!touchStart) return;
  const touch = event.changedTouches[0], dx = touch.clientX - touchStart.x, dy = touch.clientY - touchStart.y;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) dx < 0 ? next() : prev();
  touchStart = null;
}, {passive:true});

// A deadline prevents the workshop timer from drifting when the tab is inactive.
let timerPreset = 20 * 60, swSeconds = timerPreset, timerDeadline = null, timerInterval = null;
function renderSw() {
  if (timerDeadline !== null) swSeconds = Math.ceil((timerDeadline - Date.now()) / 1000);
  const abs = Math.abs(swSeconds);
  $('sw-time').textContent = `${swSeconds < 0 ? '-' : ''}${String(Math.floor(abs / 60)).padStart(2,'0')}:${String(abs % 60).padStart(2,'0')}`;
  $('sw').classList.toggle('over', swSeconds < 0);
  $('sw-toggle').textContent = timerInterval ? '⏸' : '▶';
  $('sw-toggle').setAttribute('aria-label', timerInterval ? 'Pause timer' : 'Start timer');
}
function toggleTimer(force) {
  const show = typeof force === 'boolean' ? force : !$('sw').classList.contains('show');
  $('sw').classList.toggle('show', show);
  $('btn-timer').classList.toggle('on', show);
  $('btn-timer').setAttribute('aria-expanded', String(show));
}
function pauseTimer() { renderSw(); clearInterval(timerInterval); timerInterval = null; timerDeadline = null; renderSw(); }
function runTimer() { timerDeadline = Date.now() + swSeconds * 1000; timerInterval = setInterval(renderSw, 250); renderSw(); }
function startTimer(minutes) {
  pauseTimer(); timerPreset = minutes * 60; swSeconds = timerPreset;
  $('sw-duration').value = String(minutes); toggleTimer(true); runTimer();
}
$('btn-timer').onclick = () => toggleTimer();
$('sw-close').onclick = () => { toggleTimer(false); $('btn-timer').focus(); };
$('sw-toggle').onclick = () => timerInterval ? pauseTimer() : runTimer();
$('sw-reset').onclick = () => { pauseTimer(); swSeconds = timerPreset; renderSw(); };
$('sw-duration').onchange = () => { pauseTimer(); timerPreset = Number($('sw-duration').value) * 60; swSeconds = timerPreset; renderSw(); };
document.querySelectorAll('[data-timer]').forEach(button => button.onclick = () => startTimer(Number(button.dataset.timer)));

// The code reference is embedded as data so file:// works without fetch or a server.
function renderBlueprintPage() {
  const lines = blueprints[currentBp].split('\n');
  const count = Math.ceil(lines.length / bpLinesPerPage);
  const start = currentBpPage * bpLinesPerPage;
  const selected = lines.slice(start, start + bpLinesPerPage);
  // Highlight the whole tab before paginating so multi-line CSS comments keep their color.
  const highlighted = highlightCss(blueprints[currentBp]).split('\n').slice(start, start + bpLinesPerPage);
  // This stylesheet's comments occupy one line; retain complete spans for each code line.
  $('bp-source').innerHTML = highlighted.map((line,i) => `<span class="code-line"><span class="line-number" aria-hidden="true">${start+i+1}</span>${line || ' '}</span>`).join('');
  $('bp-source').scrollTop = 0;
  $('bp-page-status').textContent = `Page ${currentBpPage + 1} / ${count} · lines ${start + 1}–${start + selected.length}`;
  $('bp-page-prev').disabled = currentBpPage === 0;
  $('bp-page-next').disabled = currentBpPage === count - 1;
}
function setBlueprint(tab) {
  if (!Object.hasOwn(blueprints,tab)) return;
  currentBp = tab; currentBpPage = 0;
  [1,2,3].forEach(value => {
    const button = $('bp-' + value), active = value === tab;
    button.classList.toggle('active',active); button.setAttribute('aria-selected',String(active)); button.tabIndex = active ? 0 : -1;
  });
  $('bp-code').setAttribute('aria-labelledby','bp-' + tab);
  $('copy-bp-btn').textContent = 'Copy code';
  $('copy-status').textContent = 'Copy each tab in order → one complete style.css. Copy includes every code page.';
  renderBlueprintPage();
}
function changeBlueprintPage(delta) {
  const count = Math.ceil(blueprints[currentBp].split('\n').length / bpLinesPerPage);
  currentBpPage = Math.max(0,Math.min(count - 1,currentBpPage + delta)); renderBlueprintPage();
}
async function copyBlueprint() {
  const code = blueprints[currentBp], tab = currentBp;
  let copied = false;
  try { if (navigator.clipboard && isSecureContext) { await navigator.clipboard.writeText(code); copied = true; } } catch { /* Try local-file clipboard fallback. */ }
  if (!copied) {
    const field = document.createElement('textarea'); field.value = code;
    field.style.cssText = 'position:fixed;left:-9999px;top:0'; document.body.appendChild(field);
    field.select();
    try { copied = document.execCommand('copy'); } catch { copied = false; }
    field.remove(); $('copy-bp-btn').focus({preventScroll:true});
  }
  if (tab !== currentBp) return;
  $('copy-bp-btn').textContent = copied ? 'Copied ✓' : 'Select full tab';
  if (copied) $('copy-status').textContent = `Copied all ${code.split('\n').length} lines of tab ${tab}, including every code page.`;
  else {
    $('bp-source').textContent = code;
    const range = document.createRange(); range.selectNodeContents($('bp-source'));
    const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range);
    $('copy-status').textContent = 'The full tab is selected. Press Ctrl+C (or Command+C) to copy.';
  }
}
document.querySelectorAll('[data-tab]').forEach(button => button.onclick = () => setBlueprint(Number(button.dataset.tab)));
if ($('bp-page-prev')) $('bp-page-prev').onclick = () => changeBlueprintPage(-1);
if ($('bp-page-next')) $('bp-page-next').onclick = () => changeBlueprintPage(1);
if ($('copy-bp-btn')) $('copy-bp-btn').onclick = copyBlueprint;
document.querySelectorAll('[data-jump]').forEach(button => button.onclick = () => jumpTo(button.dataset.jump));
document.querySelectorAll('[data-reference]').forEach(button => button.onclick = () => { setBlueprint(Number(button.dataset.reference)); jumpTo('portfolio-reference'); });

// Isolated documents use the same stylesheet as the downloadable reference.
const portfolioCss = [blueprints[1],blueprints[2],blueprints[3]].join('\n\n');
const avatarUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(reference.avatar);
const fullPortfolio = reference.portfolio.replace(/href="portfolio.css"/g,'href="assets/portfolio.css"').replace(/src="profile.svg"/g,`src="${avatarUrl}"`);
const projectsMarkup = fullPortfolio.match(/<section id="projects"[\s\S]*?<\/section>/)[0];
const headerMarkup = fullPortfolio.match(/<header[\s\S]*?<\/header>/)[0];
function portfolioDocument(styled, projectsOnly = false) {
  const content = projectsOnly
    ? `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>${headerMarkup}<main>${projectsMarkup}</main></body></html>`
    : fullPortfolio;
  return content.replace(/<link rel="stylesheet"[^>]*>/g,'').replace('</head>',`${styled ? '<style>' + portfolioCss + '</style>' : ''}</head>`);
}
document.querySelectorAll('iframe[data-portfolio]').forEach(frame => {
  const kind = frame.dataset.portfolio;
  frame.srcdoc = portfolioDocument(kind !== 'plain', ['responsive-desktop','responsive-mobile','resize'].includes(kind));
});
function fitFrame(frame, width) {
  const parent = frame.parentElement, availableWidth = parent.clientWidth, availableHeight = parent.clientHeight;
  if (!availableWidth || !availableHeight) return;
  const scale = Math.min(1, availableWidth / width);
  frame.style.width = width + 'px'; frame.style.height = availableHeight / scale + 'px';
  frame.style.transform = `scale(${scale})`; frame.style.transformOrigin = 'top left';
  frame.style.position = 'absolute'; frame.style.left = (availableWidth - width * scale) / 2 + 'px'; frame.style.top = '0';
}
function fitPortfolioPreviews() {
  document.querySelectorAll('iframe[data-portfolio="responsive-desktop"]').forEach(frame => fitFrame(frame,1050));
  document.querySelectorAll('iframe[data-portfolio="responsive-mobile"]').forEach(frame => fitFrame(frame,360));
  if ($('resize-preview')) fitFrame($('resize-preview'),Number($('viewport-width').value));
}
let cssEnabled = true;
$('style-toggle').onclick = () => {
  cssEnabled = !cssEnabled; $('styled-preview').srcdoc = portfolioDocument(cssEnabled);
  $('style-toggle').textContent = cssEnabled ? 'CSS is on — turn it off' : 'CSS is off — turn it on';
  $('style-toggle').setAttribute('aria-pressed',String(cssEnabled));
  $('style-caption').textContent = cssEnabled ? 'The right preview uses the complete portfolio stylesheet.' : 'Both previews now show the same HTML without CSS.';
};

const selectorRules = {
  tag: {selector: 'p', declarations: '  color: #2563eb;', description: 'Every p element receives blue text.'},
  class: {selector: '.card', declarations: '  border-color: #2563eb;\n  background: #eff6ff;', description: 'Only the two elements with class="card" receive the border and background.'},
  id: {selector: '#hero-title', declarations: '  color: #0d9488;\n  font-weight: 700;', description: 'Only the unique id="hero-title" heading turns teal and bold.'},
  hover: {selector: '.btn:hover', declarations: '  background: #1d4ed8;\n  transform: translateY(-2px);', description: 'Hover the Contact me button or toggle its hover state to apply this rule.'}
};
let selectorMode = 'tag';
function renderSelectorMatches() {
  const rule = selectorRules[selectorMode], demo = $('selector-demo-button');
  const hoverActive = demo.matches(':hover') || demo.classList.contains('selector-hover-on');
  const matches = selectorMode === 'hover'
    ? hoverActive ? [demo] : []
    : [...$('selector-dom').querySelectorAll(rule.selector)];
  $('selector-dom').querySelectorAll('[data-selector-node]').forEach(node => node.closest('.selector-entry').classList.toggle('matched', matches.includes(node)));
  $('selector-count').textContent = `${matches.length} ${matches.length === 1 ? 'element' : 'elements'} matched`;
  $('selector-status').textContent = selectorMode === 'hover' && hoverActive ? 'The button matches .btn:hover: darker background + a 2px lift.' : rule.description;
}
function setSelectorMode(kind) {
  const rule = selectorRules[kind];
  selectorMode = kind;
  document.querySelectorAll('[data-selector]').forEach(button => {
    const active = button.dataset.selector === kind;
    button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active));
  });
  $('selector-demo-button').classList.remove('selector-hover-on');
  $('selector-hover-toggle').disabled = kind !== 'hover';
  $('selector-hover-toggle').setAttribute('aria-pressed', 'false');
  $('selector-hover-toggle').textContent = 'Toggle hover: off';
  $('selector-code').innerHTML = highlightCss(`${rule.selector} {\n${rule.declarations}\n}`);
  // Scope the real lesson rule to the mini-DOM so it cannot style the slide controls.
  const selector = `#selector-dom ${rule.selector}`;
  $('selector-live-style').textContent = `${selector}${kind === 'hover' ? ', #selector-dom .btn.selector-hover-on' : ''} {\n${rule.declarations}\n}`;
  renderSelectorMatches();
}
document.querySelectorAll('[data-selector]').forEach(button => button.onclick = () => setSelectorMode(button.dataset.selector));
$('selector-hover-toggle').onclick = () => {
  const active = $('selector-demo-button').classList.toggle('selector-hover-on');
  $('selector-hover-toggle').setAttribute('aria-pressed', String(active));
  $('selector-hover-toggle').textContent = `Toggle hover: ${active ? 'on' : 'off'}`;
  renderSelectorMatches();
};
['pointerenter', 'pointerleave'].forEach(type => $('selector-demo-button').addEventListener(type, renderSelectorMatches));

function setPalette(color) {
  $('palette-heading').style.color = color;
  $('palette-button').style.backgroundColor = color;
  $('palette-value').textContent = color;
  $('palette-code').innerHTML = highlightCss(`/* Color name */\np { color: blue; }\n\n/* HEX = RGB for portfolio blue */\na { color: rgb(37, 99, 235); }\n\n/* Try a direct HEX value */\nh3 { color: ${color}; }\n.btn { background-color: ${color}; }`);
  document.querySelectorAll('[data-color]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.color === color)));
}
document.querySelectorAll('[data-color]').forEach(button => button.onclick = () => setPalette(button.dataset.color));
$('line-height').oninput = () => { const value = Number($('line-height').value); $('type-paragraph').style.lineHeight = value; $('line-height-value').value = value.toFixed(2); };
function renderBox() {
  const padding = Number($('box-padding').value), border = Number($('box-border').value), margin = Number($('box-margin').value);
  $('live-box').style.padding = padding + 'px'; $('live-box').style.borderWidth = border + 'px'; $('live-box').style.margin = margin + 'px';
  ['padding','border','margin'].forEach(key => $('box-' + key + '-value').value = $('box-' + key).value + 'px');
  $('box-measure').textContent = `Border-box width: ${240 + 2 * padding + 2 * border}px. With margins: ${240 + 2 * padding + 2 * border + 2 * margin}px.`;
}
['box-padding','box-border','box-margin'].forEach(id => $(id).oninput = renderBox);
if ($('hr-toggle')) $('hr-toggle').onclick = () => {
  const hidden = $('display-hr').style.display === 'none';
  $('display-hr').style.display = hidden ? 'block' : 'none';
  $('hr-toggle').textContent = hidden ? 'Hide <hr>' : 'Show <hr>';
  $('hr-toggle').setAttribute('aria-pressed',String(!hidden));
};
function renderFlex() {
  const justify = $('flex-justify').value, align = $('flex-align').value, direction = $('flex-direction').value, gap = $('flex-gap').value;
  Object.assign($('flex-arena').style,{justifyContent:justify,alignItems:align,flexDirection:direction,gap:gap + 'px'});
  $('flex-gap-value').value = gap + 'px';
  $('main-axis').textContent = direction === 'row' ? 'Main axis → row' : 'Cross axis →';
  $('cross-axis').textContent = direction === 'row' ? 'Cross axis ↓' : 'Main axis ↓ column';
  $('main-axis').style.color = direction === 'row' ? '#00629b' : '#0d9488';
  $('main-axis').style.borderColor = direction === 'row' ? '#00629b' : '#0d9488';
  $('cross-axis').style.color = direction === 'row' ? '#0d9488' : '#00629b';
  $('cross-axis').style.borderColor = direction === 'row' ? '#0d9488' : '#00629b';
  $('flex-code').innerHTML = highlightCss(`.parent {\n  display: flex; flex-direction: ${direction}; gap: ${gap}px;\n  justify-content: ${justify}; align-items: ${align};\n}`);
}
['flex-justify','flex-align','flex-direction','flex-gap'].forEach(id => { if ($(id)) $(id).oninput = renderFlex; });
if ($('flex-reset')) $('flex-reset').onclick = () => { $('flex-justify').value = 'flex-start'; $('flex-align').value = 'center'; $('flex-direction').value = 'row'; $('flex-gap').value = '16'; renderFlex(); };
function setNavbarLayer(inFront) {
  $('scroll-header').style.zIndex = inFront ? '100' : '0';
  $('scroll-z-value').textContent = `z-index: ${inFront ? 100 : 0}`;
  $('z-toggle').textContent = inFront ? 'Navbar z-index: 100 (In Front)' : 'Navbar z-index: 0 (Behind Card)';
  $('z-toggle').setAttribute('aria-pressed', String(inFront));
  $('layer-navbar').textContent = inFront ? 'Front → Navbar (z-index: 100)' : 'Middle → Navbar (z-index: 0)';
  $('layer-card').textContent = `${inFront ? 'Middle' : 'Front'} → Positioned Card (z-index: 1)`;
  const front = inFront ? $('layer-navbar') : $('layer-card');
  $('layer-map').prepend(front);
  // Keep the overlap visible when students compare the two layer orders.
  $('scroll-demo').scrollTop = $('scroll-layer').offsetTop - $('scroll-header').offsetHeight / 2;
}
if ($('z-toggle')) $('z-toggle').onclick = () => setNavbarLayer($('z-toggle').getAttribute('aria-pressed') !== 'true');
const overflowModes = {
  visible: ['visible (default):', 'Extra image and text spill outside the card border.'],
  hidden: ['hidden:', 'Extra content is clipped. The image follows the rounded corners.'],
  auto: ['auto:', 'Scroll inside the card to see the extra image and text.']
};
function setOverflowMode(mode) {
  const card = $('overflow-crop');
  card.style.overflow = mode;
  card.tabIndex = mode === 'auto' ? 0 : -1;
  card.scrollTop = 0; card.scrollLeft = 0;
  document.querySelectorAll('[data-overflow]').forEach(button => {
    const active = button.dataset.overflow === mode;
    button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active));
  });
  $('overflow-status').replaceChildren();
  const label = document.createElement('strong'); label.textContent = overflowModes[mode][0];
  $('overflow-status').append(label, ' ' + overflowModes[mode][1]);
}
document.querySelectorAll('[data-overflow]').forEach(button => button.onclick = () => setOverflowMode(button.dataset.overflow));
if ($('opacity-control')) $('opacity-control').oninput = () => { $('opacity-sample').style.opacity = $('opacity-control').value; $('opacity-value').value = Number($('opacity-control').value).toFixed(1); };
if ($('motion-card')) $('motion-card').onclick = () => { $('motion-status').textContent = 'The transform moves the card visually; neighboring layout stays in place.'; };
function renderViewport() {
  const width = Number($('viewport-width').value);
  $('viewport-value').value = width + 'px';
  $('breakpoint-status').textContent = `${width}px • ${width <= 768 ? 'mobile: flex column' : 'desktop: flex row, equal cards'}`;
  fitFrame($('resize-preview'),width);
}
if ($('viewport-width')) $('viewport-width').oninput = renderViewport;
document.querySelectorAll('[data-width]').forEach(button => button.onclick = () => { $('viewport-width').value = button.dataset.width; renderViewport(); });
if ($('form-demo')) $('form-demo').onsubmit = event => { event.preventDefault(); $('form-status').textContent = `Thanks, ${$('practice-name').value.trim()}! Your fields passed native browser validation. This practice form does not send a message.`; };
const explanations = {
  sizing: 'box-sizing: border-box includes padding and border inside the declared width.',
  box: 'padding creates inner breathing room inside the border; margin pushes outside.',
  sticky: 'scroll-margin-top offsets anchor jumps so the sticky header does not cover section titles.',
  axis: 'align-items controls cross-axis alignment; justify-content controls the main axis.',
  specificity: 'An ID selector (#hero) has higher specificity than a class selector (.container).',
  pill: 'A large border-radius like 999px rounds the left and right ends into a capsule pill.',
  media: 'max-width: 768px means viewport width <= 768px, so 768px itself matches.'
};
const quizHints = {
  sizing: 'whether padding and borders count inside the declared width.',
  box: 'the space inside the border.',
  sticky: 'where a section heading lands after an anchor jump.',
  axis: 'the axis perpendicular to the main axis.',
  specificity: 'the priority of an ID compared with a class.',
  pill: 'the property that rounds the corners.',
  media: 'whether a maximum includes its endpoint.'
};
document.querySelectorAll('[data-quiz] .q-opt').forEach(button => button.onclick = () => {
  const question = button.closest('[data-quiz]'), correct = button.dataset.answer === 'correct';
  question.querySelectorAll('.q-opt').forEach(option => { option.classList.remove('correct','wrong'); option.setAttribute('aria-pressed',String(option === button)); });
  button.classList.add(correct ? 'correct' : 'wrong');
  question.querySelector('.quiz-feedback').textContent = correct ? '✓ ' + explanations[question.dataset.quiz] : 'Try again. Think about ' + quizHints[question.dataset.quiz];
});

setSelectorMode('tag'); setPalette('#2563eb'); renderBox(); renderSw();
if ($('z-toggle')) setNavbarLayer(true);
if ($('overflow-crop')) setOverflowMode('visible');
if ($('flex-arena')) renderFlex();
if ($('bp-source')) setBlueprint(1);
const initialSlide = slides.findIndex(slide => '#' + slide.id === location.hash);
if (initialSlide > 0) go(initialSlide,slides[initialSlide].id !== 'roadmap'); else updateUI();
syncFullscreen();
