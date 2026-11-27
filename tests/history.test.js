import {test} from 'node:test';
import assert from 'node:assert/strict';
import {completeQuestion,completeWalk} from '../app/src/services/history.js';

const state=()=>({consent:'approved',sharing:true,shareQuestions:false,questions:[],outings:[],events:[],walk:null});
test('questions stay private unless explicitly enabled, and paused records are not backfilled',()=>{
 const s=state();
 completeQuestion(s,'Q1','A1','en',1000);
 assert.equal(s.events.length,0);
 s.shareQuestions=true;
 completeQuestion(s,'Q2','A2','en',2000);
 assert.equal(s.events[0].question,'Q2');
 s.sharing=false;
 completeQuestion(s,'Q3','A3','en',3000);
 s.sharing=true;
 assert.equal(s.events.length,1);
 assert.equal(s.questions.length,3);
 assert.equal(s.questions[0].shared,false);
 s.consent='pending';completeQuestion(s,'Q4','A4','en',4000);
 assert.equal(s.events.length,1);
});
test('completed outings persist independently, exclude pauses and cannot finish twice',()=>{
 const s=state();
 s.walk={id:'first',started:1000,destination:'market',paused:true,pausedAt:6000,pausedMs:2000,shareSummary:true};
 const first=completeWalk(s,10000);
 assert.equal(first.activeMs,3000);
 assert.equal(s.events[0].outing.id,'first');
 assert.equal(s.walk,null);
 assert.equal(completeWalk(s,11000),null);
 assert.equal(s.outings.length,1);
 s.sharing=false;
 s.walk={id:'second',started:12000,destination:'park',paused:false};
 completeWalk(s,14000);
 assert.equal(s.outings.length,2);
 assert.equal(s.outings[0].activeMs,2000);
 assert.equal(s.events.length,1);
 assert.equal(s.completedWalk.id,'second');
});
test('home updates do not expose outing details after a sharing pause',()=>{
 const s=state();s.walk={started:1000,destination:'cafe',paused:false,shareSummary:false};
 completeWalk(s,10000);
 assert.equal(s.events[0].type,'returned');
 assert.equal(s.events[0].outing,undefined);
 assert.equal(s.outings[0].destination,'cafe');
});
