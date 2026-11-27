import {test} from 'node:test';
import assert from 'node:assert/strict';
import {elapsedWalkMs, toggleWalkPause} from '../app/src/services/walkClock.js';

test('pause freezes elapsed time and repeated resumes exclude all paused intervals',()=>{
 const walk={started:1000,paused:false};
 assert.equal(elapsedWalkMs(walk,3500),2500);
 toggleWalkPause(walk,3500);
 assert.equal(elapsedWalkMs(walk,20000),2500);
 const restored=JSON.parse(JSON.stringify(walk));
 assert.equal(elapsedWalkMs(restored,30000),2500);
 toggleWalkPause(restored,30000);
 assert.equal(elapsedWalkMs(restored,31000),3500);
 toggleWalkPause(restored,32000);
 assert.equal(elapsedWalkMs(restored,40000),4500);
 toggleWalkPause(restored,42000);
 assert.equal(elapsedWalkMs(restored,43000),5500);
});

test('no outing and an older running outing have valid durations',()=>{
 assert.equal(elapsedWalkMs(null,10000),0);
 assert.equal(elapsedWalkMs({started:1000,paused:false},4000),3000);
});
