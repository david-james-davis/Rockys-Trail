'use client'

import { useEffect,useState } from 'react'
import {
  CalendarDays, ChartColumn, BookOpen, Clock3, Play, Pause, RotateCcw, Check, LoaderCircle,
  ChevronDown, Pencil, NotebookPen, PawPrint, LockKeyhole, Sun, Moon, CloudSun
} from 'lucide-react'
import {
  ageOn, firstAge, dateKey, entries, elapsed, clock, logKey, longDate, weekStats,
  timeLabel, displayDate, type Entry, type Profile
} from './model'
import { useRecords, type Save } from './storage'
import { Art,Avatar,Brand,Modal } from './shared'
import { PlanEditor, ProfileEditor } from './editor'
import { WeekSummary, Progress, Guide } from './progress'

type Page='Daily plan'|'Progress'|'Training guide'
const views=[['Daily plan',CalendarDays],['Progress',ChartColumn],['Training guide',BookOpen]] as const
const tags=['Leash skills','Focus','Crate training','Leash skills','Crate training','Practice']
const tips=[
  'If Rocky sits down on a walk, give him a moment to sniff. Reward even one step he chooses to take toward you.',
  'Keep the crate door secured open during practice. Let Rocky decide when to go in and when to come out.',
  'Try a quiet “yes” the moment Rocky looks at you, then reward him right by your side.',
  'Practice in a quiet hallway first. A few loose-leash steps at home count as a walk lesson.',
  'At night, check on Rocky if he cries. A quiet potty break and a little company may help him settle.',
  'Watch for a loose body and soft eyes. If Rocky seems worried, make the next attempt easier.',
  'End a session while Rocky is still enjoying it. Finishing before the timer rings is fine.'
]
function Hero({list,day,today,now}:{list:Entry[],day:string,today:string,now:number}){
  const n=list.filter(e=>e.done).length
  const minutes=list.reduce((s,e)=>s+e.task.minutes,0)
  const hour = new Date(now).getHours()
  const part=hour<12?'morning':hour<17?'afternoon':'evening'
  const Icon=day!==today?CalendarDays:part==='morning'?Sun:part==='afternoon'?CloudSun:Moon
  return <section className="hero">
    <div className="landscape"/>
    <div className={'heroText '+part}>
      <div className="overline"><Icon size={19}/>{longDate(day)}</div>
      <h1>{day===today?<>Good {part}, <span>David!</span></>:'Rocky’s daily plan'}</h1>
      <div className="trackline">
        <span>{list.length?<><b>{n} of {list.length}</b> {list.length===1?'session':'sessions'} complete</>:'Rest day'}</span>
        {minutes>0&&<><i/><span>{minutes} min planned</span></>}
      </div>
      <div className="dailyprogress"><div className="meter" role="progressbar" aria-label="Daily session completion" aria-valuenow={list.length?Math.round(n*100/list.length):0}><span style={{width:(list.length?100*n/list.length:0)+'%'}}/></div><PawPrint size={22} fill="currentColor" strokeWidth={1.6}/></div>
    </div>
  </section>
}

