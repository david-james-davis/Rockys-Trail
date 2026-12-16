import {useState,useEffect} from 'react'
import type {Data} from './model'
export type Save=(key:string,value:Data[string])=>void
const STORAGE='rockys-trail-v1'
export function useRecords(){
  const [data,setData]=useState<Data|null>(null)
  const [error,setError]=useState('')
  function load(){try {const raw=localStorage.getItem(STORAGE);setData(raw?JSON.parse(raw):{});setError('')}catch{setError('Unable to load data on this device. Check browser storage settings.')}}
  useEffect(()=>{load();const changed=(e:StorageEvent)=>{if(e.key===STORAGE)load()};window.addEventListener('storage',changed);return()=>window.removeEventListener('storage',changed)},[])
  const save:Save=(key,value)=>{try{const current=JSON.parse(localStorage.getItem(STORAGE)||'{}');const next={...current,[key]:value};localStorage.setItem(STORAGE,JSON.stringify(next));setData(next);setError('')}catch{setError('Unable to save on this device. Check browser storage settings.')}}
  return {data,save,pending:false,error,conflict:null as null|{key:string},resolve:(_keep:boolean)=>{},retry:load}
}
