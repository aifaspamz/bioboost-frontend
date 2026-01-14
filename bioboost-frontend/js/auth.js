(() => {
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");
    const toggleLink = document.getElementById("toggleRegister");
    const errorBox = document.getElementById("errorBox");
  
    if (!loginForm) return;
  
    toggleLink.addEventListener("click", (e) => {
      e.preventDefault();
      loginForm.classList.toggle("hide");
      registerForm.classList.toggle("show");
      errorBox.textContent = "";
    });
  
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      errorBox.textContent = "";
  
      const username = loginForm.username.value.trim();
      const password = loginForm.password.value;
      const role = loginForm.role.value;
  
      try {
        await api.login(username, password, role);
        window.location.href = "./home.html";
      } catch (err) {
        errorBox.textContent = err.message || "Login failed.";
      }
    });
  
    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      errorBox.textContent = "";
  
      const username = registerForm.username.value.trim();
      const password = registerForm.password.value;
      const role = registerForm.role.value;
  
      try {
        await api.register(username, password, role);
        alert("Registration successful! Please log in.");
        registerForm.classList.remove("show");
        loginForm.classList.remove("hide");
      } catch (err) {
        errorBox.textContent = err.message || "Registration failed.";
      }
    });
  })();