const release={"available":true,"versionName":"2.2.0","versionCode":23,"bytes":1734324,"apkPath":"/releases/Mezgeb-2.2.0.apk","sha256":"dcca99a61d346215d91583a675b68f6f9185bd48118ab64aa24512af6affa19f","notes":{"en":["Automatic update checks and clearer download progress."],"am":["ራስ-ሰር የዝመና ፍለጋ እና የማውረድ ሂደት ማሳያ።"],"om":["Haaromsa ofumaan barbaada, adeemsa buufannaa agarsiisa."],"ti":["ዝመና ብባዕሉ ይደሊ፣ ከይዲ ምውራድ የርኢ።"],"so":["Hubinta cusboonaysiinta oo otomaatig ah iyo muujinta soo dejinta."],"aa":["Qusbane isih gorra, oobisiyya yaybulla."],"ar":["بحث تلقائي عن التحديثات وعرض تقدّم التنزيل."]}};
export default {async fetch(req,env){
 const path=new URL(req.url).pathname;
 if(!['GET','HEAD'].includes(req.method))return new Response(null,{status:405});
 if(path==='/native-update.json')return Response.json(release,{headers:{'Access-Control-Allow-Origin':'*','Cache-Control':'no-store'}});
 if(path!==release.apkPath && path!=="/releases/Mezgeb-2.1.1.apk" && path!=="/releases/Mezgeb-2.1.0.apk" && path!=="/releases/Mezgeb-2.0.0.apk")return new Response(null,{status:404});
 const apk=await env.RELEASES.get(path.split('/').pop());
 if(!apk||apk.size!==(path===release.apkPath?release.bytes:1709673))return new Response(null,{status:503});
 return new Response(req.method==='HEAD'?null:apk.body,{headers:{'Content-Type':'application/vnd.android.package-archive','Content-Disposition':'attachment; filename="'+path.split('/').pop()+'"','Content-Length':String(apk.size),'X-Content-Type-Options':'nosniff'}});
}};