function Session({entry,day,now,save,isOpen,toggle,note}:{entry:Entry,day:string,now:number,save:Save,isOpen:boolean,toggle:()=>void,note:(e:Entry)=>React.ReactNode}){
  const {task:t,started,done,mood}=entry
  const left=t.minutes*60000-elapsed(entry,now)
  const active=started!==null&&left>0
  const finished=left===0
  const [confirm,setConfirm]=useState(false)
  const change=(patch:Partial<Entry>)=>save(logKey(day,t.id),{...entry,...patch})
  function handleCheck(){
    change({done:!done,started:null,spent:elapsed(entry,Date.now())})
  }
  function timer(){
    if(finished){setConfirm(true);return}
    if(active){change({started:null,spent:elapsed(entry,Date.now())});return}
    change({started:Date.now()})
  }
  const action=finished?'Reset':active?'Pause':entry.spent?'Resume':'Start'
  return <article className={'session panel'+(done?' complete':'')+(isOpen?' expanded':'')+(active?' active':'')}>
    <div className="sessionbar">
      <label className="checkbox">
        <input type="checkbox" aria-label={t.name+' completed'} checked={done} onChange={handleCheck}/>
        <span>{done&&<Check strokeWidth={3} size={16}/>}</span>
      </label>
      <button className="sessionmain" onClick={toggle} aria-expanded={isOpen} aria-label={t.name+' instructions'}>
        <Art icon={t.icon}/>
        <span className="taskcopy"><strong>{t.name}</strong>
          <span className="taskmeta"><span><Clock3 size={14}/>{timeLabel(t.time)}</span><i/><span className={'tag kind'+t.icon}>{tags[t.icon]}</span>{(entry.note||entry.mood)&&<NotebookPen size={15} aria-label="Check-in saved"/>}</span>
        </span>
      </button>
      <button className={'timer'+(active?' ticking':'')} onClick={timer} aria-label={action+' '+t.name+' timer'} title={action+' timer'}>
        {finished?<RotateCcw size={15}/>:active?<Pause size={15} fill="currentColor"/>:<Play size={15} fill="currentColor"/>}
        <span>{clock(left)}</span>
      </button>
      <button className="plain expand" aria-label={(isOpen?'Collapse ':'Expand ')+t.name} aria-expanded={isOpen} onClick={toggle}><ChevronDown size={20}/></button>
    </div>
    {finished&&!done&&<p className="timerend" role="status">Time for a break. Check the session off when you’re done.</p>}
    {isOpen&&<div className="detail">
      <div className="flexbetween"><h3>How to practice</h3>
        {left<t.minutes*60000&&<button className="textbtn" onClick={()=>setConfirm(true)}><RotateCcw size={15}/>Reset timer</button>}
      </div>
      {t.steps.length?<ol>{t.steps.map((s,i)=><li key={i}>{s}</li>)}</ol>:<p>Try one easy step and reward Rocky’s effort. Stop if he seems tired or worried.</p>}
      <div className="checkin"><h3>How did Rocky feel?</h3>
        <div className="moods">{['Relaxed','Unsure','Stressed'].map(m=><button key={m} aria-pressed={mood===m} onClick={()=>change({mood:mood===m?'':m})}>{m}</button>)}</div>
        {note(entry)}
      </div>
    </div>}
    {confirm&&<Modal title="Reset timer?" close={()=>setConfirm(false)}>
      <div className="modalbody">This clears the timed minutes for {t.name} on {displayDate(day)}. Notes and completion stay as they are.</div>
      <div className="actions"><button className="secondary" onClick={()=>setConfirm(false)}>Cancel</button><button className="primary" onClick={()=>{change({spent:0,started:null});setConfirm(false)}}>Reset timer</button></div>
    </Modal>}
  </article>
}

