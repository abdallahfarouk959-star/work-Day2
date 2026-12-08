from pathlib import Path
import json, re, sys, subprocess
import html5lib
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent
TARGET = ROOT.parent / 'day-3'
STAGING = ROOT / '.error-overview'

SLIDE = '''<section class="s" id="error-types-overview" data-title="Not all bugs look the same: 3 types of errors." data-note="Introduce three categories without asking students to memorize error messages. Syntax means the code cannot be parsed; focus on the missing closing parenthesis in this example. Runtime means the script starts but an executed line fails: revisit this card when reassigning a const in the let/const lesson. Logic means the program runs but its result breaks our intended rule: revisit this during if/else boundary checks. The subtraction example assumes total, price, and tax are already declared numbers, and that the intended total includes tax. Transition directly to the next slide: start with syntax errors, then read the red Console message, file name, and line number. The reported location may be where parsing failed rather than the original missing punctuation, so check the nearby line too.">
  <div class="top"><div class="eyebrow">IEEE Aswan SB • Frontend Web Track</div><h2>Not all bugs look the same: 3 types of errors.</h2><p class="error-overview-subtitle">Before reading red messages, know the three kinds of mistakes every programmer meets.</p></div>
  <div class="error-overview-row">
    <article class="card error-kind-card error-kind-focus">
      <div class="error-kind-heading"><span class="num">01</span><span class="error-focus-label">Focus today</span></div>
      <h3>Syntax Error</h3><p class="error-kind-label">Broken grammar • Stops before running</p>
      <p>Like a typo or missing bracket <code>)</code> / quote <code>&quot;</code>. JavaScript refuses to start until you fix the punctuation.</p>
      <div class="error-example"><pre>console.log("Hi"</pre><p class="error-example-red">→ Red message immediately.</p></div>
    </article>
    <article class="card error-kind-card">
      <div class="error-kind-heading"><span class="num">02</span></div>
      <h3>Runtime Error</h3><p class="error-kind-label">Impossible action • Crashes while running</p>
      <p>Grammar looks fine, but a line asks for something impossible (like reading a variable that does not exist or changing a <code>const</code>).</p>
      <div class="error-example"><pre>console.log(userName)</pre><p>Before creating <code>userName</code>.</p></div>
    </article>
    <article class="card error-kind-card">
      <div class="error-kind-heading"><span class="num">03</span></div>
      <h3>Logic Error</h3><p class="error-kind-label">Wrong thinking • No red error at all</p>
      <p>The code runs smoothly with zero red warnings, but gives the wrong answer because the rule or math was wrong.</p>
      <div class="error-example"><pre>total = price - tax</pre><p>Subtracted instead of adding.<br>Assume these variables already exist.</p></div>
    </article>
  </div>
  <div class="large-note error-overview-takeaway">Today we start with Syntax Errors — they are the easiest to spot because the Console points right to the line.</div>
</section>
'''

CSS = '''
/* Error vocabulary: equal natural card heights, then a separate takeaway. */
.error-overview-subtitle { margin-top: 12px; color: #475569; font-size: 23px; line-height: 1.45; }
.error-overview-row { display: flex; flex: 0 1 auto; align-items: stretch; gap: 24px; min-height: 0; margin-top: auto; margin-bottom: auto; }
.error-overview-row > .error-kind-card { display: flex; flex-direction: column; flex: 1; min-width: 0; min-height: 0; overflow: auto; padding: 24px; }
.error-kind-card.error-kind-focus { border: 2px solid #0099d8; background: #ebf3f9; }
.error-kind-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
.error-kind-heading .num { margin-bottom: 0; }
.error-focus-label { color: #00629b; font-size: 15px; font-weight: 800; }
.error-kind-card h3 { font-size: 27px; margin-bottom: 10px; }
.error-kind-card .error-kind-label { min-height: 52px; margin-bottom: 14px; color: #00629b; font-size: 18px; line-height: 1.45; font-weight: 800; }
.error-kind-card > p:not(.error-kind-label) { margin-bottom: 20px; font-size: 20px; line-height: 1.5; }
.error-example { margin-top: auto; padding: 14px 16px; border: 1px solid #cfe0ee; border-radius: 12px; background: #ffffff; }
.error-example pre { color: #0f172a; font: 19px/1.5 Consolas, monospace; }
.error-example p { margin-top: 8px; color: #475569; font-size: 16px; line-height: 1.4; }
.error-example .error-example-red { color: #b91c1c; font-weight: 700; }
.s > .error-overview-takeaway { margin-top: 20px; padding: 20px 24px; font-size: 22px; line-height: 1.5; }
'''

