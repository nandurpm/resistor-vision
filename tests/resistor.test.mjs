import assert from "node:assert/strict";import test from "node:test";import { COLORS,calculate,formatOhms,nearestE12,reverseLookup } from "../src/model.mjs";import { reportHtml } from "../src/report.mjs";
test("provides standard color table values",()=>{assert.equal(COLORS.red.digit,2);assert.equal(COLORS.gold.multiplier,-1);assert.equal(COLORS.brown.tolerance,1);assert.equal(COLORS.violet.temp,5)});
test("calculates four-band resistance and tolerance",()=>{const result=calculate(['yellow','violet','red','gold']);assert.equal(result.value,4700);assert.equal(result.tolerance,5);assert.equal(result.low,4465);assert.equal(result.high,4935)});
test("calculates five and six band codes including temperature coefficient",()=>{assert.equal(calculate(['brown','black','black','red','brown']).value,10000);assert.equal(calculate(['brown','black','black','red','brown','red']).temp,50)});
test("maps exact values back to supported colors",()=>{assert.deepEqual(reverseLookup(4700,4).bands,['yellow','violet','red','gold']);assert.deepEqual(reverseLookup(10000,5).bands,['brown','black','black','red','gold'])});
test("rejects invalid combinations and rounds readable values",()=>{assert.throws(()=>calculate(['black','brown','red','gold']),/first significant/);assert.throws(()=>calculate(['brown','black','red','orange']),/Tolerance/);assert.equal(formatOhms(4700),'4.7 kΩ');assert.equal(nearestE12(5000).value,4700)});
test("report includes manual bands, visual preview, reverse lookup, and uncertainty note",()=>{const html=reportHtml();assert.match(html,/Manual band selection/);assert.match(html,/class="resistor"/);assert.match(html,/Reverse lookup/);assert.match(html,/does not claim certainty from unclear images/)});

test('initial 5- and 6-band report state retains selected bands and matching count',()=>{
  for(const bands of [['brown','black','black','red','brown'],['brown','black','black','red','brown','red']]){
    const html=reportHtml({bands});
    assert.ok(html.includes(JSON.stringify({bands})));
    assert.match(html,/bandCount=bands.length/);
    assert.match(html,/band-count'\).value=String\(bandCount\)/);
  }
  assert.throws(()=>reportHtml({bands:['brown','black','invalid','gold']}),/Multiplier/);
});
test('invalid selection clears stale preferred-value text and browser matches existing GΩ display',()=>{
  const html=reportHtml();
  assert.match(html,/getElementById\('nearest'\).textContent='';/);
  assert.match(html,/if\(Math.abs\(v\)>=1e9\)return trim\(v\/1e9\)\+' GΩ'/);
  assert.equal(formatOhms(4700000000),'4.7 GΩ');
});
test('inline browser JavaScript parses without execution',async()=>{
  const {Script}=await import('node:vm');
  const script=reportHtml().match(/<script>\(function\(\)[\s\S]*?<\/script>/)[0].slice(8,-9);
  assert.doesNotThrow(()=>new Script(script));
});
test('exact report routes only and synthetic host reads no local reports',async()=>{
  const {isReportRoute}=await import('../src/report-route.mjs');
  const {readFile}=await import('node:fs/promises');
  assert.equal(isReportRoute('GET','/'),true);
  assert.equal(isReportRoute('GET','/resistor-vision.html'),true);
  for(const path of ['/private.html','/folder/resistor-vision.html','/resistor-vision.html?x=1'])assert.equal(isReportRoute('GET',path),false);
  assert.equal(isReportRoute('POST','/'),false);
  const source=await readFile(new URL('../src/render.mjs',import.meta.url),'utf8');
  assert.doesNotMatch(source,/readdir|readFile|createReadStream|findHtml/);
});