export default function Home(){
  const {data,save,pending,error,conflict,resolve,retry}=useRecords()
  const [now,setNow]=useState(0)
  const [selected,setSelected]=useState('')
  const [tab,setTab]=useState<Page>('Daily plan')
  const [panel,setPanel]=useState<'schedule'|'profile'|null>(null)
  const [open,setOpen]=useState('')
  const [drafts,setDrafts]=useState<Record<string,string>>({})
  const [saved,setSaved]=useState('')
  const unsaved=Object.keys(drafts).length>0
  useEffect(()=>{
    if(!unsaved)return
    const guard=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=true}
    window.addEventListener('beforeunload',guard)
    return()=>window.removeEventListener('beforeunload',guard)
  },[unsaved])
  useEffect(()=>{
    function tick(){setNow(Date.now())}
    tick()
    const id=setInterval(tick,1000)
    document.addEventListener('visibilitychange',tick)
    return()=>{clearInterval(id);document.removeEventListener('visibilitychange',tick)}
  },[])
  useEffect(()=>{if(saved&&!pending){const id=setTimeout(()=>setSaved(''),2300);return()=>clearTimeout(id)}},[saved,pending])
  if(!now||!data)return <main className="loading"><Brand/>{error?<><p role="alert">{error}</p><button onClick={retry} className="primary">Try again</button></>:<LoaderCircle className="spinner" aria-label="Loading training plan"/>}</main>
  const today=dateKey(new Date(now))
  const day=selected||today
  const age=ageOn((data.profile||firstAge) as Profile,today)
  const list=entries(data,day)
  const stats=weekStats(data,day,now)
  function change(d:string){setSelected(d===today?'':d);setOpen('')}
  function go(t:Page){setTab(t);window.scrollTo(0,0)}
  function note(e?:Entry){
    const key=e?logKey(day,e.task.id):'note:'+day
    const stored=e?e.note:(data![key]||'') as string
    const value=drafts[key]??stored
    const savedNow=saved===key&&!pending&&!error&&!conflict&&drafts[key]===undefined
    function record(){
      save(key,e?{...e,note:value.trim()}:value.trim())
      setSaved(key)
      setDrafts(prev=>{const next={...prev};delete next[key];return next})
    }
    return <div className={e?'inlineNote':'dailyNote'}>
      <textarea aria-label={e?e.task.name+' notes':'Daily notes'} maxLength={e?1500:4000} rows={e?2:4}
        value={value} placeholder={e?'What helped this time?':'How did Rocky do today? Jot down wins, challenges, or things to try…'}
        onChange={ev=>{const v=ev.target.value;setDrafts(prev=>{const next={...prev,[key]:v};if(v===stored)delete next[key];return next});setSaved('')}}/>
      <div className="notefoot">{stored&&drafts[key]===undefined&& !savedNow?<span><Check size={14}/>Saved</span>:<span>{drafts[key]!==undefined?'Unsaved':''}</span>}
        <button className={'primary'+(savedNow?' success':'')} onClick={record} disabled={drafts[key]===undefined} aria-live="polite">{savedNow?<><Check size={16}/>Saved</>:saved===key&&pending?'Saving…':e?'Save session note':'Save note'}</button>
      </div>
    </div>
  }
  return <>
    <header><div className="wrap topbar">
      <button className="home" onClick={()=>{change(today);go('Daily plan')}}><Brand/></button>
      <nav aria-label="Main">{views.map(([name,Icon])=><button key={name} onClick={()=>go(name)} aria-current={tab===name?'page':undefined}><Icon/>{name}</button>)}</nav>
      <button className="profile" onClick={()=>setPanel('profile')} aria-label="Rocky’s profile"><Avatar/><span><b>Rocky</b><small>{age} weeks old</small></span><ChevronDown size={17}/></button>
    </div></header>
    {error&&<div className="notice" role="alert">{error}<button className="textbtn" onClick={retry}>Retry</button></div>}
    {conflict&&<Modal title="Another device made a change" close={()=>resolve(false)}><div className="modalbody">An update to this {conflict.key.split(':')[0]} was saved elsewhere. Choose which version to keep.</div><div className="actions"><button className="secondary" onClick={()=>resolve(false)}>Use saved version</button><button className="primary" onClick={()=>resolve(true)}>Keep my change</button></div></Modal>}
    {tab==='Daily plan'?<main className="wrap daily">
      <Hero day={day} today={today} list={list} now={now}/>
      <div className="dailygrid">
        <section className="sessions">
          <div className="sessionhead"><h2>{day===today?'Today’s schedule':displayDate(day,{weekday:'short',month:'short',day:'numeric'})}</h2>
            <div>{day!==today&&<button className="textbtn" onClick={()=>change(today)}>Today</button>}<button className="secondary" onClick={()=>setPanel('schedule')}><Pencil size={16}/>Edit schedule</button></div>
          </div>
          <div className="sessionslist">{list.map(e=><Session key={logKey(day,e.task.id)} entry={e} day={day} now={now} save={save} isOpen={open===logKey(day,e.task.id)} toggle={()=>setOpen(open===logKey(day,e.task.id)?'':logKey(day,e.task.id))} note={note}/>)}
          {!list.length&&<div className="panel rest"><Art icon={4}/><h3>Rest day</h3><p>No planned sessions. Use Edit schedule to add one.</p></div>}</div>
          <div className="tip"><Art icon={5}/><div><h3>Training tip</h3><p>{tips[new Date(day+'T12:00:00').getDay()]}</p></div></div>
        </section>
        <aside><WeekSummary day={day} stats={stats} today={today} change={change} progress={()=>go('Progress')}/>
          <section className="panel notes"><div className="panelhead"><h2><NotebookPen/>{day===today?'Daily notes':'Notes · '+displayDate(day)}</h2></div>{note()}</section>
        </aside>
      </div>
    </main>:tab==='Progress'?<Progress stats={stats} day={day} today={today} change={change} openDay={d=>{change(d);go('Daily plan')}} now={now}/>:<Guide age={age}/>}
    <footer className="wrap"><span><LockKeyhole size={14}/>Saved on this device</span><span role="status">{pending?'Saving…':error?'Save failed':unsaved?'Unsaved notes':'Saved on this device'}</span></footer>
    {panel==='schedule'&&<PlanEditor data={data} today={today} day={day} save={save} close={()=>setPanel(null)}/>}
    {panel==='profile'&&<ProfileEditor age={age} today={today} save={save} close={()=>setPanel(null)}/>}
  </>
}
