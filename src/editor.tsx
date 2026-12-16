import { useState, useRef, useEffect } from 'react'
import { Trash2, Plus, Pencil, Check, ChevronDown, LockKeyhole } from 'lucide-react'
import { Modal, Art, Avatar, IconChoice } from './shared'
import { type Data, type Plan, type Task, planned, routine, initialTasks, sorted, displayDate, timeLabel, longDate } from './model'
import type { Save } from './storage'

export function ProfileEditor({age,save,close,today}:{age:number,save:Save,close:()=>void,today:string}){
  const [weeks,setWeeks]=useState(String(age))
  const [backupError,setBackupError]=useState('')
  function download(){const blob=new Blob([localStorage.getItem('rockys-trail-v1')||'{}'],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='rockys-trail-backup.json';a.click();URL.revokeObjectURL(url)}
  async function restore(file:File){try{const raw=await file.text();const value=JSON.parse(raw);if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).some(k=>!(/^(profile|note:\d{4}-\d{2}-\d{2}|plan:\d{4}-\d{2}-\d{2}|log:\d{4}-\d{2}-\d{2}:[\w-]+)$/.test(k))))throw Error();if(!confirm('Replace all training records on this device with this backup?'))return;localStorage.setItem('rockys-trail-v1',JSON.stringify(value));location.reload()}catch{setBackupError('Could not restore this backup. Please choose a Rocky’s Trail backup file.')}}
  return <Modal title="Rocky’s profile" close={close}>
    <form onSubmit={e=>{e.preventDefault();if(+weeks!==age)save('profile',{age:+weeks,asOf:today});close()}}>
      <div className="modalbody">
        <div className="profileline"><Avatar/><div><h3>Rocky</h3>Bernese Mountain Dog</div></div>
        <label>Current age in weeks<input type="number" required min={1} max={1500} value={weeks} onChange={e=>setWeeks(e.target.value)}/></label>
        <p className="helper">Rocky’s age advances each week. Use Edit schedule to change exercises and times whenever he’s ready.</p>
        <div className="backup"><h3>Back up your data</h3><p className="helper">Records live in this browser. Clearing browser data can erase them. Save a backup to keep a copy.</p><button type="button" className="secondary" onClick={download}>Download backup</button><label className="restore">Restore backup<input type="file" accept="application/json,.json" onChange={e=>{const file=e.target.files?.[0];if(file)void restore(file)}}/></label>{backupError&&<p role="alert">{backupError}</p>}</div><p className="privacy"><LockKeyhole size={16}/> Saved only on this device</p>
      </div>
      <div className="actions"><button type="button" className="secondary" onClick={close}>Cancel</button><button className="primary">Save profile</button></div>
    </form>
  </Modal>
}

