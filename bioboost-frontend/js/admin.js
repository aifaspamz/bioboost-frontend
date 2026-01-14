(() => {
    requireAdmin();
    setupDrawer("./admin.html");
  
    const attemptsTable = document.getElementById("attemptTable");
    const lessonsList = document.getElementById("lessonsList");
    const quizzesList = document.getElementById("quizzesList");
    const addLessonForm = document.getElementById("addLessonForm");
    const addQuizForm = document.getElementById("addQuizForm");
  
    // Load attempts table
    function loadAttempts() {
      api.adminGetAllAttempts().then(rows => {
        if (!rows.length) {
          attemptsTable.innerHTML = `<div class="card"><div class="small">No attempts yet.</div></div>`;
          return;
        }
  
        attemptsTable.innerHTML = `
          <div class="card" style="overflow:auto;">
            <table style="width:100%; border-collapse:collapse; font-size:13px;">
              <thead>
                <tr>
                  <th style="text-align:left; padding:8px; border-bottom:1px solid rgba(255,255,255,.18);">Student</th>
                  <th style="text-align:left; padding:8px; border-bottom:1px solid rgba(255,255,255,.18);">Quiz</th>
                  <th style="text-align:left; padding:8px; border-bottom:1px solid rgba(255,255,255,.18);">Score</th>
                  <th style="text-align:left; padding:8px; border-bottom:1px solid rgba(255,255,255,.18);">%</th>
                  <th style="text-align:left; padding:8px; border-bottom:1px solid rgba(255,255,255,.18);">Mastery</th>
                  <th style="text-align:left; padding:8px; border-bottom:1px solid rgba(255,255,255,.18);">Date</th>
                </tr>
              </thead>
              <tbody>
                ${rows.map(r => `
                  <tr>
                    <td style="padding:8px; border-bottom:1px solid rgba(255,255,255,.10);">${r.userName}</td>
                    <td style="padding:8px; border-bottom:1px solid rgba(255,255,255,.10);">${r.quizTitle}</td>
                    <td style="padding:8px; border-bottom:1px solid rgba(255,255,255,.10);">${r.score}/${r.total}</td>
                    <td style="padding:8px; border-bottom:1px solid rgba(255,255,255,.10);">${r.percent}%</td>
                    <td style="padding:8px; border-bottom:1px solid rgba(255,255,255,.10);">${r.masteryLevel}</td>
                    <td style="padding:8px; border-bottom:1px solid rgba(255,255,255,.10);">${new Date(r.createdAt).toLocaleString()}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        `;
      }).catch(err => {
        attemptsTable.innerHTML = `<div class="card"><div class="small">${err.message}</div></div>`;
      });
    }
  
    // Load lessons list with edit/delete
    function loadLessons() {
      api.getLessons().then(lessons => {
        lessonsList.innerHTML = lessons.map(l => `
          <div class="admin-item">
            <div>
              <div style="font-weight:900;">${l.title}</div>
              <div class="small">${l.content}</div>
            </div>
            <div class="admin-item-actions">
              <button class="btn secondary" data-edit="${l.id}">Edit</button>
              <button class="btn danger" data-delete="${l.id}">Delete</button>
            </div>
          </div>
        `).join("");
  
        lessonsList.querySelectorAll("[data-edit]").forEach(btn => {
          btn.addEventListener("click", () => {
            const id = Number(btn.dataset.edit);
            const lesson = lessons.find(l => l.id === id);
            const newTitle = prompt("Edit Title:", lesson.title);
            const newContent = prompt("Edit Content:", lesson.content);
            if (newTitle && newContent) {
              api.updateLesson(id, newTitle, newContent).then(() => loadLessons());
            }
          });
        });
  
        lessonsList.querySelectorAll("[data-delete]").forEach(btn => {
          btn.addEventListener("click", () => {
            if (confirm("Delete this lesson?")) {
              api.deleteLesson(Number(btn.dataset.delete)).then(() => loadLessons());
            }
          });
        });
      });
    }
  
    // Load quizzes list with edit/delete
    function loadQuizzes() {
      api.getQuizzes().then(quizzes => {
        quizzesList.innerHTML = quizzes.map(q => `
          <div class="admin-item">
            <div>
              <div style="font-weight:900;">${q.title} (${q.type.toUpperCase()})</div>
              <div class="small">${q.questionCount} questions</div>
            </div>
            <div class="admin-item-actions">
              <button class="btn secondary" data-edit="${q.id}">Edit</button>
              <button class="btn danger" data-delete="${q.id}">Delete</button>
            </div>
          </div>
        `).join("");
  
        quizzesList.querySelectorAll("[data-edit]").forEach(btn => {
          btn.addEventListener("click", () => {
            const id = btn.dataset.edit;
            const quiz = quizzes.find(q => q.id === id);
            // Simple edit: prompt for title (full edit would need a modal)
            const newTitle = prompt("Edit Title:", quiz.title);
            if (newTitle) {
              api.updateQuiz(id, newTitle, quiz.type, quiz.questions).then(() => loadQuizzes());
            }
          });
        });
  
        quizzesList.querySelectorAll("[data-delete]").forEach(btn => {
          btn.addEventListener("click", () => {
            if (confirm("Delete this quiz?")) {
              api.deleteQuiz(btn.dataset.delete).then(() => loadQuizzes());
            }
          });
        });
      });
    }
  
    // Add lesson form
    addLessonForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const title = addLessonForm.title.value.trim();
      const content = addLessonForm.content.value.trim();
      if (!title || !content) return;
      await api.addLesson(title, content);
      addLessonForm.reset();
      loadLessons();
    });
  
    // Add quiz form (simplified: assumes 2 questions for demo)
    addQuizForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const title = addQuizForm.title.value.trim();
      const type = addQuizForm.type.value;
      if (!title) return;
  
      const questions = [];
      if (type === "tof") {
        questions.push(
          { id: "q1", prompt: addQuizForm.q1prompt.value, answer: addQuizForm.q1answer.value === "true" },
          { id: "q2", prompt: addQuizForm.q2prompt.value, answer: addQuizForm.q2answer.value === "true" }
        );
      } else {
        questions.push(
          { id: "q1", prompt: addQuizForm.q1prompt.value, choices: addQuizForm.q1choices.value.split(","), correctIndex: Number(addQuizForm.q1correct.value) },
          { id: "q2", prompt: addQuizForm.q2prompt.value, choices: addQuizForm.q2choices.value.split(","), correctIndex: Number(addQuizForm.q2correct.value) }
        );
      }
  
      await api.addQuiz(title, type, questions);
      addQuizForm.reset();
      loadQuizzes();
    });
  
    loadAttempts();
    loadLessons();
    loadQuizzes();
  })();