def verify(folder):
    page = (folder / 'index.html').read_text(encoding='utf-8')
    parser = html5lib.HTMLParser(strict=False); parser.parse(page)
    assert not parser.errors, parser.errors
    soup = BeautifulSoup(page, 'html.parser')
    slides = soup.select('#deck > .s'); ids = [s['id'] for s in slides]
    assert len(slides) == 30
    assert ids[ids.index('error-types-overview') + 1] == 'reading-errors'
    assert all(s.get('data-note') for s in slides)
    assert soup.select_one('#ct').get_text() == '1 / 30'
    assert len(soup.select('#error-types-overview .error-kind-card')) == 3
    assert soup.select_one('#error-types-overview .error-kind-focus h3').get_text() == 'Syntax Error'
    assert len(soup.select('[id]')) == len(set(n['id'] for n in soup.select('[id]')))
    assert not soup.select('.priority,.core,.optional')
    assert not re.search(r'>\s*(?:Core|Time Permitting)\s*<', page)
    assert soup.select_one('#roadmap').find('h3', string='JavaScript Core')
    css = (folder/'assets/day3.css').read_text(encoding='utf-8')
    clean = re.sub(r'/\*[\s\S]*?\*/|"[^"\n]*"|\'[^\'\n]*\'', '', css)
    stack = []
    for c in clean:
        if c in '{([': stack.append(c)
        elif c in '})]': assert stack and stack.pop() == {'}':'{', ')':'(', ']':'['}[c]
    assert not stack
    js = TARGET / 'assets/day3.js'
    result = subprocess.run(['node', '--check', str(js)], capture_output=True, text=True)
    assert result.returncode == 0, result.stderr
    script = js.read_text(encoding='utf-8')
    assert "$('ct').textContent = (idx + 1) + ' / ' + slides.length;" in script
    assert "$('ov-grid').appendChild(button);" in script
    for f in TARGET.rglob('*'):
        if f.suffix in ('.html','.css','.js','.md'):
            candidate = folder/f.relative_to(TARGET)
            text = (candidate if candidate.exists() else f).read_text(encoding='utf-8')
            assert not re.search(r'[\u0600-\u06FF]', text), f
            assert 'Time Permitting' not in text, f
    print('Verified: 30 slides; overview immediately before red errors; all notes present; dynamic counters/overview sync; HTML/JS/CSS checks pass; zero Arabic or status badges. No browser launched.')

def prepare():
    STAGING.mkdir(exist_ok=True)
    page = (TARGET/'index.html').read_text(encoding='utf-8')
    assert 'id="error-types-overview"' not in page
    anchor = '<section class="s " id="reading-errors"'
    assert page.count(anchor) == 1
    page = page.replace(anchor, SLIDE + '\n' + anchor, 1)
    page = re.sub(r'(<span id="ct"[^>]*>)1 / \d+(</span>)', r'\g<1>1 / 30\2', page)
    (STAGING/'index.html').write_text(page, encoding='utf-8')
    (STAGING/'assets').mkdir(exist_ok=True)
    (STAGING/'assets/day3.css').write_text((TARGET/'assets/day3.css').read_text(encoding='utf-8') + CSS, encoding='utf-8')
    readme = (TARGET/'README.md').read_text(encoding='utf-8').replace('The 29-slide deck', 'The 30-slide deck')
    readme += '\nError types: a three-card overview immediately precedes the red-errors lesson. Syntax is highlighted first; notes revisit runtime errors for let/const and logic errors for if/else. Navigation and overview totals follow the 30 slide sections automatically.\n'
    (STAGING/'README.md').write_text(readme, encoding='utf-8')
    report = json.loads((TARGET/'verification.json').read_text(encoding='utf-8'))
    report['counts']['slides'] = 30; report['counts']['speaker_notes'] = 30
    report['checks']['error_overview_placement'] = 'pass'
    (STAGING/'verification.json').write_text(json.dumps(report, indent=2)+'\n', encoding='utf-8')
    verify(STAGING)

if __name__ == '__main__':
    if '--verify-installed' in sys.argv: verify(TARGET)
    else: prepare()
