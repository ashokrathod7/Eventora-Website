/* Menu selection / drag guards */
(function(){
  function clearMenuSelection(){
    try {
      const sel = window.getSelection && window.getSelection();
      if (sel) sel.removeAllRanges();
    } catch(e) {}
  }
  document.addEventListener('click', function(e){
    const control = e.target.closest && e.target.closest(
      '#navLinks .nav-link, #mobileMenu .sidebar-link, #userSidebar .sidebar-link, #adminSidebar .sidebar-link'
    );
    if (control) clearMenuSelection();
  }, true);
  document.addEventListener('dragstart', function(e){
    const control = e.target.closest && e.target.closest(
      '#navbar, #mobileMenu, #userSidebar, #adminSidebar, .event-card'
    );
    if (control) e.preventDefault();
  }, true);
})();
