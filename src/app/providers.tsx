"use client";
import {translate} from "@/lib/phrases";
import {createContext,useCallback,useContext,useEffect,useRef,useState} from "react";
import {initialDocument,loadDocument,saveDocumentIfUnchanged,type Document} from "@/lib/mezgeb";
type Store={doc:Document;ready:boolean;error:string|null;update:(change:(previous:Document)=>Document)=>void;commit:(change:(previous:Document)=>Document)=>Promise<Document>;replace:(next:Document,alreadyStored?:boolean)=>void;flush:()=>Promise<Document>};
const Context=createContext<Store|null>(null);
export function LedgerProvider({children}:{children:React.ReactNode}){
 const [doc,setDoc]=useState<Document>(initialDocument),[ready,setReady]=useState(false),[error,setError]=useState<string|null>(null);
 const sequence=useRef<Promise<unknown>>(Promise.resolve()),latest=useRef(doc),persisted=useRef<Document|null>(null),storageConflict=useRef<string|null>(null);
 const fail=useCallback((e:unknown)=>{const reason=e instanceof Error?e.message:"Could not save your records.";storageConflict.current=reason;setError(reason);return Error(reason);},[]);
 const persist=useCallback((snapshot:Document)=>{
  const task=sequence.current.then(async()=>{if(storageConflict.current)throw Error(storageConflict.current);const base=persisted.current;if(!base)throw Error("Device ledger was not initialized.");try{await saveDocumentIfUnchanged(snapshot,base);persisted.current=snapshot;setError(null);return snapshot;}catch(e){throw fail(e);}});
  sequence.current=task.catch(()=>{});return task;
 },[fail]);
 useEffect(()=>{let active=true;loadDocument().then(async value=>{if(!active)return;await saveDocumentIfUnchanged(value,value);if(!active)return;persisted.current=value;latest.current=value;setDoc(value);setReady(true);}).catch(e=>{if(active)fail(e);});return()=>{active=false;};},[fail]);
 useEffect(()=>{if(!ready)return;document.documentElement.dataset.theme=doc.theme;try{(window as Window&{MezgebTheme?:{postMessage:(s:string)=>void}}).MezgebTheme?.postMessage(doc.theme);}catch{}document.querySelector('meta[name="theme-color"]')?.setAttribute("content",doc.theme==="dark"?"#191a32":"#e0e5fb");document.documentElement.lang=doc.locale;document.documentElement.dir=doc.locale==="ar"?"rtl":"ltr";},[doc,ready]);
 const [pending,setPending]=useState("");
 const operations=useRef(0),timer=useRef(0);
 const track=useCallback((before:Document,after:Document,task:Promise<Document>)=>{
   const count=(d:Document)=>d.entries.length+d.customers.length+d.customers.reduce((n,c)=>n+c.events.length,0);
   const delta=count(after)-count(before);
   window.clearTimeout(timer.current);operations.current++;
   setPending(delta<0?"Deleting…":delta>0?"Adding…":"Updating…");
   return task.then(value=>{if(--operations.current===0){setPending("✓");timer.current=window.setTimeout(()=>setPending(""),850)}return value},err=>{if(--operations.current===0)setPending("");throw err});
 },[]);
 const commit=useCallback((change:(previous:Document)=>Document)=>{if(storageConflict.current)return Promise.reject(Error(storageConflict.current));if(!persisted.current)return Promise.reject(Error("Device ledger was not initialized."));try{const before=latest.current;const next={...change(before),updatedAt:Date.now()};latest.current=next;setDoc(next);return track(before,next,persist(next));}catch(e){return Promise.reject(e);}},[persist,track]);
 const update=useCallback((change:(previous:Document)=>Document)=>{void commit(change).catch(e=>setError(e instanceof Error?e.message:"Could not save changes."));},[commit]);
 const replace=useCallback((next:Document,alreadyStored=false)=>{if(storageConflict.current)throw Error(storageConflict.current);if(alreadyStored)persisted.current=next;const before=latest.current;const value={...next,updatedAt:Date.now()};latest.current=value;setDoc(value);void track(before,value,persist(value)).catch(()=>{});},[persist,track]);
 const flush=useCallback(()=>persist(latest.current),[persist]);
 return <Context.Provider value={{doc,ready,error,update,commit,replace,flush}}>{children}{pending&&<div className="mz-writing" role="status">{pending!=="✓"&&<i className="mz-spin"/>}{translate(doc.locale,pending)}</div>}</Context.Provider>;
}
export function useLedger(){const store=useContext(Context);if(!store)throw Error("useLedger must be inside LedgerProvider");return store;}
