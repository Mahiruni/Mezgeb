"use client";
import {Businesses,Lock,Trash,Reminder,Trend,useText} from "./business-tools";
import {createRecoveryCopy,workspaceId} from "../lib/mezgeb";

import {SettingsIndex,DetailHeading,Preferences,AccountOverview,SecurityOverview,useOverlay,useUnsavedChanges,SheetGrip,ChoiceField} from "@/components/signature-experience";
import {MezgebBrand} from "@/components/mezgeb-brand";
import {APP_VERSION,parseUpdate,type UpdateInfo} from "@/lib/app-update";
import releaseInfo from "../../public/release.json";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Activity, ArrowDownLeft, ArrowRight, ArrowUpRight, BadgeCheck, BookOpenText, CalendarDays, ChartNoAxesCombined, Check, ChevronLeft, ChevronRight, CircleAlert, CreditCard, Download, FileText, Filter, Landmark, LockKeyhole, Plus, Printer, Search, Settings2, ShieldCheck, Smartphone, Trash2, Upload, Users, Wallet, X } from "lucide-react";
import {exportFile,confirmExport} from "@/lib/export-file";
import { useLedger } from "./providers";
import { Shell } from "@/components/shell";
import {Localized,localize} from "@/components/localized";
import {SignatureTour} from "@/components/signature-tour";
import {tr,words} from "@/lib/signature-copy";
import { WelcomeIntro } from "@/components/welcome-intro";
import { CloudBackup } from "@/components/cloud-backup";
import { useSync } from "./sync-provider";
import { creditBalance, csv, documentSchema, expenseCategories, id, initialDocument, label, localeOptions, localDate, money, monthOf, outstanding, parseLegacy, payments, saleCategories, todayISO, toCents, totals, type CopyKey, type Customer, type Document, type Entry, type EntryType } from "@/lib/mezgeb";

