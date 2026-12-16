import { useRef, useEffect, type ReactNode } from 'react'
import { X,ChevronLeft,ChevronRight, CalendarDays } from 'lucide-react'
import { kinds, weekOf, weekTitle,move } from './model'

export function Art({icon}:{icon:number}){
  return <span className={'art art'+icon} aria-hidden="true"><i style={{backgroundPosition:((icon%3)*50)+'% '+(icon>=3?100:0)+'%'}} /></span>
}
export function Brand(){
  return <span className="brand">
    <svg viewBox="0 0 48 48" width="42" height="42" fill="currentColor" aria-hidden="true">
      <ellipse cx="6.8" cy="19" rx="5.3" ry="7.7" transform="rotate(-24 6.8 19)"/>
      <ellipse cx="17.4" cy="10.4" rx="5.7" ry="8" transform="rotate(-10 17.4 10.4)"/>
      <ellipse cx="31.3" cy="10.4" rx="5.7" ry="8" transform="rotate(10 31.3 10.4)"/>
      <ellipse cx="41.2" cy="19" rx="5.3" ry="7.7" transform="rotate(24 41.2 19)"/>
      <path d="M14 26Q24 12 34 26C39 33 44 38 39 43C35 47 29 43 24 43S13 47 9 43C4 38 9 33 14 26Z"/>
      <path d="M10.5 39L20 28L23 31.3L27.8 24.8L38 39L28 31L25.7 33.7L28.3 38L20.3 33Z" fill="#fff"/>
    </svg>Rocky’s Trail</span>
}
export function Avatar(){return <span className="avatar" aria-hidden="true"/>}
export function Modal({title,close,children,wide=false}:{title:string,close:()=>void,children:ReactNode,wide?:boolean}){
  const ref=useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const d=ref.current!
    d.showModal()
    const body=document.body
    body.style.overflow='hidden'
    return()=>{d.close();body.style.overflow=''}
  },[])
  return <dialog ref={ref} aria-labelledby="modal-title" onCancel={e=>{e.preventDefault();close()}} className={wide?'wide':''}>
    <div className="modalhead"><h2 id="modal-title">{title}</h2><button className="plain" aria-label="Close" onClick={close}><X/></button></div>
    {children}
  </dialog>
}
export function WeekNav({day,change}:{day:string,change:(day:string)=>void}){
  return <div className="weeknav">
    <button className="plain" aria-label="Previous week" onClick={()=>change(move(day,-7))}><ChevronLeft/></button>
    <label className="datepick"><CalendarDays size={16}/>{weekTitle(weekOf(day))}
    <input type="date" value={day} min="1900-01-01" max="2099-12-31" aria-label="Select date" onClick={e=>{try{e.currentTarget.showPicker()}catch{}}} onChange={e=>{if(e.target.value && e.target.validity.valid)change(e.target.value)}}/></label>
    <button className="plain" aria-label="Next week" onClick={()=>change(move(day,7))}><ChevronRight/></button>
  </div>
}
export function IconChoice({icon,set}:{icon:number,set:(n:number)=>void}){
  return <fieldset className="picker"><legend>Activity</legend>{kinds.map((kind,i)=><button type="button" title={kind} aria-label={kind} aria-pressed={icon===i} key={kind} onClick={()=>set(i)}><Art icon={i}/></button>)}</fieldset>
}
