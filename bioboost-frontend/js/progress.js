(() => {
    requireAuth();
    setupDrawer("./progress.html");
  
    const nameEl = document.getElementById("userName");
    const lessonsEl = document.getElementById("lessonsDone");
    const bestEl = document.getElementById("bestList");
    const attemptsEl = document.getElementById("attemptsList");
  
    api.getMyProgress().then(p => {
      nameEl.textContent = p.user.name;
  
      lessonsEl.innerHTML = p.lessonsDone.length
        ? p.lessonsDone.map(id => `<span class="pill">Lesson ${id} ✓</span>`).join(" ")
        : `<span class="small">No lessons marked done yet.</span>`;
  
      bestEl.innerHTML = p.best.length
        ? p.best.map(b => `
            <div class="card">
              <div style="font-weight:900;">${b.quizTitle}</div>
              <div class="small" style="margin-top:6px;">Best: <b>${b.percent}%</b> — ${b.masteryLevel}</div>
            </div>
          `).join("")
        : `<div class="card"><div class="small">No quiz attempts yet.</div></div>`;
  
      attemptsEl.innerHTML = p.attempts.length
        ? p.attempts.slice(0,8).map(a => `
            <div class="card">
              <div style="display:flex; justify-content:space-between; gap:10px;">
                <div style="font-weight:900;">${a.quizTitle}</div>
                <div class="pill">${a.masteryLevel}</div>
              </div>
              <div class="small" style="margin-top:6px;">${a.score}/${a.total} — ${a.percent}%</div>
              <div class="small" style="margin-top:6px;">${new Date(a.createdAt).toLocaleString()}</div>
            </div>
          `).join("")
        : `<div class="card"><div class="small">No attempts recorded.</div></div>`;
    });
  })();
  