function downloadFile(name:string, content:string, type:string){
 void exportFile(name,content,type).catch(e=>window.alert(e instanceof Error?e.message:"Export failed."));
}
function fmtDate(date:string,locale:string){return new Date(date+"T12:00:00").toLocaleDateString(locale,{calendar:"gregory",day:"numeric",month:"short",year:"numeric"});}
function moveMonth(value:string,delta:number){const [y,m]=value.split("-").map(Number);const d=new Date(y,m-1+delta,1);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0")].join("-");}
function Blank({title="No records yet",subtitle="When you add records, they will show up here.",Icon=BookOpenText}:{title?:string;subtitle?:string;Icon?:typeof BookOpenText}){
 const {doc}=useLedger();return <div className="blank"><span className="blank-icon"><Icon size={25}/></span><b>{localize(doc.locale,title)}</b><p>{localize(doc.locale,subtitle)}</p></div>;
}
function Heading({eyebrow,title,subtitle,action}:{eyebrow:string;title:string;subtitle:string;action?:React.ReactNode}){
 const {doc}=useLedger();return <div className="heading"><div><span className="eyebrow">{localize(doc.locale,eyebrow)}</span><h1>{localize(doc.locale,title)}</h1><p>{localize(doc.locale,subtitle)}</p></div>{action&&<div className="heading-action">{action}</div>}</div>;
}
function Tile({title,value,Icon,kind="neutral",note}:{title:string;value:string;Icon:typeof Wallet;kind?:"neutral"|"positive"|"negative";note?:string}){
 const {doc}=useLedger();return <div className={"tile "+kind}><div className="tile-top"><span>{localize(doc.locale,title)}</span><span className="tile-icon"><Icon size={19}/></span></div><strong className="numeric">{value}</strong>{note&&<small>{note}</small>}</div>;
}
function MonthNav({month,onChange}:{month:string;onChange:(m:string)=>void}){
 const {doc}=useLedger();const shown=new Date(month+"-01T12:00:00").toLocaleDateString(doc.locale,{calendar:"gregory",month:"long",year:"numeric"});
 return <div className="month-nav"><button aria-label="Previous month" type="button" onClick={()=>onChange(moveMonth(month,-1))}><ChevronLeft size={18}/></button><span><CalendarDays size={15}/>{shown}</span><button aria-label="Next month" type="button" onClick={()=>onChange(moveMonth(month,1))}><ChevronRight size={18}/></button></div>;
}
function EntryList({entries,onSelect,locale}:{entries:Entry[];onSelect:(e:Entry)=>void;locale:Document["locale"]}){
 if(!entries.length)return <Blank title="No transactions yet" subtitle="Record a sale or expense to begin your ledger." Icon={Activity}/>;
 return <div className="entry-list">{entries.map(e=><button type="button" key={e.id} className="entry" onClick={()=>onSelect(e)}>
  <span className={"entry-mark "+(e.type==="sale"?"sale":"expense")}>{e.type==="sale"?<ArrowDownLeft size={20}/>:<ArrowUpRight size={20}/>}</span>
  <span className="entry-center"><strong>{localize(locale,e.category)}</strong><small>{fmtDate(e.date,locale)} · {localize(locale,e.pay)}{e.note?" · "+e.note:""}</small>{e.receipt&&<em>{e.receipt.number} · {e.receipt.status==="legacy"?"Legacy record":"Local draft"}</em>}</span>
  <span className={"entry-amount "+(e.type==="sale"?"sale":"expense")}>{e.type==="sale"?"+":"−"}{money(e.cents,locale)}</span>
 </button>)}</div>;
}
function Onboard(){
 const {doc,update}=useLedger();const [stage,setStage]=useState(0);const [name,setName]=useState("");const [tin,setTin]=useState("");const [phone,setPhone]=useState("");const [vat,setVat]=useState(true);
 const submit=(e:FormEvent)=>{e.preventDefault();if(!name.trim())return;if(stage===0){setStage(1);return;}update(s=>({...s,business:{name:name.trim(),tin:tin.trim(),phone:phone.trim(),vatRegistered:vat}}));};
 return <main className="onboard-shell"><div className="onboard-brand"><MezgebBrand/></div><div className="onboard-grid"><section className="onboard-story"><span className="eyebrow light"><Localized text="BUILT FOR ETHIOPIAN BUSINESSES"/></span><h1><Localized text="Every birr."/><br/><Localized text="Every day."/><br/><span><Localized text="Beautifully in order."/></span></h1><p><Localized text="One calm place to manage sales, expenses, receipts, and customer credit."/></p><div className="onboard-story-foot"><Localized text="Your records are kept on this device until cloud sync is connected."/></div></section><form className="onboard-card" onSubmit={submit}><span className="eyebrow"><Localized text="Let's get started"/></span><h2>{stage===0?tr(doc.locale,["Set up your business","ንግድዎን ያዘጋጁ","Daldala keessan qopheessaa"]):tr(doc.locale,words.ready)}</h2><p>{stage+1} / 2</p><label>{tr(doc.locale,words.business)} <span aria-hidden="true">*</span><input autoFocus required maxLength={180} value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Addis Coffee House"/></label>{stage===1&&<><label>{tr(doc.locale,words.appearance)}<select value={doc.theme} onChange={e=>update(s=>({...s,theme:e.target.value as "light"|"dark"}))}><option value="light">{tr(doc.locale,words.light)}</option><option value="dark">{tr(doc.locale,words.dark)}</option></select></label><div className="form-grid"><label><Localized text="TIN (optional)"/><input maxLength={60} value={tin} onChange={e=>setTin(e.target.value)} placeholder="Taxpayer ID"/></label><label><Localized text="Phone (optional)"/><input type="tel" inputMode="tel" maxLength={60} value={phone} onChange={e=>setPhone(e.target.value)} placeholder="09..."/></label></div><label className="check-row"><input type="checkbox" checked={vat} onChange={e=>setVat(e.target.checked)}/><span><Localized text="VAT registered"/> <small><Localized text="Enable estimated VAT reporting"/></small></span></label></>}<button className="btn primary full" type="submit">{tr(doc.locale,stage===0?words.next:words.open)} <ArrowRight size={18}/></button>{stage===1&&<button className="btn subtle full" type="button" onClick={()=>setStage(0)}>{tr(doc.locale,words.back)}</button>}<a className="btn subtle full" href="/settings-cloud"><Localized text="Already have Mezgeb cloud records? Sign in and restore"/></a><p className="small-print"><ShieldCheck size={14}/> <Localized text="This is a local-first preview, not an official tax filing system."/></p></form></div><section className="onboard-restore"><h2><Localized text="Already have a Mezgeb account?"/></h2><p><Localized text="Sign in to restore your existing business records onto this device."/></p><CloudBackup /></section></main>;
}

function EntryEditor({type,entry,onClose,onSaved}:{type:EntryType;entry:Entry|null;onClose:()=>void;onSaved:()=>void}){
 const {doc,commit}=useLedger();
 const [saving,setSaving]=useState(false);const saveLock=useRef(false);
 const [kind,setKind]=useState<EntryType>(entry?.type||type);
 const [amount,setAmount]=useState(entry?(entry.cents/100).toFixed(2):"");
 const [category,setCategory]=useState(entry?.category|| (type==="sale"?saleCategories[0]:expenseCategories[0]));
 const [pay,setPay]=useState(entry?.pay||"Cash");
 const [note,setNote]=useState(entry?.note||"");
 const [date,setDate]=useState(entry?.date||todayISO());
 const [receipt,setReceipt]=useState(Boolean(entry?.receipt));
 const [error,setError]=useState("");
 const max=30;
 const count=doc.entries.filter(e=>e.receipt&&e.receipt.status==="draft"&&monthOf(e.date)===monthOf(date)).length;
 useEffect(()=>{if(!entry)setCategory(kind==="sale"?saleCategories[0]:expenseCategories[0]);},[kind,entry]);
 const dirty=amount!==(entry?(entry.cents/100).toFixed(2):"")||note!==(entry?.note||"")||kind!==(entry?.type||type)||category!==(entry?.category||(type==="sale"?saleCategories[0]:expenseCategories[0]))||pay!==(entry?.pay||"Cash")||date!==(entry?.date||todayISO())||receipt!==Boolean(entry?.receipt);
 const close=()=>{if(saveLock.current)return;if(!dirty||window.confirm(localize(doc.locale,"Discard unsaved changes?")))onClose();};
 const sheetRef=useRef<HTMLElement>(null);useOverlay(close,true,sheetRef);
 const save=async(event:FormEvent)=>{
  event.preventDefault();if(saveLock.current)return;saveLock.current=true;setSaving(true);setError("");
  try{
   if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(new Date(date+"T12:00:00").valueOf()))throw Error("Choose a valid date.");
   const cents=toCents(amount);
   if(kind==="expense"&&receipt)throw Error("Draft receipts are only available for sales.");
   if(entry?.receipt?.status==="legacy")throw Error("Legacy receipts are read-only for traceability.");
   if(kind==="sale"&&receipt&&!entry?.receipt&&count>=max)throw Error("The 30 local-draft monthly limit has been reached. Paid plans are not yet connected.");
   const now=Date.now();
   await commit(s=>{
    let receiptRecord=entry?.receipt||null;let nextDraft=s.nextDraft;
    if(kind==="sale"&&receipt&&!receiptRecord){receiptRecord={number:"DRAFT-"+id().slice(0,8).toUpperCase()+"-"+String(nextDraft++).padStart(4,"0"),status:"draft"};}
    if(!receipt)receiptRecord=null;
    const record:Entry={id:entry?.id||id(),type:kind,cents,category:category.trim(),pay,note:note.trim(),date,createdAt:entry?.createdAt||now,receipt:receiptRecord};
    return {...s,nextDraft,entries:entry?s.entries.map(e=>e.id===entry.id?record:e):[record,...s.entries]};
   });
   onSaved();onClose();
  }catch(e){setError(e instanceof Error?e.message:"Cannot save this entry.");}finally{saveLock.current=false;setSaving(false);}
 };
 const [deleting,ask]=useState(false);const remove=async()=>{if(!entry||saveLock.current)return;if(entry.receipt){setError("Receipt-related transactions must be retained for traceability. Contact your accountant about reversals.");return;}if(!deleting){ask(true);return;}saveLock.current=true;setSaving(true);try{await createRecoveryCopy({...doc,entries:[entry],customers:[]},"trash:"+doc.business.name,"delete");await commit(s=>({...s,entries:s.entries.filter(e=>e.id!==entry.id)}));onClose();}catch(e){setError(e instanceof Error?e.message:"Cannot delete.");}finally{saveLock.current=false;setSaving(false);}};
 return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)close();}}><section ref={sheetRef} className="modal signature-transaction" role="dialog" aria-modal="true" aria-label={entry?"Edit transaction":"Record transaction"}><SheetGrip onClose={close}/><div className="modal-header"><div><span className="eyebrow"><Localized text="DAILY LEDGER"/></span><h2><Localized text={entry?"Edit transaction":"New transaction"}/></h2></div><button className="icon-btn" type="button" aria-label="Close" onClick={close}><X size={21}/></button></div><form onSubmit={save} className="modal-content">
   <div className="segmented"><button type="button" disabled={Boolean(entry?.receipt)} className={kind==="sale"?"selected":""} onClick={()=>{setKind("sale");setReceipt(false);}}><Localized text="Sale"/></button><button type="button" disabled={Boolean(entry?.receipt)} className={kind==="expense"?"selected":""} onClick={()=>{setKind("expense");setReceipt(false);}}><Localized text="Expense"/></button></div>
   <label className="big-amount"><Localized text="Amount (ETB)"/><div><span>Br</span><input required inputMode="decimal" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="0.00" aria-label="Amount in ETB"/></div></label>
   <div className="form-grid"><label><Localized text="Date"/><input required type="date" value={date} onChange={e=>setDate(e.target.value)} /></label><ChoiceField label="Category" value={category} options={(kind==="sale"?saleCategories:expenseCategories).concat(entry&&!((kind==="sale"?saleCategories:expenseCategories).includes(entry.category))?[entry.category]:[])} onChange={setCategory}/></div>
   <ChoiceField label="Payment method" value={pay} options={payments.concat(entry&&!payments.includes(entry.pay)?[entry.pay]:[])} onChange={setPay}/>
   <label><Localized text="Note (optional)"/><textarea rows={2} maxLength={1000} value={note} onChange={e=>setNote(e.target.value)} placeholder={localize(doc.locale,"What was this for?")}/></label>
   {kind==="sale"&&<label className="check-row"><input type="checkbox" checked={receipt} disabled={Boolean(entry?.receipt?.status==="legacy")} onChange={e=>setReceipt(e.target.checked)}/><span><Localized text="Prepare a draft receipt"/> <small><Localized text="Not an official tax document"/> · {count}/{max}</small></span></label>}
   {entry?.receipt?.status==="legacy"&&<p className="notice">This imported receipt is preserved as a legacy record and cannot be edited.</p>}
   {error&&<p role="alert" className="form-error">{error}</p>}
   {deleting&&<div className="notice" role="alert">{localize(doc.locale,"Delete this transaction?")} · {money(entry!.cents)}</div>}<div className="form-actions">{entry&&!entry.receipt&&<button className="btn danger ghost" type="button" disabled={saving} onClick={()=>void remove()}><Trash2 size={17}/> {deleting?"✓ ":""}<Localized text="Delete"/></button>}<button className="btn subtle" type="button" disabled={saving} onClick={deleting?()=>ask(false):close}><Localized text="Cancel"/></button><button className="btn primary" disabled={saving||Boolean(entry?.receipt?.status==="legacy")} type="submit"><Check size={18}/> <Localized text={saving?"Saving…":"Save transaction"}/></button></div>
  </form></section></div>;
}

