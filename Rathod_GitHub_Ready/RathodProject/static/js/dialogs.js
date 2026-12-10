/* Premium popup dialogs: uiAlert / uiConfirm / uiPrompt.
   They replace the plain browser alert(), confirm() and prompt() boxes. */
(function(){
  const TONES={
    error:{c:'#ef4444',i:'fa-circle-exclamation',t:'Something went wrong'},
    warning:{c:'#f59e0b',i:'fa-triangle-exclamation',t:'Please check'},
    success:{c:'#22c55e',i:'fa-circle-check',t:'Done'},
    info:{c:'#3b82f6',i:'fa-circle-info',t:'Notice'},
    confirm:{c:'#f59e0b',i:'fa-circle-question',t:'Are you sure?'},
    danger:{c:'#ef4444',i:'fa-trash-can',t:'Are you sure?'},
    password:{c:'#3b82f6',i:'fa-key',t:'Password'}
  };
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  let overlay=null, queue=[], busy=false;

  function build(){
    overlay=document.createElement('div'); overlay.className='ev-dlg-overlay';
    overlay.innerHTML='<div class="ev-dlg" role="dialog" aria-modal="true"></div>';
    document.body.appendChild(overlay);
  }
  function run(){
    if(busy||!queue.length) return; busy=true;
    const job=queue.shift(); if(!overlay) build();
    const tone=TONES[job.tone]||TONES.info, box=overlay.firstChild;
    box.style.setProperty('--ev-tone',tone.c);
    const fields=(job.fields||[]).map((f,i)=>
      '<div><label for="evf'+i+'">'+esc(f.label)+'</label>'+
      (f.type==='textarea'?'<textarea id="evf'+i+'" placeholder="'+esc(f.placeholder||'')+'"></textarea>'
        :'<input id="evf'+i+'" type="'+(f.type||'text')+'" placeholder="'+esc(f.placeholder||'')+'" autocomplete="off"/>')+
      (f.hint?'<div class="ev-dlg-hint">'+esc(f.hint)+'</div>':'')+'</div>').join('');
    box.innerHTML='<div class="ev-dlg-icon"><i class="fas '+tone.i+'"></i></div><h3>'+esc(job.title||tone.t)+'</h3>'+
      (job.message?'<p>'+esc(job.message)+'</p>':'')+
      (fields?'<div class="ev-dlg-fields">'+fields+'</div><div class="ev-dlg-err"></div>':'')+
      '<div class="ev-dlg-actions">'+(job.cancel?'<button class="ev-dlg-btn" data-r="cancel">'+esc(job.cancelText||'Cancel')+'</button>':'')+
      '<button class="ev-dlg-btn primary'+(job.tone==='warning'?' accent-text':'')+'" data-r="ok">'+esc(job.okText||'OK')+'</button></div>';
    overlay.classList.add('open');
    const inputs=[...box.querySelectorAll('input,textarea')], err=box.querySelector('.ev-dlg-err');
    const finish=val=>{overlay.classList.remove('open');document.removeEventListener('keydown',onKey,true);
      setTimeout(()=>{busy=false;job.resolve(val);run();},180);};
    const ok=()=>{
      if(!inputs.length) return finish(true);
      const vals=inputs.map(i=>i.value);
      if(job.validate){const m=job.validate(vals); if(m){err.textContent=m;err.style.display='block';return;}}
      finish(vals);
    };
    const cancel=()=>finish(job.cancel?(inputs.length?null:false):true);
    function onKey(e){ if(e.key==='Escape'){e.preventDefault();cancel();}
      else if(e.key==='Enter'&&e.target.tagName!=='TEXTAREA'){e.preventDefault();ok();} }
    document.addEventListener('keydown',onKey,true);
    box.querySelector('[data-r=ok]').onclick=ok;
    const cb=box.querySelector('[data-r=cancel]'); if(cb) cb.onclick=cancel;
    setTimeout(()=>{(inputs[0]||box.querySelector('[data-r=ok]')).focus();},60);
  }
  const push=job=>new Promise(res=>{job.resolve=res;queue.push(job);run();});

  window.uiAlert=(message,type='info',title)=>push({message,tone:type,title});
  window.uiConfirm=(message,opts={})=>push({message,tone:opts.danger===false?'confirm':'danger',title:opts.title,okText:opts.okText||'Yes, continue',cancel:true,cancelText:'Cancel'});
  window.uiPrompt=opts=>push(Object.assign({tone:'password',cancel:true},opts));
  window.alert=m=>{uiAlert(m,'info');};

  // Password rules used everywhere
  window.strongPasswordError=p=>(p&&p.length>=8&&/[A-Z]/.test(p)&&/[a-z]/.test(p)&&/\d/.test(p)&&/[^A-Za-z0-9]/.test(p))
    ?'':'Password must be 8+ characters with an uppercase letter, a lowercase letter, a number and a special character.';
})();
