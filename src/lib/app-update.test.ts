import {describe,it,expect} from "vitest";
import {parseUpdate} from "./app-update";
const candidate={available:true,versionName:"2.1.1",versionCode:22,bytes:1900000,apkPath:"/releases/mezgeb.apk",sha256:"a".repeat(64),notes:{en:["New release"],am:["ዝመና"]}};
describe("settings update metadata",()=>{
 it("does not advertise unpublished releases",()=>expect(parseUpdate({available:false},true,"en")).toBeNull());
 it("requires newer native version code and valid manifest",()=>{expect(parseUpdate(candidate,true,"am")).toEqual({version:"2.1.1",bytes:1900000,notes:["ዝመና"]});expect(parseUpdate({...candidate,versionCode:21},true,"en")).toBeNull();});
 it("rejects unsafe paths and incomplete integrity metadata",()=>{expect(()=>parseUpdate({...candidate,apkPath:"https://elsewhere.test/a.apk"},true,"en")).toThrow();expect(()=>parseUpdate({...candidate,sha256:"bad"},true,"en")).toThrow();});
 it("separates web and Android release metadata",()=>{expect(parseUpdate({version:"2.1.1",notes:{en:["Web"]}},false,"en")?.version).toBe("2.1.1");expect(()=>parseUpdate({version:"2.1.1"},true,"en")).toThrow();});
});
