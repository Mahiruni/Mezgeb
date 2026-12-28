const release={"available":true,"versionName":"2.3.0","versionCode":24,"bytes":1738420,"apkPath":"/releases/Mezgeb-2.3.0.apk","sha256":"0e0dfcacfbe2cfb6eefc7387af3bcff0c91318938faa2022c083365586841b36","notes":{"en":["Floating header, new menu shortcuts and redesigned settings and lists."],"am":["አዲስ ራስጌ፣ የምናሌ አቋራጮች፣ ቅንብሮችና ዝርዝሮች።"],"om":["Mataduree, baafata, qindaaʼinootaa fi tarreewwan haaraa."],"ti":["ሓድሽ ርእሲ፣ ዝርዝር ምርጫን ቅጥዕታትን።"],"so":["Madax cusub, liiska gaaban iyo dejinta oo la hagaajiyay."],"aa":["Qusba menu, massoyna kee galme."],"ar":["شريط علوي عائم واختصارات جديدة وقوائم وإعدادات بتصميم جديد."]}};
export default {async fetch(req,env){
 const path=new URL(req.url).pathname;
 if(!['GET','HEAD'].includes(req.method))return new Response(null,{status:405});
 if(path==='/native-update.json')return Response.json(release,{headers:{'Access-Control-Allow-Origin':'*','Cache-Control':'no-store'}});
 if(path!==release.apkPath && path!=="/releases/Mezgeb-2.2.0.apk" && path!=="/releases/Mezgeb-2.1.1.apk" && path!=="/releases/Mezgeb-2.1.0.apk" && path!=="/releases/Mezgeb-2.0.0.apk")return new Response(null,{status:404});
 const apk=await env.RELEASES.get(path.split('/').pop());
 if(!apk||apk.size!==(path===release.apkPath?release.bytes:path==="/releases/Mezgeb-2.2.0.apk"?1734324:1709673))return new Response(null,{status:503});
 return new Response(req.method==='HEAD'?null:apk.body,{headers:{'Content-Type':'application/vnd.android.package-archive','Content-Disposition':'attachment; filename="'+path.split('/').pop()+'"','Content-Length':String(apk.size),'X-Content-Type-Options':'nosniff'}});
}};
