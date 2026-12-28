const release={available:true,versionName:"2.1.1",versionCode:22,bytes:1709673,apkPath:"/releases/Mezgeb-2.1.1.apk",sha256:"3af168145963ffacce3c4c7cae6cd5b290f6b57326be0fca2cbd2fbb2e2c4af6",notes:{en:["Stops pull-down stretch at the edge of the screen while preserving normal scrolling."]}};
export default {async fetch(req,env){
 const path=new URL(req.url).pathname;
 if(!['GET','HEAD'].includes(req.method))return new Response(null,{status:405});
 if(path==='/native-update.json')return Response.json({available:false,reason:"pending_review"},{headers:{'Access-Control-Allow-Origin':'*','Cache-Control':'no-store'}});
 if(path!==release.apkPath && path!=="/releases/Mezgeb-2.1.0.apk" && path!=="/releases/Mezgeb-2.0.0.apk")return new Response(null,{status:404});
 const apk=await env.RELEASES.get(path.split('/').pop());
 if(!apk||apk.size!==(path===release.apkPath?release.bytes:1709673))return new Response(null,{status:503});
 return new Response(req.method==='HEAD'?null:apk.body,{headers:{'Content-Type':'application/vnd.android.package-archive','Content-Disposition':'attachment; filename="'+path.split('/').pop()+'"','Content-Length':String(apk.size),'X-Content-Type-Options':'nosniff'}});
}};