function Receipts({onView}:{onView:(e:Entry)=>void}){
 const {doc}=useLedger();const receipts=doc.entries.filter(e=>e.receipt).sort((a,b)=>b.createdAt-a.createdAt);
 return <><Heading eyebrow="RECORDS & DOCUMENTS" title="Receipts" subtitle="Review legacy receipts and local drafts before official server issuance."/><div className="notice"><CircleAlert size={17}/> Receipts created here are drafts only. Official sequential numbering and fiscal compliance require verified backend setup.</div><div className="surface">{receipts.length?<div className="receipt-grid">{receipts.map(e=><button key={e.id} className="receipt-card" onClick={()=>onView(e)}><div className="receipt-icon"><FileText size={22}/></div><div><strong>{e.receipt?.number}</strong><span>{e.category} · {fmtDate(e.date,doc.locale)}</span><small>{e.receipt?.status==="legacy"?"Imported legacy receipt":"Unissued local draft"}</small></div><b>{money(e.cents,doc.locale)}</b></button>)}</div>:<Blank title="No receipts yet" subtitle="Choose 'Prepare a draft receipt' while recording a sale." Icon={FileText}/>}</div></>;
}
function ReceiptDetail({entry,onClose}:{entry:Entry;onClose:()=>void}){
 const {doc}=useLedger();
 const sheetRef=useRef<HTMLElement>(null);useOverlay(onClose,true,sheetRef);
 const [buyer,setBuyer]=useState("");const [invoice,setInvoice]=useState(false),t=useText();const tax=doc.business.vatRegistered?Math.round(entry.cents*15/115):0;
 return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}><section ref={sheetRef} className="modal receipt-modal" role="dialog" aria-modal="true" aria-label="Receipt preview"><SheetGrip onClose={onClose}/><div className="modal-header no-print"><h2><Localized text="Receipt details"/></h2><button className="icon-btn" onClick={onClose} aria-label="Close receipt"><X size={20}/></button></div>{invoice&&<input className="no-print" maxLength={180} value={buyer} placeholder={localize(doc.locale,"Name")} onChange={e=>setBuyer(e.target.value)}/>}<div className="receipt-paper print-area"><h2>{invoice?t("Invoice"):t("Receipts")}</h2>{invoice&&<strong>{buyer}</strong>}<header><div className="receipt-logo">Mezgeb <span>መዝገብ</span></div><small>{doc.business.name}</small><small>{doc.business.tin?"TIN: "+doc.business.tin:""} {doc.business.phone}</small></header><div className="draft-stamp">{entry.receipt?.status==="legacy"?"LEGACY RECORD — UNVERIFIED":"LOCAL DRAFT — NOT AN OFFICIAL TAX RECEIPT"}</div><div className="receipt-line"><span><Localized text="Reference"/></span><strong>{entry.receipt?.number}</strong></div><div className="receipt-line"><span><Localized text="Date"/></span><strong>{fmtDate(entry.date,doc.locale)}</strong></div><div className="receipt-line"><span><Localized text="Category"/></span><strong>{entry.category}</strong></div><div className="receipt-line"><span><Localized text="Payment"/></span><strong>{entry.pay}</strong></div><div className="receipt-line"><span>Amount before estimated VAT</span><strong>{money(entry.cents-tax)}</strong></div><div className="receipt-line"><span>Estimated VAT (15%)</span><strong>{money(tax)}</strong></div><div className="receipt-total"><span><Localized text="Total"/></span><strong>{money(entry.cents)}</strong></div><footer>Prepared with Mezgeb መዝገብ<br/>For internal recordkeeping only</footer></div><div className="form-actions no-print"><button className="btn subtle" onClick={onClose}><Localized text="Close"/></button><button className="btn subtle" onClick={()=>setInvoice(!invoice)}>{invoice?t("Receipts"):t("Invoice")}</button><button className="btn primary" onClick={()=>window.MezgebTools?window.MezgebTools.postMessage("print"):window.print()}><Printer size={17}/> <Localized text="Print draft"/></button></div></section></div>;
}

