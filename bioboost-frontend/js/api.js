const api = (() => {
    const KEY_USER = "bioboost_user";
    const KEY_USERS = "bioboost_users"; // Array of registered users
    const KEY_ATTEMPTS = "bioboost_attempts";
    const KEY_LESSONS = "bioboost_lessons"; // Now dynamic
    const KEY_LESSON_DONE = "bioboost_lessons_done";
    const KEY_QUIZZES = "bioboost_quizzes"; // Now dynamic
  
    const masteryFromPercent = (p) => {
      if (p >= 85) return "Master";
      if (p >= 60) return "Intermediate";
      return "Beginner";
    };
  
    // Seed initial data
    const seedLessons = () => [
      { id: 1, title: "Krebs Cycle Overview", content: "Client content goes here." },
      { id: 2, title: "Steps and Enzymes", content: "Client content goes here." },
      { id: 3, title: "Inputs and Outputs", content: "Client content goes here." },
    ];
  
    const seedQuizzes = () => [
      {
        id: "tof",
        title: "True or False",
        type: "tof",
        questions: [
          { id: "q1", prompt: "The Krebs Cycle occurs in the mitochondria.", answer: true },
          { id: "q2", prompt: "The Krebs Cycle directly produces the most ATP in respiration.", answer: false },
          { id: "q3", prompt: "NADH and FADH₂ are produced in the Krebs Cycle.", answer: true },
        ],
      },
      {
        id: "name",
        title: "Name That Thing",
        type: "mcq",
        questions: [
          { id: "q1", prompt: "Which organelle is shown (site of Krebs Cycle)?", choices: ["Nucleus","Mitochondria","Ribosome","Golgi"], correctIndex: 1 },
          { id: "q2", prompt: "Which molecule enters the Krebs Cycle?", choices: ["Acetyl-CoA","Glucose","Oxygen","Lactate"], correctIndex: 0 },
        ],
      },
    ];
  
    function getUsers() {
      const raw = localStorage.getItem(KEY_USERS);
      return raw ? JSON.parse(raw) : [];
    }
  
    function saveUsers(users) {
      localStorage.setItem(KEY_USERS, JSON.stringify(users));
    }
  
    function getMe() {
      const raw = localStorage.getItem(KEY_USER);
      return raw ? JSON.parse(raw) : null;
    }
  
    async function register(username, password, role) {
      if (!username || !password || !role) throw new Error("All fields required");
      const users = getUsers();
      if (users.find(u => u.username === username)) throw new Error("Username taken");
      const user = { id: Date.now(), username, password, role }; // In real app, hash password
      users.push(user);
      saveUsers(users);
      return user;
    }
  
    async function login(username, password, role) {
      if (!username || !password) throw new Error("Missing username/password");
      const users = getUsers();
      const user = users.find(u => u.username === username && u.password === password);
      if (!user) throw new Error("Invalid credentials");
      if (user.role !== role) throw new Error("Role mismatch");
      localStorage.setItem(KEY_USER, JSON.stringify({ id: user.id, name: user.username, role: user.role }));
      return { id: user.id, name: user.username, role: user.role };
    }
  
    async function logout() {
      localStorage.removeItem(KEY_USER);
    }
  
    // Lessons (now dynamic)
    async function getLessons() {
      const raw = localStorage.getItem(KEY_LESSONS);
      return raw ? JSON.parse(raw) : seedLessons();
    }
  
    async function addLesson(title, content) {
      const lessons = await getLessons();
      const newLesson = { id: Date.now(), title, content };
      lessons.push(newLesson);
      localStorage.setItem(KEY_LESSONS, JSON.stringify(lessons));
      return newLesson;
    }
  
    async function updateLesson(id, title, content) {
      const lessons = await getLessons();
      const lesson = lessons.find(l => l.id === id);
      if (!lesson) throw new Error("Lesson not found");
      lesson.title = title;
      lesson.content = content;
      localStorage.setItem(KEY_LESSONS, JSON.stringify(lessons));
      return lesson;
    }
  
    async function deleteLesson(id) {
      const lessons = await getLessons();
      const filtered = lessons.filter(l => l.id !== id);
      localStorage.setItem(KEY_LESSONS, JSON.stringify(filtered));
    }
  
    async function markLessonDone(lessonId) {
      const raw = localStorage.getItem(KEY_LESSON_DONE);
      const arr = raw ? JSON.parse(raw) : [];
      if (!arr.includes(lessonId)) arr.push(lessonId);
      localStorage.setItem(KEY_LESSON_DONE, JSON.stringify(arr));
      return true;
    }
  
    async function getLessonDone() {
      const raw = localStorage.getItem(KEY_LESSON_DONE);
      return raw ? JSON.parse(raw) : [];
    }
  
    // Quizzes (now dynamic)
    async function getQuizzes() {
      const raw = localStorage.getItem(KEY_QUIZZES);
      const quizzes = raw ? JSON.parse(raw) : seedQuizzes();
      return quizzes.map(q => ({ id: q.id, title: q.title, type: q.type, questionCount: q.questions.length }));
    }
  
    async function getQuiz(quizId) {
      const raw = localStorage.getItem(KEY_QUIZZES);
      const quizzes = raw ? JSON.parse(raw) : seedQuizzes();
      const q = quizzes.find(x => x.id === quizId);
      if (!q) throw new Error("Quiz not found");
      return q;
    }
  
    async function addQuiz(title, type, questions) {
      const quizzes = raw ? JSON.parse(raw) : seedQuizzes();
      const newQuiz = { id: crypto.randomUUID(), title, type, questions };
      quizzes.push(newQuiz);
      localStorage.setItem(KEY_QUIZZES, JSON.stringify(quizzes));
      return newQuiz;
    }
  
    async function updateQuiz(id, title, type, questions) {
      const quizzes = raw ? JSON.parse(raw) : seedQuizzes();
      const quiz = quizzes.find(q => q.id === id);
      if (!quiz) throw new Error("Quiz not found");
      quiz.title = title;
      quiz.type = type;
      quiz.questions = questions;
      localStorage.setItem(KEY_QUIZZES, JSON.stringify(quizzes));
      return quiz;
    }
  
    async function deleteQuiz(id) {
      const quizzes = raw ? JSON.parse(raw) : seedQuizzes();
      const filtered = quizzes.filter(q => q.id !== id);
      localStorage.setItem(KEY_QUIZZES, JSON.stringify(filtered));
    }
  
    async function submitAttempt(quizId, payload) {
      const user = getMe();
      if (!user) throw new Error("Not logged in");
  
      const quiz = await getQuiz(quizId);
      const total = quiz.questions.length;
  
      let score = 0;
  
      if (quiz.type === "tof") {
        for (const qq of quiz.questions) {
          if (payload.answers?.[qq.id] === qq.answer) score++;
        }
      } else {
        for (const qq of quiz.questions) {
          if (payload.answers?.[qq.id] === qq.correctIndex) score++;
        }
      }
  
      const percent = Math.round((score / total) * 100);
      const masteryLevel = masteryFromPercent(percent);
  
      const attempt = {
        id: crypto.randomUUID(),
        userId: user.id,
        userName: user.name,
        quizId,
        quizTitle: quiz.title,
        score,
        total,
        percent,
        masteryLevel,
        createdAt: new Date().toISOString(),
      };
  
      const raw = localStorage.getItem(KEY_ATTEMPTS);
      const attempts = raw ? JSON.parse(raw) : [];
      attempts.unshift(attempt);
      localStorage.setItem(KEY_ATTEMPTS, JSON.stringify(attempts));
  
      return attempt;
    }
  
    async function getMyProgress() {
      const user = getMe();
      if (!user) throw new Error("Not logged in");
  
      const raw = localStorage.getItem(KEY_ATTEMPTS);
      const attempts = raw ? JSON.parse(raw) : [];
      const myAttempts = attempts.filter(a => a.userId === user.id);
  
      const bestByQuiz = {};
      for (const a of myAttempts) {
        const prev = bestByQuiz[a.quizId];
        if (!prev || a.percent > prev.percent) bestByQuiz[a.quizId] = a;
      }
  
      const lessonsDone = await getLessonDone();
  
      return {
        user,
        lessonsDone,
        attempts: myAttempts,
        best: Object.values(bestByQuiz),
      };
    }
  
    async function adminGetAllAttempts() {
      const user = getMe();
      if (!user || user.role !== "admin") throw new Error("Admin only");
  
      const raw = localStorage.getItem(KEY_ATTEMPTS);
      return raw ? JSON.parse(raw) : [];
    }
  
    return {
      getMe, register, login, logout,
      getLessons, addLesson, updateLesson, deleteLesson, markLessonDone, getLessonDone,
      getQuizzes, getQuiz, addQuiz, updateQuiz, deleteQuiz, submitAttempt,
      getMyProgress,
      adminGetAllAttempts
    };
  })();