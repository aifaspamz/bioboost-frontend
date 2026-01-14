function requireAuth() {
    const user = api.getMe();
    if (!user) window.location.href = "./login.html";
  }
  
  function requireAdmin() {
    const user = api.getMe();
    if (!user) window.location.href = "./login.html";
    if (user.role !== "admin") window.location.href = "./home.html";
  }
  
  function setupDrawer(activeHref) {
    const drawer = document.getElementById("drawer");
    const backdrop = document.getElementById("backdrop");
    const menuBtn = document.getElementById("menuBtn");
    const closeDrawerBtn = document.getElementById("closeDrawerBtn");
    const logoutBtn = document.getElementById("logoutBtn");
  
    const openDrawer = () => { drawer.classList.add("open"); backdrop.classList.add("show"); };
    const closeDrawer = () => { drawer.classList.remove("open"); backdrop.classList.remove("show"); };
  
    if (menuBtn) menuBtn.addEventListener("click", openDrawer);
    if (closeDrawerBtn) closeDrawerBtn.addEventListener("click", closeDrawer);
    if (backdrop) backdrop.addEventListener("click", closeDrawer);
  
    // highlight active link
    document.querySelectorAll(".drawer-link[href]").forEach(a => {
      if (a.getAttribute("href") === activeHref) a.classList.add("active");
      else a.classList.remove("active");
    });
  
    // role-based admin link visibility
    const user = api.getMe();
    document.querySelectorAll('[data-role="admin"]').forEach(el => {
      el.style.display = user?.role === "admin" ? "block" : "none";
    });
  
    if (logoutBtn) {
      logoutBtn.addEventListener("click", async () => {
        await api.logout();
        window.location.href = "./login.html";
      });
    }
  }
  