function Dube({focusCustomer}:{focusCustomer:string|null}){
 const {doc,commit}=useLedger();
 const [busy,setBusy]=useState(false);const lock=useRef(false);const sheetRef=useRef<HTMLElement>(null);
 const [add,setAdd]=useState(false);const [name,setName]=useState("");const [phone,setPhone]=useState("");
 const [selected,setSelected]=useState<string|null>(null);const [kind,setKind]=useState<"credit"|"payment">("credit");
 const [amount,setAmount]=useState("");const [note,setNote]=useState("");const [error,setError]=useState("");
 useEffect(()=>{if(focusCustomer&&doc.customers.some(c=>c.id===focusCustomer))setSelected(focusCustomer);},[focusCustomer]);
 const dismiss=()=>{if(lock.current)return;if((name||phone||amount||note)&&!window.confirm(localize(doc.locale,"Discard unsaved changes?")))return;setAdd(false);setSelected(null);setName("");setPhone("");setAmount("");setNote("");setError("");};
 useOverlay(dismiss,add||selected!==null,sheetRef);
 const customers=[...doc.customers].sort((a,b)=>creditBalance(b)-creditBalance(a));
 const customer=doc.customers.find(c=>c.id===selected);
 const addOne=async(event:FormEvent)=>{event.preventDefault();if(!name.trim()||lock.current)return;lock.current=true;setBusy(true);setError("");try{await commit(s=>({...s,customers:[{id:id(),name:name.trim(),phone:phone.trim(),events:[]},...s.customers]}));setName("");setPhone("");setAdd(false);}catch(e){setError(e instanceof Error?e.message:"Could not save customer.");}finally{lock.current=false;setBusy(false);}};
 const post=async(event:FormEvent)=>{
  event.preventDefault();if(!customer||lock.current)return;lock.current=true;setBusy(true);setError("");
  try{
   const cents=toCents(amount);
   if(kind==="payment"&&cents>creditBalance(customer))throw Error("Payment cannot exceed the amount owed.");
   await commit(s=>{const current=s.customers.find(c=>c.id===customer.id);if(!current)throw Error("Customer no longer exists.");if(kind==="payment"&&cents>creditBalance(current))throw Error("Payment cannot exceed the amount owed.");return {...s,customers:s.customers.map(c=>c.id!==customer.id?c:{...c,events:[{id:id(),type:kind,cents,note:note.trim(),createdAt:Date.now()},...c.events]})};});
   setAmount("");setNote("");setError("");
  }catch(e){setError(e instanceof Error?e.message:"Invalid amount.");}finally{lock.current=false;setBusy(false);}
 };
 return <><Heading eyebrow="CUSTOMER CREDIT" title="Dube · ዱቤ" subtitle="Know exactly who owes what, without losing track." action={<button className="btn primary" onClick={()=>setAdd(true)}><Plus size={17}/> <Localized text="Add customer"/></button>}/><div className="stats two"><Tile title="Total outstanding" value={money(outstanding(customers),doc.locale)} Icon={Wallet}/><Tile title="Active customers" value={String(customers.filter(c=>creditBalance(c)>0).length)} Icon={Users}/></div><div className="surface"><div className="surface-title"><h2><Localized text="Customers"/></h2><span>{customers.length} total</span></div>{customers.length?<div className="customer-list">{customers.map(c=><button key={c.id} className="customer-row" onClick={()=>setSelected(c.id)}><span className="customer-avatar">{c.name[0]?.toUpperCase()||"?"}</span><span className="customer-name"><strong>{c.name}</strong><small>{c.phone||"No phone"} · {c.events.length} entries</small></span><span className="customer-owed">{creditBalance(c)>0?money(creditBalance(c),doc.locale):"Settled"}<ChevronRight size={18}/></span></button>)}</div>:<Blank title="Your credit book starts here" subtitle="Add a customer, then record credit and repayments." Icon={Users}/>}</div>
 {add&&<div className="modal-backdrop"><form ref={sheetRef as React.RefObject<HTMLFormElement>} className="modal modal-content" onSubmit={addOne} role="dialog" aria-modal="true" aria-label="Add customer"><div className="modal-header"><h2><Localized text="Add customer"/></h2><button className="icon-btn" type="button" onClick={dismiss} aria-label="Close"><X/></button></div><label><Localized text="Name"/><input autoFocus required value={name} maxLength={180} onChange={e=>setName(e.target.value)}/></label><label><Localized text="Phone (optional)"/><input type="tel" inputMode="tel" value={phone} maxLength={60} onChange={e=>setPhone(e.target.value)}/></label>{error&&<p role="alert" className="form-error">{error}</p>}<button className="btn primary full" type="submit" disabled={busy}><Localized text={busy?"Saving…":"Save customer"}/></button></form></div>}
 {customer&&<div className="modal-backdrop"><section ref={sheetRef} className="modal" role="dialog" aria-modal="true" aria-label="Customer credit details"><SheetGrip onClose={dismiss}/><div className="modal-header"><div><span className="eyebrow"><Localized text="DUBE CREDIT BOOK"/></span><h2>{customer.name}</h2><p>{customer.phone}</p></div><button className="icon-btn" onClick={dismiss} aria-label="Close"><X/></button></div><div className="modal-content"><div className="balance-band"><span><Localized text="Balance owed"/></span><strong>{money(creditBalance(customer),doc.locale)}</strong></div><Reminder customer={customer}/><form onSubmit={post}><div className="segmented"><button type="button" className={kind==="credit"?"selected":""} onClick={()=>setKind("credit")}><Localized text="Add credit"/></button><button type="button" className={kind==="payment"?"selected":""} onClick={()=>setKind("payment")}><Localized text="Record payment"/></button></div><label><Localized text="Amount (ETB)"/><input required inputMode="decimal" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="0.00"/></label><label><Localized text="Note (optional)"/><input value={note} onChange={e=>setNote(e.target.value)} maxLength={1000}/></label>{error&&<p className="form-error" role="alert">{error}</p>}<button className="btn primary full" type="submit" disabled={busy}><Localized text={busy?"Saving…":kind==="credit"?"Add credit":"Record payment"}/></button></form><h3><Localized text="History"/></h3>{customer.events.length?<div className="credit-events">{customer.events.map(e=><div key={e.id}><span>{e.type==="credit"?"Credit":"Payment"} <small>{new Date(e.createdAt).toLocaleDateString("en-ET")}{e.note?" · "+e.note:""}</small></span><strong className={e.type==="credit"?"negative":"positive"}>{e.type==="credit"?"+":"−"}{money(e.cents)}</strong></div>)}</div>:<p className="muted"><Localized text="No credit entries yet."/></p>}</div></section></div>}
 </>;
}

