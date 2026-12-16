import { ChartNoAxesColumn, CircleCheckBig, Timer, CalendarCheck, NotebookPen, ChevronDown } from 'lucide-react'
import { asTime, displayDate, longDate, weekStats, weekOf, weekTitle, move, elapsed } from './model'
import { Art, WeekNav, Avatar } from './shared'

type Weekly=ReturnType<typeof weekStats>
type Props = {stats:Weekly,day:string,today:string,change:(d:string)=>void}
export function WeekSummary({stats,day,today,change,progress}:Props&{progress:()=>void}) {
  const start=stats.rows[0].date
  const monday=weekOf(today)[0]
  const title=start===monday?'This week':start===move(monday,-7)?'Last week':start===move(monday,7)?'Next week':'Week view'
  return <section className="panel miniweek">
    <div className="panelhead"><h2><ChartNoAxesColumn/>{title}</h2>
      <button className="textbtn" onClick={progress}>View progress</button></div>
    <WeekNav day={day} change={change}/>
    <div className="weekdays">{stats.rows.map(r=><button key={r.date} onClick={()=>{change(r.date);if(window.matchMedia("(max-width:780px)").matches)window.scrollTo(0,0)}} className={day===r.date?'selected':''} aria-pressed={day===r.date} aria-label={longDate(r.date)+', '+r.count+' of '+r.total+' complete'}>
      <span>{displayDate(r.date,{weekday:'short'})}</span>
      <b className={today===r.date?'today':''} style={{background:'conic-gradient(var(--leaf) '+(r.total?100*r.count/r.total:0)+'%, #e5e9e5 0%)'}}><span>{Number(r.date.slice(-2))}</span></b>
    </button>)}</div>
    <div className="miniTotals">
      <div><strong>{stats.count}</strong><span>Sessions</span></div>
      <div><strong>{asTime(stats.ms)}</strong><span>Timed</span></div>
      <div><strong>{stats.active}<span>/7</span></strong><span>Active days</span></div>
    </div>
  </section>
}

export function Progress({stats,day,today,change,openDay,now}:Props&{openDay:(d:string)=>void,now:number}){
  const journal=stats.rows.filter(r=>r.note||r.list.some(e=>e.mood||e.note))
  return <main className="wrap subpage">
    <div className="pagehead"><h1>Weekly progress</h1><div className="switchweek">
      {weekOf(day)[0]!==weekOf(today)[0]&&<button className="textbtn" onClick={()=>change(today)}>This week</button>}
      <WeekNav day={day} change={change}/></div>
    </div>
    <div className="metrics">
      <div><CircleCheckBig/><div>Sessions completed<strong>{stats.count}</strong></div></div>
      <div><Timer/><div>Time on timers<strong>{asTime(stats.ms)}</strong></div></div>
      <div><CalendarCheck/><div>Active days<strong>{stats.active} / 7</strong></div></div>
    </div>
    <div className="dashboard">
      <section className="panel fullweek"><h2>Daily sessions</h2>
        <div className="bars">{stats.rows.map(r=><button aria-label={'Open '+longDate(r.date)+', '+r.count+' of '+r.total+' sessions done'} key={r.date} onClick={()=>openDay(r.date)}>
          <strong>{r.total?r.count+'/'+r.total:'Rest'}</strong>
          <span className="column"><span style={{height:(r.total?100*r.count/r.total:0)+'%'}}/></span>
          <b className={r.date===today?'current':''}>{displayDate(r.date,{weekday:'short'})}</b><span>{Number(r.date.slice(-2))}</span>
        </button>)}</div>
        <p className="helper">Choose a day to see its plan. Active days count at least one checked session. Time includes only recorded timers.</p>
      </section>
      <section className="panel"><h2>Rocky’s comfort</h2>
        <p className="helper">Use the check-in under each exercise to track how Rocky felt.</p>
        <div className="feelings">{['Relaxed','Unsure','Stressed'].map((m,i)=>{
          const list=stats.rows.flatMap(r=>r.list).filter(e=>e.mood)
          const n=list.filter(e=>e.mood===m).length
          return <div key={m}><div className="flexbetween">{m}<b>{n}</b></div><div className={'comfort meter c'+i}><span style={{width:(list.length?100*n/list.length:0)+'%'}}/></div></div>
        })}</div>
      </section>
    </div>
    <section className="panel journal"><h2><NotebookPen/>Weekly journal</h2>
      {!journal.length?<div className="empty"><p>Daily notes and session check-ins for {weekTitle(weekOf(day))} will appear here.</p><button className="secondary" onClick={()=>openDay(day)}>Open daily plan</button></div>:journal.map(r=><article key={r.date}>
        <div className="flexbetween"><h3>{longDate(r.date)}</h3><button className="textbtn" onClick={()=>openDay(r.date)}>Open day</button></div>
        {r.note&&<p>{r.note}</p>}
        {r.list.filter(e=>e.note||e.mood).map(e=><div key={e.task.id} className="journalitem"><Art icon={e.task.icon}/><div><b>{e.task.name}</b>{e.mood&&<span className="moodlabel">{e.mood}</span>}{elapsed(e,now)>0&&<small> · {asTime(elapsed(e,now))}</small>}{e.note&&<p>{e.note}</p>}</div></div>)}
      </article>)}
    </section>
  </main>
}

