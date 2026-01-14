(() => {
    requireAuth();
    setupDrawer("./quizzes.html");
  
    const list = document.getElementById("quizList");
  
    api.getQuizzes().then(quizzes => {
      list.innerHTML = quizzes.map(q => `
        <div class="card">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
            <div>
              <div style="font-weight:900; font-size:16px;">${q.title}</div>
              <div class="small" style="margin-top:6px;">Questions: ${q.questionCount}</div>
            </div>
            <button class="btn" data-start="${q.id}" style="max-width:140px;">Start</button>
          </div>
        </div>
      `).join("");
  
      list.querySelectorAll("button[data-start]").forEach(btn => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-start");
          window.location.href = `./quizzes.html?play=${encodeURIComponent(id)}`;
        });
      });
  
      // If ?play= exists, render quiz player
      const url = new URL(window.location.href);
      const play = url.searchParams.get("play");
      if (play) renderPlayer(play);
    });
  
    async function renderPlayer(quizId){
      const container = document.getElementById("player");
      const quiz = await api.getQuiz(quizId);
  
      const answers = {}; // {questionId: value}
      let idx = 0;
  
      function render(){
        const q = quiz.questions[idx];
        container.innerHTML = `
          <div class="card">
            <div class="pill">${quiz.title}</div>
            <div style="margin-top:10px; font-weight:900;">Question ${idx+1} of ${quiz.questions.length}</div>
            <div style="margin-top:10px; line-height:1.5;">${q.prompt}</div>
  
            <div class="quiz-options" id="options"></div>
  
            <div class="row">
              <button class="btn secondary" id="prevBtn" ${idx===0 ? "disabled style='opacity:.6;'" : ""}>Back</button>
              <button class="btn" id="nextBtn">${idx === quiz.questions.length-1 ? "Submit" : "Next"}</button>
            </div>
  
            <div class="small" style="margin-top:10px;">Mastery: Beginner (&lt;60%), Intermediate (60–84%), Master (85%+)</div>
          </div>
        `;
  
        const optEl = container.querySelector("#options");
  
        if (quiz.type === "tof") {
          const current = answers[q.id];
          optEl.innerHTML = `
            <div class="option ${current===true ? "selected":""}" data-val="true">TRUE</div>
            <div class="option ${current===false ? "selected":""}" data-val="false">FALSE</div>
          `;
          optEl.addEventListener("click", (e) => {
            const o = e.target.closest(".option");
            if (!o) return;
            answers[q.id] = (o.dataset.val === "true");
            render();
          }, { once: true });
        } else {
          const current = answers[q.id];
          optEl.innerHTML = q.choices.map((c, i) =>
            `<div class="option ${current===i ? "selected":""}" data-val="${i}">${c}</div>`
          ).join("");
          optEl.addEventListener("click", (e) => {
            const o = e.target.closest(".option");
            if (!o) return;
            answers[q.id] = Number(o.dataset.val);
            render();
          }, { once: true });
        }
  
        container.querySelector("#prevBtn").addEventListener("click", () => { idx--; render(); });
        container.querySelector("#nextBtn").addEventListener("click", async () => {
          if (idx < quiz.questions.length - 1) { idx++; render(); return; }
  
          // submit
          const attempt = await api.submitAttempt(quizId, { answers });
          container.innerHTML = `
            <div class="card" style="text-align:center;">
              <div style="font-weight:900; font-size:18px;">Result</div>
              <div style="margin-top:10px;">Score: <b>${attempt.score}/${attempt.total}</b></div>
              <div style="margin-top:6px;">Percent: <b>${attempt.percent}%</b></div>
              <div style="margin-top:6px;">Mastery: <b>${attempt.masteryLevel}</b></div>
              <div style="margin-top:14px;">
                <button class="btn" id="toProgress">Go to Progress</button>
              </div>
              <div style="margin-top:10px;">
                <button class="btn secondary" id="playAgain">Play Again</button>
              </div>
            </div>
          `;
          container.querySelector("#toProgress").addEventListener("click", () => window.location.href = "./progress.html");
          container.querySelector("#playAgain").addEventListener("click", () => window.location.href = "./quizzes.html");
        });
      }
  
      render();
      container.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  })();
  