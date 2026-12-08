/**
 * Interaction logic tests using the actual HTML and application module.
 * jsdom does not render CSS, implement native modal focus trapping, or supply
 * real visibility events. Those still need the manual browser checklist.
 */
import {test, beforeEach, afterEach} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {JSDOM, VirtualConsole} from 'jsdom';
import {STORAGE_KEY,encodePlan} from '../src/storage.mjs';
import {defaults} from '../src/engine.mjs';

const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
let dom, $, now, interval, errors, saved, sequence=0;
const globalNames=['document','FormData','performance','setInterval'];

beforeEach(async()=>{
 saved=Object.fromEntries(globalNames.map(name=>[name,Object.getOwnPropertyDescriptor(globalThis,name)]));
 await mount();
});
async function mount(seed=null){
 if(dom)dom.window.close();
 now=0;errors=[];
 const console=new VirtualConsole();console.on('jsdomError',error=>errors.push(error));
 dom=new JSDOM(html,{url:'http://localhost:5173',pretendToBeVisual:true,virtualConsole:console});
 const w=dom.window;
 if(seed!==null)w.localStorage.setItem(STORAGE_KEY,seed);
 // Deliberate test shims: verify state transitions, not native modal behaviour.
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
 w.HTMLDialogElement.prototype.close=function(){this.open=false;};
 w.HTMLElement.prototype.scrollIntoView=function(){};
 Object.defineProperty(globalThis,'document',{value:w.document,configurable:true});
 Object.defineProperty(globalThis,'FormData',{value:w.FormData,configurable:true});
 Object.defineProperty(globalThis,'performance',{value:{now:()=>now},configurable:true});
 Object.defineProperty(globalThis,'setInterval',{value:callback=>{interval=callback;return 1;},configurable:true});
 $=selector=>w.document.querySelector(selector);
 // Each test gets a fresh module instance and independent application state.
 await import(new URL(`../src/app.mjs?test=${++sequence}`,import.meta.url));
}
afterEach(()=>{
 dom.window.close();
 for(const name of globalNames){if(saved[name])Object.defineProperty(globalThis,name,saved[name]);else delete globalThis[name];}
 assert.deepEqual(errors,[], 'No unhandled interface errors');
});
// Explicit focus approximates keyboard activation without claiming key-event coverage.
function activate(selector){const control=$(selector);assert.ok(control,selector);assert.ok(!control.disabled,`${selector} is enabled`);control.focus();control.click();}
function change(selector,value,event='change'){$(selector).value=String(value);$(selector).dispatchEvent(new dom.window.Event(event,{bubbles:true}));}
function task(id){return $(`#tasks [data-id="${id}"][data-action="edit"]`).closest('article');}
function edit(id,fields){activate(`#tasks [data-id="${id}"][data-action="edit"]`);for(const [key,value] of Object.entries(fields))$('#task-form').elements[key].value=value;$('#task-form button[type="submit"]').click();}
function finish(){activate('#start');activate('#finish');}
function preview(){activate('#review-form button[type="submit"]');}
function remaining(value){change('#review-remaining',value,'input');}
function visible(hidden){Object.defineProperty(document,'hidden',{value:hidden,configurable:true});document.dispatchEvent(new dom.window.Event('visibilitychange'));}


/* Assignment 3: Student authority evaluation */

for (const cap of [5, 10, 15]) {
  test(`A3: no shorter-block suggestion at ${cap} minutes`, () => {
    change('#cap', cap);
    activate('#sim-example');

    assert.equal($('#accept'), null);
    assert.equal($('#cap').value, String(cap));
    assert.match(
      $('#suggestion').textContent,
      /No shorter-block change/
    );
  });
}

for (const cap of [16, 25, 42, 240]) {

  test(`A3: suggestion preserves ${cap} until confirmation`, () => {
    change('#cap', cap);
    activate('#sim-example');

    assert.ok($('#accept'));
    assert.equal($('#cap').value, String(cap));
  });

  test(`A3: accept and undo restore ${cap}`, () => {
    change('#cap', cap);
    activate('#sim-example');

    activate('#accept');
    assert.equal($('#cap').value, '15');

    activate('#undo');
    assert.equal($('#cap').value, String(cap));
  });

  test(`A3: rejection preserves ${cap}`, () => {
    change('#cap', cap);
    activate('#sim-example');

    activate('#reject');

    assert.equal($('#cap').value, String(cap));
    assert.match(
      $('#suggestion').textContent,
      /rejected/
    );
  });
}