function Reports(){
 const {doc}=useLedger();const [month,setMonth]=useState(monthOf(todayISO()));
 const summary=totals(doc.entries,month,doc.business.vatRegistered);const rows=doc.entries.filter(e=>monthOf(e.date)===month);
 const daily=Array.from(rows.reduce((map,e)=>{const day=e.date.slice(8);const row=map.get(day)||{sale:0,expense:0};row[e.type]+=e.cents;map.set(day,row);return map;},new Map<string,{sale:number;expense:number}>())).sort(([a],[b])=>a.localeCompare(b));
 const max=Math.max(1,...daily.flatMap(([,e])=>[e.sale,e.expense]));
 return <><Heading eyebrow="YOUR NUMBERS" title="Reports & insights" subtitle="A clear picture of how your business is doing." action={<button className="btn subtle" onClick={()=>downloadFile("mezgeb-ledger-"+month+".csv",csv(rows),"text/csv;charset=utf-8")}><Download size={17}/> <Localized text="Export CSV"/></button>}/><MonthNav month={month} onChange={setMonth}/><Trend month={month}/><div className="stats three"><Tile title="Gross sales" value={money(summary.sales,doc.locale)} Icon={ArrowDownLeft} kind="positive"/><Tile title="Expenses" value={money(summary.expenses,doc.locale)} Icon={ArrowUpRight} kind="negative"/><Tile title="Net result" value={money(summary.profit,doc.locale)} Icon={Wallet}/></div><div className="report-grid"><div className="surface"><div className="surface-title"><h2><Localized text="Sales & expenses"/></h2><span><Localized text="Daily"/></span></div>{daily.length?<div className="chart">{daily.map(([day,e])=><div key={day} className="chart-row"><small>{day}</small><div className="chart-track"><span className="sale-bar" style={{width:(100*e.sale/max)+"%"}}/><span className="expense-bar" style={{width:(100*e.expense/max)+"%"}}/></div><strong>{money(e.sale-e.expense)}</strong></div>)}</div>:<Blank title="No activity in this month" Icon={ChartNoAxesCombined}/>}</div><div className="surface"><div className="surface-title"><h2><Localized text="VAT overview"/></h2><span><Localized text="Estimated · 15%"/></span></div>{doc.business.vatRegistered?<div className="vat-list"><div><span><Localized text="Output VAT"/></span><strong>{money(summary.outputVat)}</strong></div><div><span><Localized text="Estimated input VAT*"/></span><strong>− {money(summary.inputVat)}</strong></div><div className="vat-total"><span><Localized text="Estimated VAT due"/></span><strong>{money(summary.vatDue)}</strong></div><small>*Based on stock and utilities categories; eligibility and documentation require accountant review. Not a tax filing.</small></div>:<div className="notice">VAT reporting is disabled for this business.</div>}</div></div></>;
}

const UI_RELEASE=APP_VERSION;
function AppUpdate({compact=false}:{compact?:boolean}){
 const {doc,flush}=useLedger();const [busy,setBusy]=useState(false);const lock=useRef(false);const [status,setStatus]=useState("");const [candidate,setCandidate]=useState<UpdateInfo|null>(null);const [expanded,setExpanded]=useState(false);
 const native=typeof window!=="undefined"&&window.location.pathname.startsWith("/__mezgeb_native__/");
 const review=useRef(false);
 useEffect(()=>{if(native&&!compact&&!review.current&&new URLSearchParams(location.search).get("review")==="1"){review.current=true;void check();}},[native,compact]);
 const currentNotes=releaseInfo.notes[doc.locale as keyof typeof releaseInfo.notes]||releaseInfo.notes.en;
 async function check(){
  if(lock.current)return;lock.current=true;setBusy(true);setCandidate(null);setStatus("Checking for updates…");
  try{try{await flush();}catch{setStatus("Update paused: local records could not be safely saved. Export a backup first.");return;}const response=await fetch(native?"https://mezgeb-updates.eddieaman475.workers.dev/native-update.json":"/release.json",{cache:"no-store",credentials:"same-origin",signal:AbortSignal.timeout(15000)});if(!response.ok)throw Error("Unavailable");const payload=await response.json();if(native&&payload.available===false&&payload.reason==="pending_review"){setStatus("Updates paused for review");return;}const next=parseUpdate(payload,native,doc.locale);setCandidate(next);setStatus(next?"Update available":native?"No verified Android update is available.":"You have the latest available interface.");}
  catch{setStatus("Could not check for updates. Check your connection and try again.");}
  finally{lock.current=false;setBusy(false);}
 }
 return <section className="surface settings-section update-section signature-update-card" data-testid="settings-update-card"><div className="update-card-head"><span className="setting-icon"><Smartphone size={23}/></span><div><h2><Localized text="App updates"/></h2><p>Mezgeb 2</p></div><span className="update-version">v{UI_RELEASE}</span></div><div className="update-current"><span><Localized text="Installed version"/></span><b>{UI_RELEASE}</b></div><p className="muted"><Localized text="Keep Mezgeb up to date without losing your records."/></p><button className="btn primary full" data-testid="check-app-update" type="button" disabled={busy} onClick={()=>void check()}>{busy?<i className="mz-spin" aria-hidden="true"/>:<Download size={18}/>}<Localized text={busy?"Checking for updates…":"Check for updates"}/></button>{status&&<p className="update-status" role="status"><Localized text={status}/></p>}{candidate&&<div className="update-available"><b><Localized text="Available version"/> {candidate.version}</b>{candidate.bytes&&<p>{(candidate.bytes/1000000).toFixed(2)} MB</p>}{candidate.notes.length>0&&<ul className="release-notes">{candidate.notes.map((n,i)=><li key={i}>{n}</li>)}</ul>}{native?<a className="btn primary full" href={"/native-update?lang="+doc.locale}><Localized text="Upgrade now"/></a>:<button type="button" className="btn primary full" onClick={()=>{if(window.confirm("Reload Mezgeb now? Save any unfinished forms first."))void flush().then(()=>window.location.reload()).catch(()=>setStatus("Update paused: local records could not be safely saved. Export a backup first."));}}><Localized text="Update interface now"/></button>}</div>}<button className="update-info-toggle" type="button" aria-expanded={expanded||!compact} onClick={()=>setExpanded(x=>!x)} disabled={!compact}><span><Localized text="What's new"/></span><ChevronRight size={17} className={expanded||!compact?"update-chevron-open":""}/></button>{(expanded||!compact)&&<ul className="release-notes installed-notes">{currentNotes.map((n,i)=><li key={i}>{n}</li>)}</ul>}{!compact&&native&&<p className="muted"><Localized text="Android verifies the update package and signing certificate before installation."/></p>}</section>;
}

