import {useEffect,useRef,useState} from "react";
import {Download} from "lucide-react";
import {useLedger} from "@/app/providers";
import {localize} from "@/components/localized";
import {parseUpdate,type UpdateInfo} from "@/lib/app-update";
import {usePathname,navigate} from "./navigation";

export function ReleaseNotice(){
 const {ready,doc}=useLedger(), path=usePathname();
 const [info,set]=useState<UpdateInfo|null>(null);
 const dismissed=useRef("");
 useEffect(()=>{
  if(!ready)return;
  let last=0, controller:AbortController|undefined, stopped=false;
  const check=async()=>{
   if(document.hidden||controller||!navigator.onLine||Date.now()-last<600000)return;
   last=Date.now();controller=new AbortController();
   const timer=setTimeout(()=>controller?.abort(),15000);
   try{
    const response=await fetch("https://mezgeb-updates.eddieaman475.workers.dev/native-update.json",{signal:controller.signal,cache:"no-store",credentials:"omit",redirect:"error"});
    if(!response.ok)throw Error();
    const candidate=parseUpdate(await response.json(),true,doc.locale);
    if(!stopped)set(candidate?.version===dismissed.current?null:candidate);
   }catch{last=0;if(!stopped)set(null);}
   finally{clearTimeout(timer);controller=undefined;}
  };
  const timer=setTimeout(check,1500);
  document.addEventListener("visibilitychange",check);
  window.addEventListener("online",check);
  return()=>{stopped=true;controller?.abort();clearTimeout(timer);document.removeEventListener("visibilitychange",check);window.removeEventListener("online",check);};
 },[ready,doc.locale]);
 if(!info||!doc.business.name||path!=="/")return null;
 const t=(s:string)=>localize(doc.locale,s);
 function hide(){dismissed.current=info?.version||"";set(null);}
 return <aside className="mz-notice" aria-live="polite">
  <strong><Download size={18}/>{t("Update available")} · {info.version}</strong>
  <div><button type="button" onClick={hide}>{t("Later")}</button>
  <button className="btn primary" type="button" onClick={()=>{hide();navigate("/settings-updates?review=1")}}>{t("Review update")}</button></div>
 </aside>;
}
