import test from 'node:test';
import assert from 'node:assert/strict';
import { boards, trolleyAt, lateness, ROUND, STOP } from '../world/timetable.js';

test('the trolleybus one came with still stands at the stop, whenever that is',()=>{
  for (let t=0;t<3*ROUND;t+=0.7) {
    const late = lateness(t); assert.ok(late>=0 && late<ROUND);
    for (const later of [0,3,6]) assert.deepEqual(trolleyAt(t+late+later),[STOP,0],`${t} s`);
    assert.ok(!(trolleyAt(t+late+8)?.[1]===0),'and then it leaves');
  }
});

test('one gets on only beside a trolleybus that stands',()=>{
  const beside = { x:STOP,z:44.8 }; assert.ok(boards(beside,[STOP,0]));
  for (const trolley of [null,[STOP,2],[60,9]]) assert.ok(!boards(beside,trolley)); assert.ok(!boards({ x:STOP,z:36 },[STOP,0]));
});