function Settings({section}:{section:string}){
 const {doc,update,replace,flush,commit}=useLedger();
 const sync=useSync();
 const [name,setName]=useState(doc.business.name);const [tin,setTin]=useState(doc.business.tin);const [phone,setPhone]=useState(doc.business.phone);const [vat,setVat]=useState(doc.business.vatRegistered);
 const [message,setMessage]=useState("");const [backupBusy,setBackupBusy]=useState(false);const saveGuard=useRef(false);const fileRef=useRef<HTMLInputElement>(null);
 useEffect(()=>{setName(doc.business.name);setTin(doc.business.tin);setPhone(doc.business.phone);setVat(doc.business.vatRegistered);},[doc.business]);
 useUnsavedChanges(section==="settings-business"&&(name!==doc.business.name||tin!==doc.business.tin||phone!==doc.business.phone||vat!==doc.business.vatRegistered),section==="settings-business"&&backupBusy);
 const save=async(e:FormEvent)=>{e.preventDefault();if(!name.trim()||saveGuard.current)return;saveGuard.current=true;setBackupBusy(true);try{await commit(s=>({...s,business:{name:name.trim(),tin:tin.trim(),phone:phone.trim(),vatRegistered:vat}}));setMessage("Saved on this device");}catch(e){setMessage(e instanceof Error?e.message:"Could not save business details.");}finally{saveGuard.current=false;setBackupBusy(false);}};
 const backup=async(asText=false)=>{if(backupBusy)return;setBackupBusy(true);try{const snapshot=await flush();const json=JSON.stringify(documentSchema.parse(snapshot),null,2);
 if(asText){
  if(!window.confirm("This copies private business records to your clipboard. Paste only into a trusted private file, then clear your clipboard. Continue?"))return;
  await navigator.clipboard.writeText(json);setMessage("JSON copied. Save as a private .json file and clear the clipboard.");return;
 }
 const result=await exportFile("mezgeb-backup-"+Date.now()+".json",json,"application/json");setMessage(result==="saved"?"Backup saved to your chosen location. Keep it private.":"Backup download requested. Verify the saved file before upgrading.");}catch(e){setMessage(e instanceof Error?e.message:"Backup could not be saved.");}finally{setBackupBusy(false);}};
 const importFile=async(file:File|undefined)=>{
  if(!file)return;
  if(sync.linkedAccountId){setMessage("Turn off cloud sync on this device before replacing the local ledger from a file. Export a backup first.");return;}
  try{
   if(file.size>25_000_000)throw Error("File is too large (25 MB maximum).");
   const raw=await file.text();const json=JSON.parse(raw);
   const imported=json?.version===2?documentSchema.parse(json):parseLegacy(raw);
   if(!window.confirm("Import "+imported.entries.length+" ledger entries and "+imported.customers.length+" customers? This replaces your current local ledger. Download a backup first."))return;
   if(doc.entries.length||doc.customers.length){const previous=await flush();await confirmExport("mezgeb-before-import-"+todayISO()+".json",JSON.stringify(previous,null,2),"application/json");}
   replace(imported);setMessage("Import accepted. Verify the transaction and customer totals before relying on this copy. Original backup file was not modified.");
  }catch(e){setMessage(e instanceof Error?"Import failed: "+e.message:"Import failed.");}
  finally{if(fileRef.current)fileRef.current.value="";}
 };
 const importOnDevice=async()=>{if(sync.linkedAccountId){setMessage("Turn off cloud sync before importing older ledger records. Your linked cloud copy is protected.");return;}const old=localStorage.getItem("mezgeb_v1");if(!old){setMessage("No legacy mezgeb_v1 data found in this browser. Use a JSON export from the old app.");return;}try{const imported=parseLegacy(old);if(window.confirm("Import "+imported.entries.length+" legacy transactions? Download a backup of the current ledger first.")){if(doc.entries.length||doc.customers.length){const previous=await flush();await confirmExport("mezgeb-before-import-"+todayISO()+".json",JSON.stringify(previous,null,2),"application/json");}replace(imported);setMessage("Legacy data imported. The old copy is unchanged.");}}catch(e){setMessage(e instanceof Error?e.message:"Invalid legacy data.");}};
 if(section==="settings")return <SettingsIndex updateCard={<AppUpdate compact/>}/>;
 return <div className="signature-detail"><DetailHeading section={section}/>{section==="settings-business"&&<Businesses/>}{section==="settings-security"&&<Lock/>}{section==="settings-backup"&&<Trash/>}{section==="account"&&<AccountOverview/>}{section==="settings-business"&&<section className="surface settings-section"><div className="surface-title"><h2><Localized text="Business profile"/></h2><Settings2 size={18}/></div><form onSubmit={save}><label><Localized text="Business name"/><input required maxLength={180} value={name} onChange={e=>setName(e.target.value)}/></label><div className="form-grid"><label>TIN<input maxLength={60} value={tin} onChange={e=>setTin(e.target.value)}/></label><label><Localized text="Phone"/><input type="tel" inputMode="tel" maxLength={60} value={phone} onChange={e=>setPhone(e.target.value)}/></label></div><label className="check-row"><input type="checkbox" checked={vat} onChange={e=>setVat(e.target.checked)}/><span>VAT registered <small>Enable VAT-inclusive reporting estimates</small></span></label><button className="btn primary" type="submit" disabled={backupBusy}><Localized text="Save business details"/></button></form></section>}{(section==="settings-language"||section==="settings-appearance")&&<Preferences section={section}/>}
 {section==="settings-tax"&&<section className="surface settings-section"><h2><Localized text="Tax & receipts"/></h2><label className="check-row"><input type="checkbox" checked={doc.business.vatRegistered} onChange={e=>update(d=>({...d,business:{...d.business,vatRegistered:e.target.checked}}))}/><span><Localized text="VAT registered"/> <small><Localized text="Enable estimated VAT reporting"/></small></span></label><p className="notice">Receipts are local drafts, not official tax documents. Official issuance requires verified backend integration.</p></section>}
 {section==="settings-security"&&<SecurityOverview/>}{section==="settings-cloud"&&(workspaceId==="main"?<CloudBackup/>:<p>{localize(doc.locale,"Additional businesses are stored on this device only.")}</p>)}{section==="settings-backup"&&<section className="surface settings-section"><div className="surface-title"><h2><Localized text="Data & backup"/></h2><Download size={18}/></div><p className="muted">Your ledger saves first on this device. Export JSON regularly; keep a private copy outside this app. If saving fails, use Copy JSON as text.</p><button className="btn subtle full" disabled={backupBusy} onClick={()=>void backup()}><Download size={18}/> <Localized text="Download JSON backup"/></button><button className="btn subtle full" disabled={backupBusy} onClick={()=>void backup(true)}><Localized text="Copy JSON as text"/></button><input aria-label="Select legacy JSON or backup file" type="file" ref={fileRef} accept=".json,application/json" onChange={e=>void importFile(e.target.files?.[0])}/><button className="btn subtle full" onClick={()=>void importOnDevice()}><Upload size={18}/> Import older browser data</button><p className="muted">Choose File imports a saved Mezgeb JSON backup. Check your totals before removing the original app. Imports require confirmation. Before changing APK signing identity, save your backup outside the app, open it to verify it, and keep the old app until the restored totals are confirmed.</p></section>}{section==="settings-updates"&&<AppUpdate/>}{section==="settings-help"&&<section className="surface settings-section"><SignatureTour manual/><p><Localized text="Keep your records safe"/></p><a className="btn subtle full" href="/settings-backup"><Localized text="Data & backup"/></a></section>}{section==="settings-about"&&<section className="surface settings-section"><MezgebBrand/><h2>Signature {UI_RELEASE}</h2><p>Mezgeb by Hisab Technologies.</p><a className="btn subtle full" href="/privacy"><Localized text="View privacy notice"/></a></section>}{message&&<p role="status" className="toast"><Localized text={message}/></p>}</div>;
}

