import { test } from 'node:test'
import assert from 'node:assert/strict'
import {clock,weekTitle,weekStats,weekOf,ageOn,firstAge,move,entries,initialTasks,emptyEntry,elapsed,logKey,planned} from '../src/model.ts'
const day='2026-12-16'
test('daily plan uses calendar dates across months, DST, Mondays, and New Year',()=>{
  assert.equal(weekOf(day)[0],'2026-12-14')
  assert.equal(weekOf('2027-01-03')[0],'2026-12-28')
  assert.equal(move('2027-03-14',1),'2027-03-15')
  assert.equal(ageOn(firstAge,day),16)
  assert.equal(ageOn(firstAge,move(day,7)),17)
})
test('timer handles pauses, resuming after reload, and expiration with a closed tab',()=>{
  const start={...emptyEntry(initialTasks[0]),started:1000}
  assert.equal(clock(180000-elapsed(start,21001)),'02:40')
  const paused={...start,started:null,spent:elapsed(start,21000)}
  assert.equal(elapsed(paused,45000),20000)
  assert.equal(elapsed(JSON.parse(JSON.stringify({...paused,started:45000})),50000),25000)
  assert.equal(elapsed(start,600000),180000)
  assert.equal(start.done,false)
})
test('edits preserve records and support special days and rest days',()=>{
  const data={['plan:'+day]:{routine:initialTasks.slice(1)},'plan:2026-12-17':{special:[]}}
  assert.equal(planned(data,'2026-12-15').length,5)
  assert.equal(planned(data,day).length,4)
  assert.equal(planned(data,'2026-12-17').length,0)
  assert.equal(planned(data,'2026-12-18').length,4)
  const t=initialTasks[0]
  data[logKey(day,t.id)]={...emptyEntry(t),note:'Walked two steps'}
  assert.equal(entries(data,day)[0].note,'Walked two steps')
  assert.equal(entries(data,day).length,5)
})
test('week counts actual checkmarks, active days and only recorded time',()=>{
  const data={'note:2026-12-16':'First try'}
  for(const date of [day,move(day,1),move(day,8)])for(const task of initialTasks.slice(0,2)){
    data[logKey(date,task.id)]={...emptyEntry(task),done:true,spent:10000}
  }
  const {active,rows,count,ms}=weekStats(data,day,100000)
  assert.equal(count,4)
  assert.equal(active,2)
  assert.equal(ms,40000)
  assert.equal(rows[2].note,'First try')
})
test('week date labels use natural ranges',()=>{
 assert.equal(weekTitle(weekOf(day)), 'Dec 14 – 20, 2026')
 assert.equal(weekTitle(weekOf('2027-01-01')), 'Dec 28, 2026 – Jan 3, 2027')
 assert.equal(weekTitle(weekOf('2027-04-01')), 'Mar 29 – Apr 4, 2027')
})
