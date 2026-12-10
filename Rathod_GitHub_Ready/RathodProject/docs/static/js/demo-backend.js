/* EVENTORA – GitHub Pages DEMO backend.
   GitHub Pages has no Python server, so this file fakes the /api/* calls
   inside the browser (data is kept in this browser's localStorage only).
   It is used ONLY in /docs (the preview). The real Flask app does not load it. */
(function(){
  var K='eventora_demo_v1';
  function load(){try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return {}}}
  var S=load(); S.kv=S.kv||{}; S.users=S.users||[]; S.session=S.session||null;
  if(!S.users.some(function(u){return u.role==='admin'})){
    S.users.push({uid:'demo_admin',name:'Demo Admin',email:'admin@demo.test',password:'Demo@12345',phone:'9000000000',role:'admin',photo:'',dob:'',address:''});
  }
  function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
  function pub(u){return u&&{uid:u.uid,id:u.uid,name:u.name,email:u.email,phone:u.phone,photo:u.photo||'',dob:u.dob||'',address:u.address||'',role:u.role}}
  function me(){return S.users.find(function(u){return u.uid===S.session})||null}
  function json(o,status){return new Response(JSON.stringify(o),{status:status||200,headers:{'Content-Type':'application/json'}})}
  function parts(p){return p.replace(/^\/+|\/+$/g,'').split('/').filter(Boolean)}
  function tree(prefix){
    var pre=prefix?prefix+'/':'',out=null,hit=false;
    Object.keys(S.kv).forEach(function(k){
      if(k===prefix){hit=true;out=S.kv[k];return}
      if(prefix&&k.indexOf(pre)!==0)return;
      hit=true; out=(out&&typeof out==='object')?out:{};
      var ks=k.slice(pre.length).split('/'),cur=out;
      ks.slice(0,-1).forEach(function(x){cur=cur[x]=cur[x]||{}});
      cur[ks[ks.length-1]]=S.kv[k];
    });
    return hit?out:null;
  }
  function del(p){Object.keys(S.kv).forEach(function(k){if(k===p||k.indexOf(p+'/')===0)delete S.kv[k]})}
  var realFetch=window.fetch.bind(window);
  window.fetch=function(url,opt){
    opt=opt||{};
    var u=String(url);
    if(u.indexOf('/api/')!==0) return realFetch(url,opt);
    var m=(opt.method||'GET').toUpperCase(), path=u.split('?')[0].replace(/^\/api\//,'');
    var body={}; try{body=opt.body&&typeof opt.body==='string'?JSON.parse(opt.body):{}}catch(e){}
    return Promise.resolve().then(function(){
      if(path==='health') return json({ok:true,demo:true});
      if(path==='auth/me') return json({user:pub(me())});
      if(path==='auth/login'){
        var e=(body.email||'').trim().toLowerCase();
        var u2=S.users.find(function(x){return x.email===e&&x.password===body.password});
        if(!u2) return json({message:'Invalid email or password.',code:'auth/invalid-credential'},401);
        S.session=u2.uid;save();return json({user:pub(u2)});
      }
      if(path==='auth/register'){
        var em=(body.email||'').trim().toLowerCase();
        if(S.users.some(function(x){return x.email===em})) return json({message:'Email already in use. Please use another email.',code:'auth/email-already-in-use'},409);
        var nu={uid:'demo_'+Date.now().toString(36),name:body.name||'User',email:em,password:body.password,phone:body.phone||'',role:'user',photo:'',dob:'',address:''};
        S.users.push(nu);S.session=nu.uid;save();return json({user:pub(nu)});
      }
      if(path==='auth/logout'){S.session=null;save();return json({ok:true})}
      if(path==='auth/change-password'){var c=me();if(c){c.password=body.new_password;save()}return json({ok:true})}
      if(path==='auth/forgot'||path==='auth/reset') return json({ok:true,message:'Demo mode: no email is sent.'});
      if(path==='profile'){
        var cu=me(); if(!cu) return json({message:'Login required.',code:'auth/required'},401);
        if(m!=='GET'){['name','phone','photo','dob','address'].forEach(function(k){if(k in body)cu[k]=body[k]});save()}
        return json({user:pub(cu)});
      }
      if(path==='data/stats'){
        return json({value:{eventsHosted:Object.keys(S.kv).filter(function(k){return /^events\/[^/]+$/.test(k)}).length,
          registeredUsers:S.users.filter(function(x){return x.role==='user'}).length,
          eventCategories:((tree('content')||{}).categories||[]).length}});
      }
      if(path.indexOf('data/')===0){
        var p=parts(decodeURIComponent(path.slice(5))).join('/');
        if(m==='GET') return json({value:tree(p)});
        if(m==='DELETE'){del(p);save();return json({ok:true})}
        var v=body.value;
        if(m==='PATCH'&&v&&typeof v==='object'){var old=tree(p);if(old&&typeof old==='object')v=Object.assign(old,v)}
        del(p);S.kv[p]=v;save();return json({ok:true,value:v});
      }
      if(path==='upload'){
        var f=opt.body&&opt.body.get&&opt.body.get('file');
        if(!f) return json({message:'No file',code:'upload/none'},400);
        return new Promise(function(res){var r=new FileReader();r.onload=function(){res(json({url:r.result}))};r.readAsDataURL(f)});
      }
      if(path==='uploads') return json({value:[]});
      return json({message:'This action needs the real server (Flask). It is disabled in the GitHub demo.',code:'demo/unsupported'},501);
    });
  };
})();
