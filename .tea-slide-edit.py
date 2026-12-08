from pathlib import Path
import re, sys
import html5lib
from bs4 import BeautifulSoup

ROOT=Path(__file__).resolve().parent
TARGET=ROOT.parent/'day-3'
STAGING=ROOT/'.tea-slide'

def prepare():
    page=(TARGET/'index.html').read_text(encoding='utf-8')
    old='Programming = clear instructions in a clear order.'
    new='An Algorithm = clear instructions in a clear order.'
    assert page.count(old)==2
    page=page.replace(old,new)
    old_flow='<div class="flow"><div>Input<br>recipe</div><span>→</span><div class="machine">Algorithm<br>ordered steps</div><span>→</span><div>Output<br>tea</div></div>'
    new_flow='<div class="flow"><div id="execution-input-box" class="machine">Input<br>recipe</div><span>→</span><div id="execution-algorithm-box">Algorithm<br>ordered steps</div><span>→</span><div id="execution-output-box">Output<br>tea</div></div>'
    assert page.count(old_flow)==1
    page=page.replace(old_flow,new_flow)
    script=(TARGET/'assets/day3.js').read_text(encoding='utf-8')
    anchor='function executionReset(){executionIndex=0;'
    helper='''function executionHighlight(position) {
  $('execution-input-box').classList.toggle('machine', position === 'input');
  $('execution-algorithm-box').classList.toggle('machine', position === 'algorithm');
  $('execution-output-box').classList.toggle('machine', position === 'output');
}
'''
    assert script.count(anchor)==1
    script=script.replace(anchor,helper+"function executionReset(){executionHighlight('input');executionIndex=0;")
    end="executionIndex++;$('execution-status').textContent=executionIndex===3?"
    assert script.count(end)==1
    script=script.replace(end,"executionIndex++;executionHighlight(executionIndex===executionMessages.length?'output':'algorithm');$('execution-status').textContent=executionIndex===3?")
    for rel,text in [('index.html',page),('assets/day3.js',script)]:
        path=STAGING/rel;path.parent.mkdir(parents=True,exist_ok=True);path.write_text(text,encoding='utf-8')
    parser=html5lib.HTMLParser(strict=False);parser.parse(page);assert not parser.errors
    soup=BeautifulSoup(page,'html.parser')
    slide=soup.select_one('#algorithm')
    assert slide['data-title']==new and slide.select_one('.top h2').get_text()==new
    assert slide.select_one('#execution-input-box.machine')
    assert not slide.select_one('#execution-output-box.machine')
    assert len(soup.select('#deck > .s'))==29
    print('Prepared two-file edit; HTML parses, title and initial highlight verified.')

if __name__=='__main__':
    if '--apply' in sys.argv:
        for rel in ('index.html','assets/day3.js'):(TARGET/rel).write_bytes((STAGING/rel).read_bytes())
        print('Applied tea-recipe title and execution highlights to Day 3.')
    else:prepare()
