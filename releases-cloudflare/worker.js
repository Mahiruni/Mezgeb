const release={available:true,versionName:"2.0.0",versionCode:20,bytes:1709673,apkPath:"/releases/Mezgeb-2.0.0.apk",sha256:"b10ec3a8ce83f8f001094a5ce4d4cd36830e780c96b4ac9b3a2e8133f3849ecb",notes:{en:["Compact header, JSON backups and signed updates for Mezgeb 2."]}};
export default {async fetch(req,env){
 const path=new URL(req.url).pathname;
 if(!['GET','HEAD'].includes(req.method))return new Response(null,{status:405});
 if(path==='/native-update.json')return Response.json(release,{headers:{'Access-Control-Allow-Origin':'*','Cache-Control':'no-store'}});
 if(path!==release.apkPath)return new Response(null,{status:404});
 const apk=await env.RELEASES.get(path.split('/').pop());
 if(!apk||apk.size!==release.bytes)return new Response(null,{status:503});
 return new Response(req.method==='HEAD'?null:apk.body,{headers:{'Content-Type':'application/vnd.android.package-archive','Content-Disposition':'attachment; filename="Mezgeb-2.0.0.apk"','Content-Length':String(apk.size),'X-Content-Type-Options':'nosniff'}});
}};
