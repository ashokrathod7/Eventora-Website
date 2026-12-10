/* Dashboard sidebar click router */
/* FINAL SIDEBAR CLICK ROUTER */
document.addEventListener('click', function(e){
  const link=e.target.closest && e.target.closest('#adminSidebar .sidebar-link, #userSidebar .sidebar-link');
  if(!link) return;

  const oc=link.getAttribute('onclick')||'';

  // IMPORTANT: only intercept actual dashboard navigation.
  // Theme, Logout and other action controls must keep their normal onclick/listeners.
  const m=oc.match(/navigateDash\('([^']+)','([^']+)'\)/);
  if(m){
    e.preventDefault();
    e.stopPropagation();
    try{ window.getSelection()?.removeAllRanges(); }catch(_){}
    navigateDash(m[1],m[2]);
    return;
  }

  const hm=oc.match(/^\s*navigate\('([^']+)'\)\s*;?\s*$/);
  if(hm){
    e.preventDefault();
    e.stopPropagation();
    try{ window.getSelection()?.removeAllRanges(); }catch(_){}
    navigate(hm[1]);
    return;
  }

  // Compound actions such as Dashboard/Profile and non-navigation actions
  // are intentionally left to their original onclick handlers.
}, true);
