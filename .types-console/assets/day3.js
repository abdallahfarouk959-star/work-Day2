'use strict';
// Deck infrastructure is local and does not evaluate student snippets.
function $(id) { return document.getElementById(id); }
function all(selector, root) { return (root || document).querySelectorAll(selector); }
function on(id, event, handler) { const node = $(id); if (node) node.addEventListener(event, handler); }
function escapeHtml(value) { return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function highlight(source) {
  const pattern = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`[^`]*`|\b(?:const|let|function|return|if|else|for|while|break|of|true|false)\b|\b\d+(?:\.\d+)?\b|\b(?:console|document|querySelector|log|addEventListener|classList|textContent|value|Number|length|push|pop)\b/g;
  let result = '', end = 0, match;
  while ((match = pattern.exec(source)) !== null) {
    const token = match[0]; let kind = 'tk-api';
    if (/^\/\//.test(token) || /^\/\*/.test(token)) kind = 'tk-comment';
    else if (/^["'`]/.test(token)) kind = 'tk-str';
    else if (/^\d/.test(token)) kind = 'tk-num';
    else if (/^(const|let|function|return|if|else|for|while|break|of|true|false)$/.test(token)) kind = 'tk-key';
    result += escapeHtml(source.slice(end, match.index)) + '<span class="' + kind + '">' + escapeHtml(token) + '</span>';
    end = match.index + token.length;
  }
  return result + escapeHtml(source.slice(end));
}
function explainLine(line) {
  const s = line.trim();
  if (!s) return 'Blank line: separates ideas; it does not execute an instruction.';
  if (/^\/\//.test(s)) return 'Comment: a note for people. JavaScript ignores it.';
  if (/^\}\);?$/.test(s)) return 'Close the callback function, then finish the listener registration.';
  if (/^\}$/.test(s)) return 'Close the current function, condition, or loop block.';
  if (/preventDefault/.test(s)) return 'Keep the browser from navigating away when the form is submitted.';
  if (/addEventListener/.test(s)) return 'Register a named user event. The callback runs later, when that event happens.';
  if (/querySelector/.test(s)) return 'Find the first element matching the CSS selector. A wrong selector can return null.';
  if (/classList.toggle/.test(s)) return 'Add the class if absent; remove it if present.';
  if (/classList.contains/.test(s)) return 'Check whether that element currently has the named class; the answer is a Boolean.';
  if (/classList.add/.test(s)) return 'Add this class to the element.';
  if (/classList.remove/.test(s)) return 'Remove this class from the element.';
  if (/textContent\s*=/.test(s)) return 'Replace the element’s visible text with the value on the right.';
  if (/\.value\s*=/.test(s)) return 'Set the input text; an empty string clears that field.';
  if (/^return/.test(s)) return 'Send this value back to the caller and leave the function.';
  if (/^function/.test(s)) return 'Define a reusable function. The names in parentheses are its parameters.';
  if (/^for\s*\(/.test(s)) return 'Initialize once; check the condition before each repetition; update after its body.';
  if (/^while/.test(s)) return 'Check the condition before each repetition. The body must move toward false.';
  if (/else if/.test(s)) return 'If the previous condition was false, test this next condition.';
  if (/else/.test(s)) return 'Run this fallback only when all earlier conditions were false.';
  if (/^if/.test(s)) return 'Evaluate the condition; run the block only when it is true.';
  if (/console.log/.test(s)) return 'Print the evaluated value in the Console. Quotes delimit strings; they are not part of the value.';
  if (/^const/.test(s)) return 'Create a named binding that cannot be reassigned; evaluate the right side first.';
  if (/^let/.test(s)) return 'Create a named binding whose value can be reassigned later.';
  if (/\.push/.test(s)) return 'Append one item to the end of the array; its length increases.';
  if (/\.pop/.test(s)) return 'Remove the final array item; an empty array stays empty.';
  if (/\+\+/.test(s)) return 'Increase this variable by one.';
  if (/--/.test(s)) return 'Decrease this variable by one.';
  if (/^break/.test(s)) return 'Leave the nearest loop immediately.';
  if (/^</.test(s)) return 'HTML markup: create or close this element, preserving the shown selector and placement.';
  return 'Execute this instruction using the values currently stored in its variables: ' + s;
}
function renderCode(pre, source, offset) {
  pre.dataset.source = source;
  const lines = source.split('\n'); let result = '';
  for (let i = 0; i < lines.length; i++) result += '<span class="code-line" role="button" tabindex="0" data-line="' + i + '"><span class="line-no" aria-hidden="true">' + (i + 1 + (offset || 0)) + '</span>' + highlight(lines[i] || ' ') + '</span>';
  pre.innerHTML = result;
}
const codePanels = all('pre[data-lang]');
for (let i = 0; i < codePanels.length; i++) renderCode(codePanels[i], codePanels[i].textContent);
function readCodeLine(node) {
  const pre = node.closest('pre');
  const index = Number(node.dataset.line);
  const notes = pre.dataset.explanations ? JSON.parse(pre.dataset.explanations) : [];
  const scope = pre.closest('.lesson-code,.quiz-cards .card,.reference-layout,.exercise-panel') || pre.closest('.s');
  const reader = scope.querySelector('.line-reader');
  const lines = all('.code-line', pre);
  for (let i = 0; i < lines.length; i++) lines[i].classList.toggle('selected', lines[i] === node);
  if (reader) reader.textContent = 'Line ' + (Number(node.querySelector('.line-no').textContent)) + ' → ' + (notes[index] || explainLine(pre.dataset.source.split('\n')[index]));
}
async function copyText(source, button) {
  let copied = false;
  try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(source); copied = true; } } catch (error) { /* Local clipboard fallback below. */ }
  if (!copied) {
    const field = document.createElement('textarea'); field.value = source;
    field.style.cssText = 'position:fixed;left:-9999px;top:0'; document.body.appendChild(field); field.select();
    try { copied = document.execCommand('copy'); } catch (error) { copied = false; }
    field.remove(); button.focus({preventScroll: true});
  }
  button.textContent = copied ? 'Copied ✓' : 'Press Ctrl+C';
  if (!copied) {
    const field = document.createElement('textarea'); field.value = source; field.setAttribute('aria-label','Code to copy manually');
    button.closest('.code-box,.reference-side').appendChild(field); field.focus(); field.select();
    field.addEventListener('blur',function () { field.remove(); },{once:true});
  }
  setTimeout(function () { button.textContent = button.dataset.label || 'Copy code'; }, 1800);
}
document.addEventListener('click',function (event) {
  const line = event.target.closest('.code-line'); if (line) readCodeLine(line);
  const copy = event.target.closest('.copy-code');
  if (copy) { const pre = copy.closest('.code-box').querySelector('pre'); copyText(pre.dataset.fullSource || pre.dataset.source || pre.textContent,copy); }
});
document.addEventListener('keydown',function (event) {
  if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('.code-line')) { event.preventDefault(); readCodeLine(event.target); }
});
const stage = $('stage'), slides = all('#deck > .s');
let idx = 0, returnFocus = null;
function fitStage() {
  const reserved = $('bar').getBoundingClientRect().height + 32;
  const available = Math.max(1, innerHeight - reserved);
  const scale = Math.min(innerWidth / 1600, available / 900);
  stage.style.transform = 'translate(' + ((innerWidth - 1600 * scale) / 2) + 'px,' + ((available - 900 * scale) / 2) + 'px) scale(' + scale + ')';
}
function updateUI() {
  for (let i = 0; i < slides.length; i++) {
    slides[i].classList.toggle('on',i === idx); slides[i].inert = i !== idx; slides[i].setAttribute('aria-hidden',String(i !== idx));
    const button = $('ov-grid').children[i]; button.classList.toggle('cur',i === idx);
    if (i === idx) button.setAttribute('aria-current','true'); else button.removeAttribute('aria-current');
  }
  const steps = all('.road-step.step');
  for (let i = 0; i < steps.length; i++) { const shown = steps[i].classList.contains('vis'); steps[i].inert = !shown; steps[i].setAttribute('aria-hidden',String(!shown)); }
  $('ct').textContent = (idx + 1) + ' / ' + slides.length;
  $('notes-text').textContent = slides[idx].dataset.note;
  $('prog').style.width = ((idx + 1) / slides.length * 100) + '%';
  $('btn-prev').disabled = idx === 0; $('btn-next').disabled = idx === slides.length - 1;
}
function go(n, revealAll) {
  if (n < 0 || n >= slides.length) return;
  const old = slides[idx];
  if (old.id === 'data-types' || slides[n].id === 'data-types') resetTypesConsole();
  idx = n;
  if (old.contains(document.activeElement)) document.activeElement.blur();
  const steps = all('.step',slides[idx]);
  for (let i = 0; i < steps.length; i++) steps[i].classList.toggle('vis',!!revealAll);
  if (idx === 0 && old !== slides[0]) $('intro-frame').contentWindow.postMessage({type:'replay'},'*');
  updateUI();
  try { history.replaceState(null,'','#'+slides[idx].id); } catch (error) { /* file URLs can restrict history. */ }
}
function next() { const step = slides[idx].querySelector('.step:not(.vis)'); if (step) { step.classList.add('vis'); updateUI(); } else go(idx+1); }
function prev() { const shown = all('.step.vis',slides[idx]); if (shown.length) { shown[shown.length-1].classList.remove('vis'); updateUI(); } else go(idx-1,true); }
function overview(force) {
  const show = typeof force === 'boolean' ? force : !$('overview').classList.contains('show');
  if (show) returnFocus = document.activeElement;
  $('overview').classList.toggle('show',show); $('overview').inert = !show; stage.inert = show; $('bar').inert = show;
  $('notes-drawer').inert = show || !$('notes-drawer').classList.contains('show'); $('sw').inert = show || !$('sw').classList.contains('show');
  $('btn-ov').setAttribute('aria-expanded',String(show));
  if (show) $('overview-close').focus(); else if (returnFocus && !returnFocus.closest('[inert]')) returnFocus.focus();
}
function panel(id,button,force) {
  const show = typeof force === 'boolean' ? force : !$(id).classList.contains('show');
  $(id).classList.toggle('show',show); $(id).inert = !show; $(button).classList.toggle('on',show); $(button).setAttribute('aria-expanded',String(show));
}
async function fullscreen() {
  try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch (error) { /* Remain usable if fullscreen is unavailable. */ }
}
for (let i = 0; i < slides.length; i++) {
  if (i > 0) { const logo = document.createElement('img'); logo.src = 'logo.jpg'; logo.alt = 'IEEE Aswan Student Branch'; logo.className = 'workshop-logo slide-logo'; slides[i].prepend(logo); }
  slides[i].setAttribute('role','group'); slides[i].setAttribute('aria-roledescription','slide'); slides[i].setAttribute('aria-label',(i+1)+' / '+slides.length+' — '+slides[i].dataset.title);
  const button = document.createElement('button'); button.type='button'; button.className='ov-item';
  button.innerHTML='<span class="ov-num">'+(i+1)+' / '+slides.length+'</span><span class="ov-title">'+escapeHtml(slides[i].dataset.title)+'</span>';
  button.addEventListener('click',function () { overview(false); go(i,slides[i].id !== 'roadmap'); $('btn-ov').focus(); });
  $('ov-grid').appendChild(button);
}
on('btn-prev','click',prev); on('btn-next','click',next);
on('btn-ov','click',function () { overview(); }); on('overview-close','click',function () { overview(false); });
on('btn-notes','click',function () { panel('notes-drawer','btn-notes'); });
on('notes-close','click',function () { panel('notes-drawer','btn-notes',false); $('btn-notes').focus(); });
on('btn-timer','click',function () { panel('sw','btn-timer'); });
on('sw-close','click',function () { panel('sw','btn-timer',false); $('btn-timer').focus(); });
on('btn-fs','click',fullscreen);
window.addEventListener('resize',fitStage);
document.addEventListener('fullscreenchange',function () { $('btn-fs').setAttribute('aria-pressed',String(!!document.fullscreenElement)); fitStage(); });
window.addEventListener('message',function (event) { if (event.source === $('intro-frame').contentWindow && event.data && event.data.type === 'intro-done' && idx === 0) next(); });
window.addEventListener('hashchange',function () { const id = location.hash.slice(1); for (let i=0;i<slides.length;i++) if (slides[i].id === id) go(i); });
document.addEventListener('keydown',function (event) {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if ($('overview').classList.contains('show')) {
    if (event.key === 'Escape' || event.key.toLowerCase() === 'o') { event.preventDefault(); overview(false); }
    if (event.key === 'Tab') { const buttons = all('button',$('overview')); const first=buttons[0],last=buttons[buttons.length-1]; if (event.shiftKey && document.activeElement===first) {event.preventDefault();last.focus();} else if (!event.shiftKey && document.activeElement===last) {event.preventDefault();first.focus();} }
    return;
  }
  if (event.target.closest('input,textarea,select,[contenteditable="true"],pre')) return;
  if (event.target.closest('[role="tablist"]') && ['ArrowLeft','ArrowRight','Home','End'].indexOf(event.key)>=0) {
    const tabs=all('[role="tab"]',event.target.closest('[role="tablist"]')); let n=0;
    for(let i=0;i<tabs.length;i++) if(tabs[i]===document.activeElement)n=i;
    n=event.key==='Home'?0:event.key==='End'?tabs.length-1:(n+(event.key==='ArrowRight'?1:tabs.length-1))%tabs.length;
    event.preventDefault(); tabs[n].click(); tabs[n].focus(); return;
  }
  if ([' ','Enter'].indexOf(event.key)>=0 && event.target.closest('button,a,summary')) return;
  if (['ArrowRight','PageDown',' '].indexOf(event.key)>=0) {event.preventDefault();next();}
  else if (['ArrowLeft','PageUp'].indexOf(event.key)>=0) {event.preventDefault();prev();}
  else if(event.key.toLowerCase()==='o')overview();
  else if(event.key.toLowerCase()==='s')panel('notes-drawer','btn-notes');
  else if(event.key.toLowerCase()==='t')panel('sw','btn-timer');
  else if(event.key.toLowerCase()==='f')fullscreen();
  else if(event.key.toLowerCase()==='r') { if(idx===0)$('intro-frame').contentWindow.postMessage({type:'replay'},'*'); else {const steps=all('.step',slides[idx]);for(let i=0;i<steps.length;i++)steps[i].classList.remove('vis');updateUI();} }
  else if(event.key==='Escape') {panel('notes-drawer','btn-notes',false);panel('sw','btn-timer',false);}
});
// Hidden by default; stopwatch is instructor chrome, never a slide duration label.
let elapsed=0,started=0,timer=null;
function drawTimer(){const value=elapsed+(timer?Date.now()-started:0);const seconds=Math.floor(value/1000);$('sw-time').textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');}
on('sw-toggle','click',function(){if(timer){elapsed+=Date.now()-started;clearInterval(timer);timer=null;$('sw-toggle').textContent='Start';}else{started=Date.now();timer=setInterval(drawTimer,250);$('sw-toggle').textContent='Pause';}drawTimer();});
on('sw-reset','click',function(){elapsed=0;started=Date.now();drawTimer();});
let initial=0;for(let i=0;i<slides.length;i++)if('#'+slides[i].id===location.hash)initial=i;
go(initial);fitStage();

// Day 3 visualizers: bounded simulations; no eval and no live infinite loops.
let executionIndex=0;
const executionMessages=['1. Boil water','2. Add tea','3. Pour into a cup'];
function executionHighlight(position) {
  $('execution-input-box').classList.toggle('machine', position === 'input');
  $('execution-algorithm-box').classList.toggle('machine', position === 'algorithm');
  $('execution-output-box').classList.toggle('machine', position === 'output');
}
function executionReset(){executionHighlight('input');executionIndex=0;$('execution-output').textContent='> waiting for Step';$('execution-status').textContent='Ready at line 1. Which message comes first?';$('execution-step').disabled=false;const lines=all('.code-line',$('algorithm'));for(let i=0;i<lines.length;i++)lines[i].classList.remove('selected');}
on('execution-step','click',function(){if(executionIndex>=executionMessages.length)return;const lines=all('.code-line',$('algorithm'));readCodeLine(lines[executionIndex]);if(executionIndex===0)$('execution-output').textContent='';$('execution-output').textContent+=executionMessages[executionIndex]+'\n';executionIndex++;executionHighlight(executionIndex===executionMessages.length?'output':'algorithm');$('execution-status').textContent=executionIndex===3?'Finished. All three statements ran in order.':'Next: line '+(executionIndex+1);$('execution-step').disabled=executionIndex===3;});
on('execution-reset','click',executionReset);
let bugMode='paren';
const bugButtons=all('[data-bug]');
for(let i=0;i<bugButtons.length;i++)bugButtons[i].addEventListener('click',function(){bugMode=bugButtons[i].dataset.bug;for(let j=0;j<bugButtons.length;j++)bugButtons[j].classList.toggle('active',i===j);$('bug-source').textContent=bugMode==='paren'?'console.log("Hello";':'console.log("Hello);';$('bug-error').textContent=bugMode==='paren'?'Uncaught SyntaxError: missing ) after argument list':'Uncaught SyntaxError: Invalid or unexpected token';$('bug-fixed').hidden=true;$('bug-fix').textContent='Reveal Fix';});
on('bug-fix','click',function(){$('bug-fixed').hidden=!$('bug-fixed').hidden;$('bug-fix').textContent=$('bug-fixed').hidden?'Reveal Fix':'Hide Fix';});
on('score-update','click',function(){$('score-box').textContent='25';$('memory-console').classList.remove('error');$('memory-output').textContent='score is now 25. Reassignment replaced the old value.';});
on('const-try','click',function(){$('memory-console').classList.add('error');$('memory-output').textContent='Uncaught TypeError: Assignment to constant variable.\nbirthYear is still 2007. A const binding cannot be reassigned.';});
on('memory-reset','click',function(){$('score-box').textContent='10';$('memory-console').classList.remove('error');$('memory-output').textContent='Read either value. Only score can be reassigned.';});
function plusMode(stringMode){$('plus-result').textContent=stringMode?'"55"':'10';$('plus-kind').textContent=stringMode?'String + Number':'Number + Number';$('plus-type').textContent=stringMode?'string':'number';$('plus-caption').textContent=stringMode?'Text wins for + here: "5" joins "5". The value is a string.':'Two numbers add. Result: 10.';$('plus-math').setAttribute('aria-pressed',String(!stringMode));$('plus-string').setAttribute('aria-pressed',String(stringMode));}
on('plus-math','click',function(){plusMode(false);});on('plus-string','click',function(){plusMode(true);});
on('template-name','input',function(){$('template-output').textContent='Welcome, '+$('template-name').value+'!';});
on('temperature','input',function(){const t=Number($('temperature').value);const branch=t<18?0:t<25?1:2;$('temperature-value').textContent=t;for(let i=0;i<3;i++)$('temp-branch-'+i).classList.toggle('active',i===branch);$('temperature-output').textContent=['Jacket','Hoodie','T-shirt'][branch];});
function updateGate(){const adult=Number($('gate-age').value)>=18;const ticket=$('gate-ticket').checked;$('gate-and').textContent='AND: '+(adult&&ticket);$('gate-or').textContent='OR: '+(adult||ticket);$('gate-not').textContent='NOT ticket: '+(!ticket);$('gate-yes').classList.toggle('active',adult&&ticket);$('gate-no').classList.toggle('active',!(adult&&ticket));}
on('gate-age','input',updateGate);on('gate-ticket','change',updateGate);
function makeLoop(prefix,limit,variable){let phase=0,value=0,output=[];function reset(){phase=0;value=0;output=[];$(prefix+'-output').textContent='> waiting';$(prefix+'-status').textContent='Click Step to initialize '+variable+'.';$(prefix+'-i').textContent=variable+': not created yet';$(prefix+'-step').disabled=false;for(let i=0;i<4;i++)$(prefix+'-phase-'+i).classList.toggle('active',i===0);}
on(prefix+'-step','click',function(){const executedPhase=phase;for(let i=0;i<4;i++)$(prefix+'-phase-'+i).classList.toggle('active',i===phase);if(phase===0){value=1;$(prefix+'-status').textContent='Start: '+variable+' = 1. Initialization runs once.';phase=1;}else if(phase===1){const pass=value<=limit;$(prefix+'-status').textContent='Condition: '+value+' <= '+limit+' is '+pass+(pass?'. Next: body.':'. Stop; the body is skipped.');if(!pass){$(prefix+'-step').disabled=true;}else phase=2;}else if(phase===2){output.push(value);$(prefix+'-output').textContent=output.join('\n');$(prefix+'-status').textContent='Body: print '+value+'. Next: update.';phase=3;}else{value++;$(prefix+'-status').textContent='Update: '+variable+' becomes '+value+'. Next: condition, not initialization.';phase=1;}$(prefix+'-i').textContent=variable+' = '+value;const lines=all('.code-line',$(prefix==='for'?'for-stepper':'while-stepper'));const active=prefix==='for'?(executedPhase===2?1:0):executedPhase;if(lines[active])readCodeLine(lines[active]);});on(prefix+'-reset','click',reset);}
makeLoop('for',5,'i');makeLoop('while',3,'count');
const practiceTabs=all('[data-practice]');
for(let i=0;i<practiceTabs.length;i++)practiceTabs[i].addEventListener('click',function(){for(let j=0;j<practiceTabs.length;j++){const active=i===j;practiceTabs[j].classList.toggle('active',active);practiceTabs[j].setAttribute('aria-selected',String(active));practiceTabs[j].tabIndex=active?0:-1;$('practice-panel-'+j).hidden=!active;}});

// Foundational slide: switch the input and response together; no code is evaluated.
function setLiteralMode(exact) {
  $('literal-human').setAttribute('aria-pressed', String(!exact));
  $('literal-program').setAttribute('aria-pressed', String(exact));
  $('literal-human').classList.toggle('active', !exact);
  $('literal-program').classList.toggle('active', exact);
  $('literal-human-input').hidden = exact;
  $('literal-exact-input').hidden = !exact;
  $('literal-input-label').textContent = exact ? 'Exact instructions' : 'Human input';
  $('literal-output').classList.toggle('is-vague', !exact);
  $('literal-output').classList.toggle('is-exact', exact);
  if (exact) {
    $('literal-output').textContent = '✅ Done in 0.001s! Every step was crystal clear.';
  } else {
    $('literal-output').textContent = "❓ Error: I don't guess! What bread? What filling? What order?";
  }
}
on('literal-human', 'click', function () { setLiteralMode(false); });
on('literal-program', 'click', function () { setLiteralMode(true); });

// Keep the typeof output hidden until the instructor chooses to run the code.
function setTypesConsoleVisible(visible) {
  $('types-console-output').hidden = !visible;
  $('types-console-toggle').textContent = visible ? 'Hide Output' : 'Run Code / Reveal Output';
  $('types-console-toggle').setAttribute('aria-expanded', String(visible));
}
function resetTypesConsole() {
  setTypesConsoleVisible(false);
}
on('types-console-toggle', 'click', function () {
  setTypesConsoleVisible($('types-console-output').hidden);
});