const articles=[
  {icon:0,title:'When Rocky plants his paws', lead:'Make one willing step the whole goal.',parts:[
    ['Begin somewhere familiar','Let him investigate the leash indoors and reward a glance or sniff. Check that his harness fits without rubbing. Hold the leash loosely and reward him for choosing to stand near you.'],
    ['Invite a step','Turn a little sideways, move one step away and praise any movement toward you. Give a small treat by your leg, then let him sniff. If he lies down, pause and give him room. Never drag him.'],
    ['When to stop','A frozen posture, tucked tail or turning away can mean it’s too much. Move to a quieter spot or end practice. For persistent reluctance, a sudden change, limping or signs of pain, pause walks and contact your vet.']
  ]},
  {icon:2,title:'Getting comfortable in the crate',lead:'Keep the first visits voluntary and brief.',parts:[
    ['Prepare his space','Choose a crate where Rocky can stand comfortably, turn and lie stretched out. Recheck the fit as he grows. Remove anything that can snag, including his collar, harness and leash.'],
    ['Practice while he’s awake','Secure the door open and offer kibble near the entrance. Let him wander in and out. Reward calm pauses. The crate should always feel safe, so never use it as punishment.'],
    ['Try a tiny change','When he readily settles inside, touch the door, reward him and let go. If he stays relaxed, try a moment with it closed while you stay close. Open it before he worries. Change one thing at a time.']
  ]},
  {icon:4,title:'If he howls at night',lead:'Check his needs and help him settle near you.',parts:[
    ['Wind down','Offer a last quiet potty trip. Keep his sleeping area near your bed. If the crate door is still difficult, use an open crate secured inside a puppy-safe pen. The timer covers your routine, never the length of confinement.'],
    ['Respond calmly','If Rocky wakes or cries, check on him. Take him out quietly for a potty break if needed. Keep lights low, skip play and settle nearby again. Don’t leave him to cry it out.'],
    ['Recognize distress','Frantic scratching, repeated escape attempts or escalating cries mean stop confinement safely. Use a secure space beside you and get guidance from your vet or a qualified reward-based trainer before continuing.']
  ]},
  {icon:3,title:'Growing at his own pace',lead:'Keep practice gentle for a growing Bernese.',parts:[
    ['Short and easy','A few relaxed moments count. Give Rocky time for sleep, play and potty breaks between sessions. Favor sniffing and self-paced movement over long hikes, forced jogging or repetitive jumping.'],
    ['Choose a safe setting','Ask your vet where he can explore given his vaccinations and local risks. Start somewhere quiet and familiar. Let him watch new sights from a comfortable distance.'],
    ['Watch his body language','Try an extra step or a little more distance only when he is loose and choosing to participate. If he gets tense, go back to something easy. His age alone doesn’t determine readiness.']
  ]},
  {icon:5,title:'Rewards and check-ins',lead:'Recognize small choices and record what helps.',parts:[
    ['Mark the moment','Say “yes” the instant Rocky does something you like, then offer a small piece of his kibble, quiet praise or a chance to sniff. Pick something he enjoys.'],
    ['Keep a useful note','Write what happened just before he stopped, how he responded and what helped. For example, “Froze near the driveway. Took two steps with a loose leash in the hall.”'],
    ['Make the next plan','Look for a pattern across the week. Repeat comfortable sessions. If you see more worry, shorten the practice or reduce distractions. There’s no deadline for a skill.']
  ]}
]
export function Guide({age}:{age:number}){
  return <main className="wrap subpage guide">
    <div className="pagehead"><h1>Training guide</h1></div>
    <div className="guideintro"><Avatar/><div><h3>Rocky · {age} weeks old</h3><p>Follow his comfort level. Treat the timers as gentle reminders to take a break, and finish earlier whenever he needs it.</p></div></div>
    {articles.map(a=><details key={a.title} className="panel"><summary><Art icon={a.icon}/><div><h2>{a.title}</h2><p>{a.lead}</p></div><ChevronDown/></summary>
      <div className="bodycopy">{a.parts.map(([heading,text])=><div key={heading}><h3>{heading}</h3><p>{text}</p></div>)}</div>
    </details>)}
    <section className="sources"><h2>Further reading</h2>
      <a href="https://www.dogstrust.org.uk/dog-advice/puppy/first-walk" target="_blank" rel="noreferrer">Dogs Trust · First walks</a>
      <a href="https://www.dogstrust.org.uk/dog-advice/training/home/crate-training" target="_blank" rel="noreferrer">Dogs Trust · Crate training</a>
      <a href="https://vcahospitals.com/know-your-pet/crate-training-your-dog" target="_blank" rel="noreferrer">VCA · Puppy confinement and distress</a>
      <a href="https://vcahospitals.com/pediatric/puppy/health-wellness/puppy-exercise" target="_blank" rel="noreferrer">VCA · Puppy exercise</a>
    </section>
  </main>
}
