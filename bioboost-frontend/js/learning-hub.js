(() => {
    requireAuth();
    setupDrawer("./learning-hub.html");
  
    const list = document.getElementById("lessonList");
  
    api.getLessons().then(lessons => {
      list.innerHTML = lessons.map(l => `
        <div class="card">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
            <div>
              <div style="font-weight:900; font-size:16px;">${l.title}</div>
              <div class="small" style="margin-top:6px;">${l.content}</div>
            </div>
            <button class="btn secondary" data-done="${l.id}" style="max-width:140px;">Mark Done</button>
          </div>
        </div>
      `).join("");
  
      list.querySelectorAll("button[data-done]").forEach(btn => {
        btn.addEventListener("click", async () => {
          const id = Number(btn.getAttribute("data-done"));
          await api.markLessonDone(id);
          btn.textContent = "Done ✓";
          btn.disabled = true;
          btn.style.opacity = ".8";
        });
      });
    });
  })();