"use client";
import {useEffect,useState} from "react";
import {useLedger} from "./providers";
import {workspaceId,readRecoveryCopies,money,totals,monthOf,type Entry,type Customer,creditBalance} from "../lib/mezgeb";
import {translate} from "../lib/phrases";
declare global {interface Window {MezgebTools?:{postMessage:(s:string)=>void}}}
export function useText(){const {doc}=useLedger();return (key:string)=>translate(doc.locale,key)}
export function Lock(){
 const t=useText();
 return typeof window!=="undefined"&&window.MezgebTools?<button className="btn primary full" onClick={()=>window.MezgebTools?.postMessage("lock")}>{t("Device lock")}</button>:null
}
export function Businesses(){
 const {doc,flush}=useLedger(),t=useText(),[name,setName]=useState("");
 const registry=()=>JSON.parse(localStorage.getItem("mz.spaces")||"{}") as Record<string,string>;
 const change=async(id:string)=>{
  try{
   await flush();
   const names=registry(); names[workspaceId]=doc.business.name||"Mezgeb";
   if(!id){id=crypto.randomUUID();names[id]=name.trim()}
   localStorage.setItem("mz.spaces",JSON.stringify(names));localStorage.setItem("mz.active",id);
   location.reload()
  }catch(e){alert(String(e))}
 };
 return <section className="surface settings-section"><h2>{t("Businesses")}</h2>
 {Object.entries(registry()).filter(([id])=>id!==workspaceId).map(([id,n])=><button className="btn subtle" key={id} onClick={()=>change(id)}>{n} ↗</button>)}
 <small>{t("Additional businesses are stored on this device only.")}</small>
 <input aria-label={t("Business name")} maxLength={180} value={name} placeholder={t("Business name")} onChange={e=>setName(e.target.value)}/>
 <button className="btn primary" disabled={!name.trim()} onClick={()=>change("")}>+ {t("Business profile")}</button></section>
}
export function Trash(){
 const {doc,commit}=useLedger(),t=useText(),[rows,set]=useState<Entry[]>([]);
 useEffect(()=>{readRecoveryCopies("trash:"+doc.business.name).then(copies=>set(copies.map(c=>c.document.entries[0]).filter(Boolean))).catch(e=>alert(String(e)))},[doc.business.name]);
 return <section className="surface settings-section"><h2>{t("Deleted transactions")}</h2>
 {rows.filter((e,i)=>rows.findIndex(r=>r.id===e.id)===i&&!doc.entries.some(x=>x.id===e.id)).map(e=><button className="btn subtle" key={e.id} onClick={async()=>{
 if(!confirm(t("Restore")+" "+money(e.cents)+"?"))return;
 try{await commit(s=>s.entries.some(x=>x.id===e.id)?s:{...s,entries:[e,...s.entries]})}catch(err){alert(String(err))}
 }}>{e.date} · {t(e.category)} · {money(e.cents)} ↶ {t("Restore")}</button>)}
 <small>{t("Last 20 deletions on this device")}</small></section>
}
export function Reminder({customer}:{customer:Customer}){
 const {doc}=useLedger(),t=useText(),[open,set]=useState(false),due=creditBalance(customer);
 if(due<=0)return null;
 const phone=customer.phone.replace(/[ ()-]/g,""),message=customer.name+", "+t("Balance owed")+": "+money(due,doc.locale)+" — "+doc.business.name+" "+doc.business.phone;
 return <><button className="btn subtle full" onClick={()=>set(!open)}>{t("Payment reminder")}</button>
 {open&&<><textarea readOnly onFocus={e=>e.target.select()} value={message}/>{window.MezgebTools&&/^[+]?[0-9]{5,16}$/.test(phone)&&<button className="btn primary full" onClick={()=>window.MezgebTools?.postMessage("sms:"+phone+"|"+message)}>SMS ↗</button>}</>}</>
}
export function Trend({month}:{month:string}){
 const {doc}=useLedger(),t=useText();
 const data=Array.from({length:6},(_,i)=>{
 const d=new Date(month+"-01T12:00:00");d.setMonth(d.getMonth()+i-5);
 const m=monthOf(d.toISOString());return {m,...totals(doc.entries,m),label:d.toLocaleDateString(doc.locale,{month:"short",calendar:"gregory"})}
 });
 const max=Math.max(1,...data.flatMap(d=>[d.sales,d.expenses])),last=data[5],delta=last.profit-data[4].profit;
 const spend=new Map<string,number>();
 for(const e of doc.entries)if(monthOf(e.date)===month&&e.type==="expense")spend.set(e.category,(spend.get(e.category)||0)+e.cents);
 const top=[...spend].sort((a,b)=>b[1]-a[1])[0];
 return <section className="surface mz-trend"><strong>{t("Profit & loss")} · {month}</strong>
 <div className="mz-bars">{data.map(d=><div key={d.m} aria-label={d.m+" "+t("Sales")+" "+money(d.sales)+" "+t("Expenses")+" "+money(d.expenses)}><div><i style={{height:78*d.sales/max}}/><i style={{height:78*d.expenses/max}}/></div>{d.label}</div>)}</div>
 <small><b>●</b> {t("Sales")} {money(last.sales)}　<span>●</span> {t("Expenses")} {money(last.expenses)}</small>
 <strong>{t("Net result")}　{money(last.profit)}</strong><small>Δ {data[4].m}　{delta>0?"+":""}{money(delta)}</small>
 {top&&<small>{t("Expenses")} · #1 {t(top[0])}　{Math.round(top[1]*100/last.expenses)}%</small>}</section>
}
