from pathlib import Path
import re, sys, subprocess
import html5lib
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent
TARGET = ROOT.parent/'day-3'
STAGING = ROOT/'.types-console'

CSS = '''
/* Reveal output only after the instructor invites a prediction. */
#data-types .types-reveal-button { align-self: flex-start; flex: 0 0 auto; background: #00629b; border: 1px solid #0099d8; color: #ffffff; }
#data-types .types-reveal-button:hover { background: #004e7c; }
#data-types .types-expected-console[hidden] { display: none !important; }
#data-types .types-expected-console:not([hidden]) { animation: types-console-reveal 220ms ease-out; }
@keyframes types-console-reveal {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
@media (prefers-reduced-motion: reduce) {
  #data-types .types-expected-console:not([hidden]) { animation: none; }
}
'''

JS = '''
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
'''

def prepare():
    page=(TARGET/'index.html').read_text(encoding='utf-8')
    anchor='<div class="console types-expected-console">'
    assert page.count(anchor)==1
    replacement='<button id="types-console-toggle" class="btn-ui types-reveal-button" type="button" aria-controls="types-console-output" aria-expanded="false">Run Code / Reveal Output</button><div id="types-console-output" class="console types-expected-console" role="region" aria-label="Simulated Console output" aria-live="polite" hidden>'
    page=page.replace(anchor,replacement,1)
    js=(TARGET/'assets/day3.js').read_text(encoding='utf-8')
    anchor='  const old = slides[idx]; idx = n;'
    assert js.count(anchor)==1
    js=js.replace(anchor,"  const old = slides[idx];\n  if (old.id === 'data-types' || slides[n].id === 'data-types') resetTypesConsole();\n  idx = n;",1)
    js+=JS
    css=(TARGET/'assets/day3.css').read_text(encoding='utf-8')+CSS
    for rel,text in [('index.html',page),('assets/day3.js',js),('assets/day3.css',css)]:
        p=STAGING/rel;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(text,encoding='utf-8')
    verify(STAGING)

def verify(folder):
    text=(folder/'index.html').read_text(encoding='utf-8')
    parser=html5lib.HTMLParser(strict=False);parser.parse(text);assert not parser.errors,parser.errors
    soup=BeautifulSoup(text,'html.parser')
    slide=soup.select_one('#data-types')
    assert len(slide.select('.memory'))==3
    assert not any(n.has_attr('hidden') for n in slide.select('.memory'))
    button=slide.select_one('#types-console-toggle')
    assert button.get_text()=='Run Code / Reveal Output' and button['aria-expanded']=='false'
    output=slide.select_one('#types-console-output');assert output.has_attr('hidden')
    assert output.select_one('pre').get_text()=='> "string"\n> "number"\n> "boolean"\n> "string"'
    assert button.find_next_sibling() is output
    original=BeautifulSoup((TARGET/'index.html').read_text(encoding='utf-8'),'html.parser')
    assert slide.select_one('pre[data-lang="js"]').get_text()==original.select_one('#data-types pre[data-lang="js"]').get_text()
    assert len(soup.select('#deck > .s'))==30
    assert not re.search(r'[\u0600-\u06FF]',text)
    js=folder/'assets/day3.js'
    result=subprocess.run(['node','--check',str(js)],capture_output=True,text=True);assert result.returncode==0,result.stderr
    css=(folder/'assets/day3.css').read_text(encoding='utf-8')
    css=re.sub(r'/\*[\s\S]*?\*/|"[^"\n]*"|\'[^\'\n]*\'','',css)
    stack=[]
    for c in css:
        if c in '{([':stack.append(c)
        elif c in '})]':assert stack and stack.pop()=={'}':'{',')':'(',']':'['}[c]
    assert not stack
    print('Verified hidden-by-default output, visible type cards, unchanged code, exact output, and HTML/JS/CSS structure.')

if __name__=='__main__':
    if '--verify-installed' in sys.argv:verify(TARGET)
    else:prepare()