export function PlanEditor({data,day,today,save,close}:{data:Data,day:string,today:string,save:Save,close:()=>void}){
  const key='plan:'+day
  const current=(data[key]||{}) as Plan
  const [scope,setScope]=useState<'special'|'routine'>(current.special||day<today?'special':'routine')
  const [items,setItems]=useState(()=>sorted(planned(data,day)))
  const [open,setOpen]=useState<string>('')
  const [message,setMessage]=useState('')
  const [confirm,setConfirm]=useState('')
  const [changed,setChanged]=useState(false)
  const area=useRef<HTMLDivElement>(null)
  useEffect(()=>{if(open)area.current?.querySelector('.editing')?.scrollIntoView({block:'nearest'})},[open])
  const next=Object.keys(data).filter(k=>k.startsWith('plan:')&&k>key&&(data[k] as Plan).routine).sort()[0]
  function requestClose(){
    if(changed&&confirm!=='discard'){setConfirm('discard');return}
    close()
  }
  function update(id:string,change:Partial<Task>){
    setItems(items.map(t=>t.id===id?{...t,...change}:t))
    setChanged(true);setMessage('');setConfirm('')
  }
  function add(){
    const id=crypto.randomUUID()
    setItems([...items,{id,name:'',time:'12:00',minutes:3,steps:[],icon:5}])
    setOpen(id);setChanged(true);setMessage('');setConfirm('')
  }
  function submit(){
    const bad=items.find(t=>!t.name.trim()||!t.time||!(Number.isInteger(t.minutes)&&t.minutes>=1&&t.minutes<=30)||t.steps.length>10)
    if(bad){setOpen(bad.id);setMessage("Use a name, a time, 1–30 whole minutes and up to 10 steps.");return}
    const tasks=sorted(items.map(t=>({...t,name:t.name.trim(),steps:t.steps.map(s=>s.trim()).filter(Boolean)})))
    save(key,scope==='routine'?{routine:tasks}:{...current,special:tasks})
    close()
  }
  return <Modal title="Edit schedule" close={requestClose} wide>
    <div className="modalbody editbody" ref={area}>
      <label>Apply changes to<div className="select"><select value={scope} onChange={e=>setScope(e.target.value as typeof scope)}>
        {day>=today&&<option value="routine">Every day from {displayDate(day)}{next?' until next plan on '+displayDate(next.slice(5)):''}</option>}
        <option value="special">{longDate(day)} only</option>
      </select><ChevronDown size={17}/></div></label>
      <p className="helper">Set short practice windows. Logged sessions keep their original details. Earlier dates stay the same.</p>
      {items.map(t=><section key={t.id} className={'edititem'+(t.id===open?' editing':'')}>
        <div className="editline">
          <button className="editname" aria-expanded={open===t.id} onClick={()=>{setOpen(open===t.id?'':t.id);setConfirm('')}}><Art icon={t.icon}/><span>{t.name||'New session'}<small>{t.time?timeLabel(t.time):'Set time'} · {t.minutes||0} min</small></span>{open===t.id?<Check/>:<Pencil/>}</button>
          <button className="plain danger" aria-label={'Remove '+(t.name||'new session')} onClick={()=>setConfirm(t.id)}><Trash2 size={18}/></button>
        </div>
        {confirm===t.id&&<div className="confirm">Remove this session?<button onClick={()=>setConfirm('')}>Keep</button><button className="danger" onClick={()=>{setItems(items.filter(i=>i.id!==t.id));setChanged(true);setConfirm('');setMessage('')}}>Remove</button></div>}
        {open===t.id&&<div className="fields">
          <label>Session name<input maxLength={65} placeholder="e.g. Settle on a mat" value={t.name} onChange={e=>update(t.id,{name:e.target.value})}/></label>
          <div className="split"><label>Start time<input type="time" value={t.time} onChange={e=>update(t.id,{time:e.target.value})}/></label>
          <label>Minutes<input type="number" min="1" max="30" value={t.minutes||''} onChange={e=>update(t.id,{minutes:Number(e.target.value)})}/></label></div>
          <IconChoice icon={t.icon} set={icon=>update(t.id,{icon})}/>
          <label>Practice steps <span className="subtle">· one per line</span><textarea rows={4} maxLength={1500} placeholder="Reward a calm look at the mat…" value={t.steps.join('\n')} onChange={e=>update(t.id,{steps:e.target.value.split('\n')})}/></label>
          <button className="secondary" onClick={()=>setOpen('')}>Done editing</button>
        </div>}
      </section>)}
      {!items.length&&<p>Rest day. No sessions scheduled.</p>}
      {items.length<20&&<button className="add" onClick={add}><Plus size={18}/> Add session</button>}
      <div className="resetline">
        {current.special&&<button className="textbtn" onClick={()=>{setItems(routine(data,day));setChanged(true);setConfirm('routine')}}>Use regular schedule</button>}
        <button className="textbtn" onClick={()=>{setItems(initialTasks);setChanged(true);setConfirm('');setOpen('')}}>Restore starter sessions</button>
      </div>
    </div>
    {confirm==='discard'?<div className="actions"><button className="secondary" onClick={()=>setConfirm('')}>Keep editing</button><button className="primary" onClick={close}>Discard changes</button></div>:
    <>{message&&<p role="alert" className="warning">{message}</p>}<div className="actions">
      <button className="secondary" onClick={requestClose}>Cancel</button>
      <button className="primary" onClick={()=>{if(confirm==='routine'&&scope==='special'){save(key,{routine:current.routine});close()}else submit()}}>Save schedule</button>
    </div></>}
  </Modal>
}
