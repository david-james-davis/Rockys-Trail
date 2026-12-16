export type Task = { id:string, name:string, icon:number, time:string, minutes:number, steps:string[] }
export const kinds = ["Leash", "Focus", "Crate", "Explore", "Bedtime", "Custom"]
export const initialTasks:Task[] = [
  {id:'steps', name:'Leash confidence', time:'07:30', minutes:3, icon:0, steps:[
    "Start indoors on a surface with good grip. Let Rocky sniff his leash, then give him a tiny treat. Clip it to a comfortable harness if he’s relaxed.",
    "Keep the leash loose. Take one step away, say “yes” when he shifts toward you, and reward him at your side.",
    "If he lies down, pause. Reward a look or a weight shift, or finish there. Never tug him forward."
  ]},
  {id:'crate', name:'Crate games', time:'10:00', minutes:3, icon:2, steps:[
    "Secure the crate door open. Scatter a few pieces of kibble by the entrance and let Rocky investigate.",
    "If he goes in willingly, place another piece a little farther inside. Let him come right back out.",
    "Sit nearby. Reward a relaxed pause inside. Keep the door open if he looks uncertain."
  ]},
  {id:'name', name:'Name & focus', time:'13:00', minutes:2, icon:1, steps:[
    "Wait for a quiet moment when Rocky is awake but looking away.",
    "Say “Rocky” once in a cheerful voice. As soon as he turns, say “yes” and offer a tiny treat or a little play.",
    "Give him time to look away again. If he struggles to respond, move closer or try somewhere quieter."
  ]},
  {id:'sniff', name:'Sniff & stroll', time:'16:30', minutes:4, icon:3, steps:[
    "Pick a familiar, quiet spot at home or a safe yard your vet is comfortable with. A hallway works well too.",
    "Keep the leash slack. Let Rocky sniff and choose where to move. Reward one or two steps beside you with another sniff break.",
    "If he stops, check the surface, harness and surroundings. Go back to an easier spot. No distance target today."
  ]},
  {id:'bed', name:'Bedtime settling', time:'21:00', minutes:3, icon:4, steps:[
    "Offer a quiet potty trip first. Remove the leash, collar and harness before crate time. Keep Rocky’s sleep space near you.",
    "Let him choose to settle. If a closed door is still hard, secure it open inside a puppy-safe pen. Stay close. The timer is for the wind-down only.",
    "If he cries, check on him and offer a calm potty break. Help him settle again. If he’s distressed, stop confinement and use a safe space near you."
  ]},
]
export type Entry = { task:Task, done:boolean, spent:number, started:number|null, mood:string, note:string }
export type Plan = {routine?:Task[], special?:Task[]}
export type Profile = {age:number, asOf:string}
export type Data = { [key:string]: Entry | Plan | Profile | string }
export const firstAge = {age:16, asOf:'2026-12-16'}
export const dateKey = (date:Date) => [String(date.getFullYear()).padStart(4,'0'),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')
export const dateOf = (day:string) => new Date(day+'T12:00:00')
export function move(day:string,n:number) {
  const d = dateOf(day)
  d.setDate(d.getDate()+n)
  return dateKey(d)
}
export const displayDate = (day:string, opts:Intl.DateTimeFormatOptions={month:'short',day:'numeric'}) => dateOf(day).toLocaleDateString('en-US',opts)
export const longDate = (day:string) => displayDate(day,{month:'long', day:'numeric',weekday:'long'})
export const weekOf = (day:string) => Array.from({length:7},(_,i)=> move(day,i-(dateOf(day).getDay()+6)%7))
export function weekTitle(days:string[]) {
  const a = days[0], b = days[6]
  const start = displayDate(a,a.slice(0,4)===b.slice(0,4)?undefined:{month:'short',day:'numeric',year:'numeric'})
  const end=a.slice(0,7)===b.slice(0,7) ? Number(b.slice(8))+', '+b.slice(0,4) : displayDate(b,{month:'short',day:'numeric',year:'numeric'})
  return start+' – '+end
}
export function ageOn(profile:Profile,date:string) {
  const days = (Date.parse(date)-Date.parse(profile.asOf))/86400000
  return Math.max(0,profile.age+Math.floor(days/7))
}
export function timeLabel(time:string) {
  const h = Number(time.slice(0,2))
  return (h%12||12)+time.slice(2)+(h>=12?' PM':' AM')
}
export const clock = (ms:number) => {
  const secs=Math.ceil(ms/1000)
  return [Math.floor(secs/60),secs%60].map(n=>String(n).padStart(2,'0')).join(':')
}
export const asTime = (ms:number) => {
  const sec = Math.floor(ms/1000)
  if(sec===0) return "0 min"
  if(sec<60) return sec+" sec"
  return Math.floor(sec/60)+" min"+(sec%60?" "+sec%60+" s":"")
}
export const logKey = (day:string,id:string) => 'log:'+day+':'+id
export const emptyEntry = (task:Task):Entry => ({task,done:false,spent:0,started:null,mood:'',note:''})
export const elapsed = (e:Entry,now:number) => Math.min(e.task.minutes*60000,e.spent+(e.started===null?0:Math.max(0,now-e.started)))
export const hasLog = (e:Entry) => !!(e.done||e.note||e.mood||e.started||e.spent)
export const sorted = (tasks:Task[]) => [...tasks].sort((a,b)=>a.time.localeCompare(b.time))
export function routine(data:Data,day:string) {
  const key=Object.keys(data).filter(k=>k.startsWith('plan:')&& k<='plan:'+day && (data[k] as Plan).routine).sort().pop()
  return (key && (data[key] as Plan).routine) || initialTasks
}
export function planned(data:Data,day:string) {
  return (data['plan:'+day] as Plan|undefined)?.special ?? routine(data,day)
}
export function entries(data:Data,day:string) {
  const tasks = [...planned(data,day)]
  // A later schedule change must never hide or relabel a recorded session.
  for(const k in data) if(k.startsWith('log:'+day+':')) {
    const e=data[k] as Entry
    if(hasLog(e) && !tasks.some(t=>t.id===e.task.id)) tasks.push(e.task)
  }
  return tasks.map(t=>{
    const saved=data[logKey(day,t.id)] as Entry|undefined
    return (saved&&hasLog(saved)) ? saved : emptyEntry(t)
  }).sort((a,b)=>a.task.time.localeCompare(b.task.time))
}
export function weekStats(data:Data,day:string,now:number) {
  const rows = weekOf(day).map(date=>{
    const list=entries(data,date)
    const count=list.filter(e=>e.done).length
    return {date,list,count,total:list.length,ms:list.reduce((s,e)=>s+elapsed(e,now),0),note:(data['note:'+date]||'') as string}
  })
  return {rows, count:rows.reduce((s,r)=>s+r.count,0), ms:rows.reduce((s,r)=>s+r.ms,0), active:rows.filter(r=>r.count>0).length}
}
