const release={available:true,versionName:"2.1.0",versionCode:21,bytes:1709673,apkPath:"/releases/Mezgeb-2.1.0.apk",sha256:"b343dbb6bcfa5101165970d2f3f153200cd552ba49451fdc29e0e6d5561c4f42",notes:{en:["Floating navigation, sliding violet selection and a separate New entry button."]}};
export default {async fetch(req,env){
 const path=new URL(req.url).pathname;
 if(!['GET','HEAD'].includes(req.method))return new Response(null,{status:405});
 if(path==='/native-update.json')return Response.json(release,{headers:{'Access-Control-Allow-Origin':'*','Cache-Control':'no-store'}});
 if(path!==release.apkPath && path!=="/releases/Mezgeb-2.0.0.apk")return new Response(null,{status:404});
 const apk=await env.RELEASES.get(path.split('/').pop());
 if(!apk||apk.size!==release.bytes)return new Response(null,{status:503});
 return new Response(req.method==='HEAD'?null:apk.body,{headers:{'Content-Type':'application/vnd.android.package-archive','Content-Disposition':'attachment; filename="'+path.split('/').pop()+'"','Content-Length':String(apk.size),'X-Content-Type-Options':'nosniff'}});
}};
