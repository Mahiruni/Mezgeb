import {expect,it} from 'vitest';
import {label,localeOptions,copy,type CopyKey} from './mezgeb';
import {translate} from './phrases';
import {parseUpdate} from './app-update';
it('localizes all core ledger labels for every offered language',()=>{
 for(const {code} of localeOptions.slice(1)){
  for(const key of Object.keys(copy.en) as CopyKey[]) {
   expect(label(code,key),code+' '+key).not.toBe(copy.en[key]);
  }
 }
});
it('translates progress states without modifying user strings',()=>{
 for(const {code} of localeOptions.slice(1)){
  for(const state of ['Adding…','Deleting…','Updating…','Downloading…','Verifying…','Installing…'])expect(translate(code,state)).not.toBe(state);
  expect(translate(code,'Customer A123')).toBe('Customer A123');
 }
});
it('never offers paused packages',()=>expect(parseUpdate({available:false,reason:'pending_review'},true,'en')).toBeNull());
import {tr,stories,words} from './signature-copy';
it('localizes onboarding and its actions in every supported language',()=>{
 for (const {code} of localeOptions.slice(1)) {
  const phrases=[...Object.values(words),...stories.flatMap(s=>[s.title,s.body,s.tag,s.feature])];
  for (const p of phrases) if(p[0]!=="Mezgeb")expect(tr(code,p),code+' '+p[0]).not.toBe(p[0]);
 }
});