function Plans(){
 return <><Heading eyebrow="MEZGEB PLANS" title="Grow with Mezgeb" subtitle="Designed for daily business records, from your first sale to your busiest month."/><div className="plan-grid">{[
  {name:"Free",price:"0 ETB",tag:"Available now",features:["Daily sales and expenses","Up to 30 local draft receipts per month","Dube credit tracking in local preview","Manual JSON backup"]},
  {name:"Standard",price:"Coming soon",tag:"Backend connection required",features:["Verified subscription entitlement","Unlimited receipts (subject to issuance rules)","Advanced reporting","Account cloud access"]},
  {name:"Premium",price:"Coming soon",tag:"Backend connection required",features:["Everything in Standard","Premium Dube tools","Priority support","Multi-device features"]}
 ].map((plan,i)=><article className={"plan-card "+(i===1?"featured":"")} key={plan.name}><span className="eyebrow">{plan.tag}</span><h2>{plan.name}</h2><div className="plan-price">{plan.price}</div><ul>{plan.features.map(f=><li key={f}><Check size={17}/>{f}</li>)}</ul><button className={"btn full "+(i===0?"primary":"subtle")} disabled={i!==0}>{i===0?"Current local preview":"Payments not connected"}</button></article>)}</div><div className="notice"><CircleAlert size={17}/> Pricing, paid entitlements, and checkout will be enabled only after secure server verification and a configured Chapa integration.</div></>;
}

