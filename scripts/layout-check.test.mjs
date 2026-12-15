import test from 'node:test';
import assert from 'node:assert/strict';
import { measure, validate } from './layout-check.mjs';

const pair = {id:'metric', kind:'pair', scope:'.row', first:'b', second:'span', maxGap:16, layout:'inline'};
test('requires explicit limits, unique IDs, known fields and complete row coverage', () => {
  validate([pair]);
  for (const invalid of [[],[pair,pair],[{...pair,maxGap:-1}],[{...pair,each:'li'}],
    [{...pair,layout:'horizontal'}],[{...pair,maxGap:Infinity}],[{...pair,typo:true}]]) {
    assert.throws(() => validate(invalid));
  }
});

test('preserves unknown, review and match as distinct outcomes', () => {
  function box(left,top=0,width=50) {
    return {getBoundingClientRect:()=>({left,right:left+width,top,bottom:top+20,width,height:20}),
      checkVisibility:()=>true};
  }
  const nodes = {b:[box(0)],span:[box(62)]};
  const root = {...box(0,0,300),querySelectorAll:key=>nodes[key] ?? []};
  const document = {querySelectorAll:key=>key==='.row' ? [root] : []};
  // Exercise the same closure-free serialization as session:eval with a tiny DOM fixture.
  const read = Function('document','getComputedStyle','innerWidth','innerHeight',
    'return (' + measure.toString() + ')')(
      document,()=>({writingMode:'horizontal-tb',direction:'ltr'}),320,600);
  const status = check=>read([check]).results[0].status;
  assert.equal(status(pair),'match');
  nodes.span = [box(85)];
  assert.equal(status(pair),'review');
  nodes.span = [box(45)];
  assert.equal(status({...pair,layout:'either'}),'review');
  nodes.span = [box(0,30)];
  assert.equal(status(pair),'review');
  assert.equal(status({...pair,layout:'either'}),'match');
  nodes.span.push(box(60));
  assert.equal(status(pair),'unmeasured');
  nodes.span = [];
  assert.equal(status(pair),'unmeasured');
  assert.equal(status({...pair,each:'li',count:2}),'unmeasured');
});
