import {test} from 'node:test';
import assert from 'node:assert/strict';
import {recordEvent} from '../app/src/stores/session.js';
test('no events are shared before consent, or while sharing is paused',()=>{
 const state={consent:'pending',sharing:true,events:[]};
 assert.equal(recordEvent(state,'left','market'),false);
 state.consent='approved';state.sharing=false;
 assert.equal(recordEvent(state,'returned'),false);
 assert.deepEqual(state.events,[]);
 state.sharing=true;
 assert.equal(recordEvent(state,'returned'),true);
 assert.equal(state.events.length,1);
});