export function Workspace({section}:{section:string}){
 const {doc,ready,error}=useLedger();
 const [newType,setNewType]=useState<EntryType|null>(null);
 const [editing,setEditing]=useState<Entry|null>(null);
 const [receiptView,setReceiptView]=useState<Entry|null>(null);
 const [focusCustomer,setFocusCustomer]=useState<string|null>(null);const [saveNotice,setSaveNotice]=useState(false);
 useEffect(()=>{const read=()=>{const q=new URLSearchParams(window.location.search);setFocusCustomer(q.get("customer"));};read();window.addEventListener("popstate",read);window.addEventListener("mezgeb-native-navigation",read);return()=>{window.removeEventListener("popstate",read);window.removeEventListener("mezgeb-native-navigation",read);};},[section]);
 useEffect(()=>{if(!saveNotice)return;const t=setTimeout(()=>setSaveNotice(false),2200);return()=>clearTimeout(t);},[saveNotice]);
 const [month,setMonth]=useState(monthOf(todayISO()));
 const [search,setSearch]=useState("");
 const [filter,setFilter]=useState<"all"|EntryType>("all");
 const [introSeen,setIntroSeen]=useState<boolean|null>(null);
 useEffect(()=>{try{setIntroSeen(window.localStorage.getItem("mezgeb_intro_seen")==="1");}catch{setIntroSeen(false);}},[]);
 const summary=useMemo(()=>totals(doc.entries,month,doc.business.vatRegistered),[doc.entries,month,doc.business.vatRegistered]);
 const current=useMemo(()=>doc.entries.filter(e=>monthOf(e.date)===month&& (filter==="all"||e.type===filter)&&([e.note,e.category,e.pay].join(" ").toLowerCase().includes(search.toLowerCase()))).sort((a,b)=>b.createdAt-a.createdAt),[doc.entries,month,filter,search]);
 const recent=useMemo(()=>[...doc.entries].sort((a,b)=>b.createdAt-a.createdAt).slice(0,6),[doc.entries]);
 if(error&&!ready)return <div className="fatal"><h1>Could not open your local data</h1><p>{error}</p><p>Do not clear browser storage. Your existing data has not been overwritten.</p></div>;
 if(!ready||introSeen===null)return <div className="loading-shell"><span className="brand-symbol"><BookOpenText/></span><h1>Mezgeb መዝገብ</h1><p><Localized text="Opening your ledger…"/></p></div>;
 if(!doc.business.name&&section==="home"&&!introSeen)return <WelcomeIntro onStart={()=>{try{window.localStorage.setItem("mezgeb_intro_seen","1");}catch{}setIntroSeen(true);}}/>;
 if(!doc.business.name&&section!=="account"&&!section.startsWith("settings"))return <Onboard/>;
 const l=(key:CopyKey)=>label(doc.locale,key);
 const l2=(s:string)=>localize(doc.locale,s);
 return <Shell onNew={()=>setNewType("sale")} onSearchEntry={setEditing} onSearchReceipt={setReceiptView}>
  {section==="home"&&<>
   <Heading eyebrow="YOUR BUSINESS AT A GLANCE" title={tr(doc.locale,words.greeting)} subtitle={doc.business.name+" · "+l("hello")} action={<div className="action-pair"><button className="btn primary" onClick={()=>setNewType("sale")}><Plus size={18}/>{l("sale")}</button><button className="btn subtle" onClick={()=>setNewType("expense")}><ArrowUpRight size={18}/>{l("expense")}</button></div>}/>
   <div className="signature-balance"><div><span>{tr(doc.locale,words.balance)}</span><strong>{money(summary.profit,doc.locale)}</strong><small>{doc.business.name} · {month}</small></div><span className="signature-balance-icon"><Wallet size={32}/></span></div><SignatureTour onNew={()=>setNewType("sale")}/>
   <MonthNav month={month} onChange={setMonth}/><Trend month={month}/>
   <div className="stats four signature-stats"><Tile title={l("sales")} value={money(summary.sales,doc.locale)} Icon={ArrowDownLeft} kind="positive" note={l2("Transactions")+": "+summary.count}/><Tile title={l("expenses")} value={money(summary.expenses,doc.locale)} Icon={ArrowUpRight} kind="negative"/><Tile title={l("balance")} value={money(summary.profit,doc.locale)} Icon={Wallet}/><Tile title={l("outstanding")} value={money(outstanding(doc.customers),doc.locale)} Icon={Users}/></div>
   <div className="home-grid"><section className="surface"><div className="surface-title"><h2>{l("recent")}</h2><a href="/ledger">{tr(doc.locale,words.view)} <ArrowRight size={15}/></a></div><EntryList entries={recent} onSelect={setEditing} locale={doc.locale}/></section><section className="surface quick-panel"><div className="surface-title"><h2>{tr(doc.locale,words.quick)}</h2></div><button onClick={()=>setNewType("sale")}><span className="quick-icon sale"><Plus size={20}/></span><span><b><Localized text="New sale"/></b><small><Localized text="Capture revenue in seconds"/></small></span><ChevronRight size={17}/></button><button onClick={()=>setNewType("expense")}><span className="quick-icon expense"><ArrowUpRight size={20}/></span><span><b><Localized text="New expense"/></b><small><Localized text="Track where money goes"/></small></span><ChevronRight size={17}/></button><a href="/dube"><span className="quick-icon credit"><Users size={20}/></span><span><b><Localized text="Dube book"/></b><small><Localized text="Manage customer balances"/></small></span><ChevronRight size={17}/></a><a href="/reports"><span className="quick-icon report"><ChartNoAxesCombined size={20}/></span><span><b><Localized text="Reports"/></b><small><Localized text="See the bigger picture"/></small></span><ChevronRight size={17}/></a></section></div>
  </>}
  {section==="ledger"&&<><Heading eyebrow="ALL YOUR TRANSACTIONS" title={l("ledger")} subtitle="A clear, searchable record of your business activity." action={<div className="action-pair"><button className="btn primary" onClick={()=>setNewType("sale")}><Plus size={17}/> <Localized text="Sale"/></button><button className="btn subtle" onClick={()=>setNewType("expense")}><Plus size={17}/> <Localized text="Expense"/></button></div>}/><MonthNav month={month} onChange={setMonth}/><div className="stats three"><Tile title={l("sales")} value={money(summary.sales,doc.locale)} Icon={ArrowDownLeft} kind="positive"/><Tile title={l("expenses")} value={money(summary.expenses,doc.locale)} Icon={ArrowUpRight} kind="negative"/><Tile title={l("balance")} value={money(summary.profit,doc.locale)} Icon={Wallet}/></div><div className="surface"><div className="surface-title"><h2><Localized text="Transactions"/></h2><span>{current.length} results</span></div><div className="list-tools"><label className="search"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={l("search")} aria-label="Search ledger"/></label><div className="filter-group"><Filter size={17}/><select aria-label="Filter transaction type" value={filter} onChange={e=>setFilter(e.target.value as "all"|EntryType)}><option value="all"><Localized text="All types"/></option><option value="sale"><Localized text="Sales"/></option><option value="expense"><Localized text="Expenses"/></option></select></div></div><EntryList entries={current} onSelect={setEditing} locale={doc.locale}/></div></>}
  {section==="receipts"&&<Receipts onView={setReceiptView}/>}
  {section==="reports"&&<Reports/>}
  {section==="dube"&&<Dube focusCustomer={focusCustomer}/> }
  {(section==="account"||section.startsWith("settings"))&&<Settings key={section} section={section}/>}
  {section==="plans"&&<Plans/>}
  {newType&&<EntryEditor key={newType+"-new"} type={newType} entry={null} onSaved={()=>setSaveNotice(true)} onClose={()=>setNewType(null)}/>}
  {editing&&<EntryEditor key={editing.id} type={editing.type} entry={editing} onSaved={()=>setSaveNotice(true)} onClose={()=>setEditing(null)}/>}
  {receiptView&&<ReceiptDetail entry={receiptView} onClose={()=>setReceiptView(null)}/>} {saveNotice&&<div className="signature-save-toast" role="status"><Check size={18}/> <Localized text="Saved on this device"/></div>}
 </Shell>;
}
