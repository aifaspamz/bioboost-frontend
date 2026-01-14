(() => {
    requireAuth();
    setupDrawer("./interactive.html");
  
    const steps = [
      { id: 1, name: "Citrate Formation", info: "Acetyl-CoA + Oxaloacetate → Citrate (Citrate synthase)." },
      { id: 2, name: "Isomerization", info: "Citrate → Isocitrate (Aconitase)." },
      { id: 3, name: "1st Oxidation", info: "Isocitrate → α-Ketoglutarate + CO₂ + NADH." },
      { id: 4, name: "2nd Oxidation", info: "α-Ketoglutarate → Succinyl-CoA + CO₂ + NADH." },
      { id: 5, name: "ATP/GTP Step", info: "Succinyl-CoA → Succinate + GTP/ATP." },
      { id: 6, name: "FADH₂ Step", info: "Succinate → Fumarate + FADH₂." },
      { id: 7, name: "Hydration", info: "Fumarate → Malate." },
      { id: 8, name: "Regeneration", info: "Malate → Oxaloacetate + NADH (cycle repeats)." },
    ];
  
    const stepList = document.getElementById("stepList");
    const infoTitle = document.getElementById("infoTitle");
    const infoBody = document.getElementById("infoBody");
  
    stepList.innerHTML = steps.map(s => `
      <button class="krebs-step" data-step="${s.id}">${s.id}. ${s.name}</button>
    `).join("");
  
    function setActive(id) {
      stepList.querySelectorAll(".krebs-step").forEach(b => {
        b.classList.toggle("active", Number(b.dataset.step) === id);
      });
      const s = steps.find(x => x.id === id);
      infoTitle.textContent = s.name;
      infoBody.textContent = s.info;
    }
  
    stepList.addEventListener("click", (e) => {
      const btn = e.target.closest(".krebs-step");
      if (!btn) return;
      setActive(Number(btn.dataset.step));
    });
  
    setActive(1);
  })();