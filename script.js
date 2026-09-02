/* 
   DATA — EDIT DI SINI
    */


const teamMembers = [
  { name: "Avian Hari Kholiquna", role: "Pemateri", image: "assets/member-01.jpg" },
  { name: "Firmansyah Alvin Maulana", role: "Pemateri", image: "assets/member-02.jpg" },
  { name: "Raihan Nur Arifin", role: "Pemateri", image: "assets/member-03.jpg" },
  { name: "Yazdan Athabarani Hesahana", role: "Pemateri", image: "assets/member-04.jpg" },
   { name: "Nur Muhammad Yahu", role: "Pemateri", image: "assets/member-05.jpg" },
];


const gameOptions = ["Minecraft", "Roblox", "Stardew Valley", "Terraria", "Valorant"];


const quizQuestions = [
  {
    question: "Ibu ingin memilih 3 jenis buah dari 5 jenis buah yang berbeda (apel, jeruk, mangga, pisang, dan anggur) untuk disajikan dalam piring buah.\n\nBerapa banyak cara Ibu memilih ketiga jenis buah tersebut jika urutan buah yang dipilih tidak diperhatikan?",
    options: ["10", "15", "20", "60"],
    answer: 0,
    explanation: "Urutan tidak penting → kombinasi.\n⁵C₃ = 5! / (3! · 2!) = (5×4×3!) / (3! × 2) = 20 / 2 = 10 cara."
  },
  {
    question: "Sebuah kelompok belajar terdiri dari 7 siswa (4 laki-laki dan 3 perempuan) ingin membentuk tim beranggotakan 3 orang untuk lomba cerdas cermat.\n\nJika tim harus terdiri dari tepat 2 laki-laki dan 1 perempuan, berapa banyak cara menyusun tim tersebut?",
    options: ["12", "18", "24", "35"],
    answer: 1,
    explanation: "Pilih 2 dari 4 laki-laki: ⁴C₂ = 6 cara.\nPilih 1 dari 3 perempuan: ³C₁ = 3 cara.\nTotal = 6 × 3 = 18 cara."
  },
  {
    question: "Dalam rapat panitia 17 Agustus yang dihadiri 10 orang (6 pria dan 4 wanita), akan dibentuk sub-panitia inti beranggotakan 4 orang.\n\nBerapa banyak susunan sub-panitia yang bisa dibentuk jika paling sedikit harus ada 2 wanita?",
    options: ["90", "105", "115", "210"],
    answer: 2,
    explanation: "Minimal 2 wanita → 3 kasus:\n2W & 2P: ⁴C₂×⁶C₂ = 6×15 = 90\n3W & 1P: ⁴C₃×⁶C₁ = 4×6 = 24\n4W & 0P: ⁴C₄×⁶C₀ = 1×1 = 1\nTotal = 90 + 24 + 1 = 115 cara."
  }
];

/* 
   UTIL
    */
function factorial(n) { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; }
function nCr(n, r) { return factorial(n) / (factorial(r) * factorial(n - r)); }
function $(sel, ctx) { return (ctx || document).querySelector(sel); }
function $all(sel, ctx) { return Array.from((ctx || document).querySelectorAll(sel)); }

/* 
   INTRO
    */
function initIntro() {
  const intro = $("#intro");
  const startBtn = $("#startBtn");
  startBtn.addEventListener("click", () => {
    intro.classList.add("is-leaving");
    $("#progress").classList.add("is-visible");
    $("#controls").classList.add("is-visible");
    setTimeout(() => { document.body.style.overflow = ""; }, 900);
    // activate first slide's reveal animation
    activateSlide($all(".slide")[0], true);
  });
}

/* 
   NAVIGATION (scroll-snap, progress dots, keyboard, fullscreen)
    */
let slides = [];
let currentIndex = 0;

function buildProgressDots() {
  const groups = [];
  slides.forEach(s => {
    const g = s.dataset.group;
    if (!groups.find(x => x.group === g)) {
      groups.push({ group: g, label: s.dataset.label });
    }
  });
  const list = $("#progressList");
  list.innerHTML = "";
  groups.forEach(g => {
    const li = document.createElement("li");
    li.className = "progress__item";
    li.dataset.group = g.group;
    li.innerHTML = `
      <span class="progress__tooltip">${g.group.padStart(2, "0")} ${g.label}</span>
      <button class="progress__dot" aria-label="${g.label}"></button>
    `;
    li.querySelector(".progress__dot").addEventListener("click", () => {
      const target = slides.find(s => s.dataset.group === g.group);
      target.scrollIntoView({ behavior: "smooth" });
    });
    list.appendChild(li);
  });
}

function updateProgress(activeGroup) {
  $all(".progress__item").forEach(li => {
    li.classList.toggle("is-active", li.dataset.group === activeGroup);
  });
}

function activateSlide(slide, immediate) {
  if (!slide || slide.classList.contains("is-active")) return;
  slide.classList.add("is-active");
  updateProgress(slide.dataset.group);
  // trigger module-specific "on enter" hooks once
  if (slide.id === "s-02" && !slide.dataset.teamInit) { slide.dataset.teamInit = "1"; }
  if (slide.id === "s-04" && !slide.dataset.vsInit) {
    slide.dataset.vsInit = "1";
    setTimeout(() => {
      $(".vs-col--k").classList.add("is-active");
      $(".vs-col--p").classList.add("is-active");
    }, 500);
  }
}

function initNavigation() {
  slides = $all(".slide");
  buildProgressDots();

  const deck = $("#deck");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && entry.intersectionRatio > 0.55) {
        currentIndex = slides.indexOf(entry.target);
        activateSlide(entry.target);
      }
    });
  }, { root: deck, threshold: [0.55] });
  slides.forEach(s => observer.observe(s));

  function goTo(index) {
    index = Math.max(0, Math.min(slides.length - 1, index));
    slides[index].scrollIntoView({ behavior: "smooth" });
  }

  $("#nextBtn").addEventListener("click", () => goTo(currentIndex + 1));
  $("#prevBtn").addEventListener("click", () => goTo(currentIndex - 1));

  document.addEventListener("keydown", (e) => {
    const tag = (document.activeElement && document.activeElement.tagName) || "";
    if (["INPUT", "TEXTAREA", "BUTTON"].includes(tag) && e.key === " ") {
      // allow space to activate focused buttons without hijacking navigation unexpectedly
    }
    if (!$("#intro").classList.contains("is-leaving")) return; // presentation not started yet
    switch (e.key) {
      case "ArrowDown":
      case "ArrowRight":
      case " ":
        e.preventDefault();
        goTo(currentIndex + 1);
        break;
      case "ArrowUp":
      case "ArrowLeft":
        e.preventDefault();
        goTo(currentIndex - 1);
        break;
      case "f":
      case "F":
        toggleFullscreen();
        break;
    }
  });
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.();
  } else {
    document.exitFullscreen?.();
  }
}

function initFullscreen() {
  $("#presentBtn").addEventListener("click", toggleFullscreen);
}

/* 
   02 — TEAM SHOWCASE
    */
function initTeam() {
  const grid = $("#teamGrid");
  grid.innerHTML = "";
  teamMembers.forEach((member, i) => {
    const card = document.createElement("div");
    card.className = "team-card";
    card.tabIndex = 0;
    card.innerHTML = `
      <img src="${member.image}" alt="Foto ${member.name}" loading="lazy">
      <div class="team-card__info">
        <p class="team-card__name">${member.name}</p>
        <p class="team-card__role">${member.role}</p>
      </div>
    `;
    const img = card.querySelector("img");
    img.addEventListener("error", () => {
      img.replaceWith(Object.assign(document.createElement("div"), {
        className: "team-card__fallback",
        textContent: member.name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase()
      }));
    });
    const focus = () => {
      grid.classList.add("has-focus");
      $all(".team-card", grid).forEach(c => c.classList.toggle("is-focused", c === card));
    };
    const unfocus = () => {
      grid.classList.remove("has-focus");
      $all(".team-card", grid).forEach(c => c.classList.remove("is-focused"));
    };
    card.addEventListener("mouseenter", focus);
    card.addEventListener("mouseleave", unfocus);
    card.addEventListener("focus", focus);
    card.addEventListener("blur", unfocus);
    card.addEventListener("touchstart", () => {
      const alreadyFocused = card.classList.contains("is-focused");
      unfocus();
      if (!alreadyFocused) focus();
    }, { passive: true });
    grid.appendChild(card);
  });
  $("#statMembers").textContent = teamMembers.length;
}

/* 
   03A — ANALOGI (memilih 2 dari 5 game)
    */
function initAnalogy() {
  const grid = $("#gameGrid");
  const counter = $("#pickCounter");
  const resultBlock = $("#analogyResult");
  const resultPair = $("#resultPair");
  const resultSwap = $("#resultSwap");
  const orderQuestion = $("#orderQuestion");
  const orderFeedback = $("#orderFeedback");

  let picked = [];

  gameOptions.forEach(name => {
    const card = document.createElement("button");
    card.className = "game-card";
    card.textContent = name;
    card.addEventListener("click", () => {
      if (card.classList.contains("is-picked")) {
        card.classList.remove("is-picked");
        picked = picked.filter(p => p !== name);
      } else {
        if (picked.length >= 2) return;
        card.classList.add("is-picked");
        picked.push(name);
      }
      counter.textContent = `${picked.length} dari 2 pilihan`;
      $all(".game-card", grid).forEach(c => {
        const isPicked = c.classList.contains("is-picked");
        c.disabled = picked.length >= 2 && !isPicked;
      });
      if (picked.length === 2) {
        showResult();
      } else {
        resultBlock.classList.add("hidden");
        resetOrderQuestion();
      }
    });
    grid.appendChild(card);
  });

  function showResult() {
    resultBlock.classList.remove("hidden");
    resultPair.textContent = `${picked[0]} + ${picked[1]}`;
    resultSwap.classList.remove("show");
    resetOrderQuestion();
    setTimeout(() => {
      resultSwap.textContent = `${picked[1]} + ${picked[0]}`;
      resultSwap.classList.add("show");
    }, 500);
    setTimeout(() => {
      orderQuestion.classList.add("show");
    }, 1100);
  }

  function resetOrderQuestion() {
    orderQuestion.classList.remove("show");
    orderFeedback.classList.add("hidden");
    orderFeedback.className = "order-feedback hidden";
  }

  $all(".order-question__btns .btn", orderQuestion).forEach(btn => {
    btn.addEventListener("click", () => {
      const answer = btn.dataset.answer;
      orderFeedback.classList.remove("hidden");
      if (answer === "tidak") {
        orderFeedback.className = "order-feedback is-correct";
        orderFeedback.innerHTML = `
          <p class="order-feedback__title">✓ BENAR</p>
          <p>Keduanya tetap memilih dua game yang sama.</p>
          <p class="order-feedback__equation">${picked[0]} + ${picked[1]} = ${picked[1]} + ${picked[0]}</p>
          <span class="order-feedback__tag">URUTAN TIDAK DIPERHATIKAN</span>
        `;
      } else {
        orderFeedback.className = "order-feedback is-wrong";
        orderFeedback.innerHTML = `
          <p class="order-feedback__title">Belum tepat</p>
          <p>Objek yang dipilih tetap sama.</p>
        `;
      }
    });
  });
}

/* 
   03C — RUMUS INTERAKTIF
    */
function initFormula() {
  const tooltip = $("#formulaTooltip");
  $all("[data-tip]").forEach(el => {
    const show = () => {
      tooltip.textContent = "";
      const strong = document.createElement("strong");
      strong.textContent = el.textContent.trim();
      tooltip.appendChild(strong);
      tooltip.appendChild(document.createTextNode(el.dataset.tip));
      tooltip.classList.add("is-visible");
    };
    el.addEventListener("mouseenter", show);
    el.addEventListener("click", show);
    el.addEventListener("touchstart", show, { passive: true });
  });

  const runBtn = $("#runExampleBtn");
  const stage = $("#formulaStage");
  const nodeGrid = $("#formulaNodeGrid");
  for (let i = 0; i < 5; i++) {
    const node = document.createElement("div");
    node.className = "formula-node";
    node.textContent = i + 1;
    nodeGrid.appendChild(node);
  }
  const nodes = $all(".formula-node", nodeGrid);

  runBtn.addEventListener("click", () => {
    runBtn.disabled = true;
    stage.innerHTML = "";
    nodes.forEach(n => n.classList.remove("is-picked"));
    const picks = [1, 3]; // ilustrasi: node ke-2 dan ke-4 dari 5 dipilih
    picks.forEach((idx, i) => setTimeout(() => nodes[idx].classList.add("is-picked"), i * 220));

    const steps = [
      `⁵C₂`,
      `5! / (2! · 3!)`,
      `${nCr(5, 2)}`
    ];
    let i = 0;
    function next() {
      if (i > 0) {
        const arrow = document.createElement("span");
        arrow.className = "arrow";
        arrow.textContent = "→";
        stage.appendChild(arrow);
      }
      const span = document.createElement("span");
      span.className = "fx-fade-in" + (i === steps.length - 1 ? " result" : "");
      span.textContent = steps[i];
      stage.appendChild(span);
      i++;
      if (i < steps.length) setTimeout(next, 750);
      else runBtn.disabled = false;
    }
    setTimeout(next, 500);
  });
}

/* 
   04 — MINI INTERAKSI KOMBINASI VS PERMUTASI
    */
function initComparison() {
  const feedback = $("#miniFeedback");
  $all("[data-mini]").forEach(btn => {
    btn.addEventListener("click", () => {
      $all("[data-mini]").forEach(b => b.classList.remove("is-selected"));
      btn.classList.add("is-selected");
      feedback.classList.remove("hidden");
      if (btn.dataset.mini === "kombinasi") {
        feedback.className = "mini-interaction__feedback is-correct";
        feedback.innerHTML = `<strong>✓ BENAR</strong><br>Kita sedang memilih anggota, bukan menyusun posisi mereka.`;
      } else {
        feedback.className = "mini-interaction__feedback is-wrong";
        feedback.innerHTML = `<strong>Belum tepat</strong><br>Yang diperhatikan hanya siapa yang terpilih.`;
      }
    });
  });
}

/* 
   05 — FLASHCARDS
    */
function initSoalViewer() {
  const soalData = [
    {
      tag: "SOAL 01",
      title: "MEMBENTUK TIM",
      body: "Terdapat 6 calon anggota dengan kemampuan berbeda. Akan dipilih 3 orang untuk membentuk tim proyek. Berapa banyak tim yang mungkin?",
      formula: "⁶C₃ = 6! / (3! · 3!)",
      result: nCr(6, 3),
      conclusion: `Ada ${nCr(6, 3)} kemungkinan tim.`,
      nodes: 6,
      nodesOn: 3
    },
    {
      tag: "SOAL 02",
      title: "MEMILIH TEKNOLOGI",
      body: "Tersedia 5 teknologi: React, Vue, Svelte, Angular, Next.js. Sebuah tim ingin memilih 2 teknologi untuk diuji dalam proyek. Berapa banyak pasangan yang dapat dipilih?",
      formula: "⁵C₂ = 5! / (2! · 3!)",
      result: nCr(5, 2),
      conclusion: `Ada ${nCr(5, 2)} pasangan teknologi.`,
      extra: `<p class="soal-answer__twist-eq">React + Vue = Vue + React</p><p>Keduanya dianggap sama. Karena urutan tidak diperhatikan, masalah ini menggunakan kombinasi.</p>`
    },
    {
      tag: "SOAL 03",
      title: "KEAMANAN DIGITAL",
      body: "Sebuah sistem memiliki 8 jenis simbol. Untuk membuat satu set keamanan, dipilih 3 simbol berbeda. Berapa banyak set yang mungkin?",
      formula: "⁸C₃ = 8! / (3! · 5!)",
      result: nCr(8, 3),
      conclusion: `Ada ${nCr(8, 3)} set simbol.`,
      twist: true
    },
    {
      tag: "SOAL 04",
      title: "TIM INTI DEVELOPER",
      body: "Sebuah startup punya 5 backend developer dan 4 frontend developer. Akan dibentuk tim inti berisi 3 orang, dengan syarat minimal 2 backend developer. Berapa banyak susunan tim yang mungkin?",
      cases: [
        `2 backend & 1 frontend: ⁵C₂ × ⁴C₁ = ${nCr(5, 2)} × ${nCr(4, 1)} = ${nCr(5, 2) * nCr(4, 1)} cara`,
        `3 backend & 0 frontend: ⁵C₃ × ⁴C₀ = ${nCr(5, 3)} × ${nCr(4, 0)} = ${nCr(5, 3) * nCr(4, 0)} cara`
      ],
      result: nCr(5, 2) * nCr(4, 1) + nCr(5, 3) * nCr(4, 0),
      conclusion: `Total = ${nCr(5, 2) * nCr(4, 1)} + ${nCr(5, 3) * nCr(4, 0)} = ${nCr(5, 2) * nCr(4, 1) + nCr(5, 3) * nCr(4, 0)} kemungkinan susunan tim.`
    }
  ];

  const viewer = $("#soalViewer");
  const dotsWrap = $("#soalProgressDots");
  const progressText = $("#soalProgressText");
  let current = 0;

  dotsWrap.innerHTML = soalData.map(() => `<span></span>`).join("");

  function updateDots() {
    $all("span", dotsWrap).forEach((dot, i) => {
      dot.classList.toggle("is-current", i === current);
      dot.classList.toggle("is-done", i < current);
    });
    progressText.textContent = `SOAL ${current + 1} DARI ${soalData.length}`;
  }

  function render() {
    const d = soalData[current];
    let nodesHtml = "";
    if (d.nodes) {
      for (let i = 0; i < d.nodes; i++) nodesHtml += `<div class="flash-node" data-i="${i}"></div>`;
    }
    viewer.innerHTML = `
      <div class="soal-card">
        <p class="soal-card__tag">${d.tag}</p>
        <p class="soal-card__title">${d.title}</p>
        <p class="soal-card__body">${d.body}</p>
        <button class="btn btn--primary soal-card__cta" id="soalRevealBtn">LIHAT PEMBAHASAN</button>
        <div class="soal-answer" id="soalAnswer">
          <div class="soal-answer__divider">
            ${d.cases ? `
              <p class="soal-answer__section-label">RINCIAN KASUS</p>
              <div class="soal-answer__cases">${d.cases.map(c => `<p>${c}</p>`).join("")}</div>
            ` : `<p class="soal-answer__formula">${d.formula}</p>`}
            <p class="soal-answer__result">${d.result}</p>
            <p class="soal-answer__conclusion">${d.conclusion}</p>
            ${d.nodes ? `<div class="soal-answer__nodes">${nodesHtml}</div>` : ""}
            ${d.extra ? `<div class="soal-answer__extra">${d.extra}</div>` : ""}
            ${d.twist ? `
              <div class="soal-answer__extra">
                <p class="soal-answer__twist-label">TAPI...</p>
                <p>Bagaimana jika urutan simbol menentukan kode?</p>
                <p class="soal-answer__twist-eq">ABC ≠ CBA</p>
                <p>Kalau urutan berpengaruh, kita tidak lagi menggunakan kombinasi — kita menggunakan permutasi.</p>
              </div>` : ""}
          </div>
        </div>
      </div>
      <div class="soal-nav">
        <button class="btn btn--outline soal-nav__side" id="soalPrevBtn" ${current === 0 ? "disabled" : ""}>← Sebelumnya</button>
        <button class="btn btn--outline soal-nav__side" id="soalNextBtn" ${current === soalData.length - 1 ? "disabled" : ""}>Berikutnya →</button>
      </div>
    `;
    updateDots();

    $("#soalRevealBtn").addEventListener("click", () => {
      $("#soalAnswer").classList.add("show");
      if (d.nodes) {
        const nodes = $all(".flash-node", viewer);
        const order = [...nodes].sort(() => Math.random() - 0.5).slice(0, d.nodesOn);
        order.forEach((n, i) => setTimeout(() => n.classList.add("is-on"), 400 + i * 220));
      }
    });
    $("#soalPrevBtn").addEventListener("click", () => { if (current > 0) { current--; render(); } });
    $("#soalNextBtn").addEventListener("click", () => { if (current < soalData.length - 1) { current++; render(); } });
    $all(".soal-progress__dots span", dotsWrap).forEach((dot, i) => {
      dot.style.cursor = "pointer";
      dot.onclick = () => { current = i; render(); };
    });
  }

  render();
}

/* 
   06 — QUIZ (kartu tunggal, satu soal per tampilan)
    */
function initQuiz() {
  const area = $("#quizArea");
  let current = 0;
  let score = 0;
  let answered = false;

  function swapTo(renderFn) {
    const existingCard = area.querySelector(".quiz-card, .quiz-result");
    if (existingCard) {
      existingCard.classList.add("is-swapping");
      setTimeout(renderFn, 220);
    } else {
      renderFn();
    }
  }

  function render() {
    if (current >= quizQuestions.length) {
      renderResult();
      return;
    }
    const q = quizQuestions[current];
    answered = false;
    const dots = quizQuestions.map((_, i) => {
      const cls = i < current ? "is-done" : (i === current ? "is-current" : "");
      return `<span class="${cls}"></span>`;
    }).join("");

    area.innerHTML = `
      <div class="quiz-card">
        <div class="quiz-progress">
          <span class="quiz-progress__text">SOAL ${current + 1} DARI ${quizQuestions.length}</span>
          <div class="quiz-progress__dots">${dots}</div>
        </div>
        <p class="quiz-question">${q.question}</p>
        <div class="quiz-options ${q.options.length <= 2 ? 'quiz-options--wide' : ''}" id="quizOptions"></div>
        <div class="quiz-feedback hidden" id="quizFeedback"></div>
        <button class="btn btn--primary quiz-next hidden" id="quizNextBtn">LANJUT</button>
      </div>
    `;

    const optionsEl = $("#quizOptions");
    q.options.forEach((opt, i) => {
      const btn = document.createElement("button");
      btn.className = "btn btn--outline quiz-option";
      btn.textContent = opt;
      btn.addEventListener("click", () => {
        if (answered) return;
        answered = true;
        const feedback = $("#quizFeedback");
        const isCorrect = i === q.answer;
        if (isCorrect) score++;
        $all(".quiz-option", optionsEl).forEach((b, bi) => {
          b.disabled = true;
          if (bi === q.answer) b.classList.add("is-correct");
          if (bi === i && !isCorrect) b.classList.add("is-wrong");
        });
        feedback.classList.remove("hidden");
        feedback.className = "quiz-feedback " + (isCorrect ? "is-correct" : "is-wrong");
        feedback.innerHTML = isCorrect
          ? `<p class="quiz-feedback__title">✓ BENAR!</p><p>${q.explanation.replace(/\n/g, "<br>")}</p>`
          : `<p class="quiz-feedback__title">BELUM TEPAT</p><p>Coba periksa kembali langkah perhitungannya.</p><p style="margin-top:6px;">${q.explanation.replace(/\n/g, "<br>")}</p>`;
        $("#quizNextBtn").classList.remove("hidden");
      });
      optionsEl.appendChild(btn);
    });

    $("#quizNextBtn").addEventListener("click", () => {
      current++;
      swapTo(render);
    });
  }

  function renderResult() {
    const messages = {
      3: "Mantap! Konsep kombinasi sudah dipahami.",
      2: "Hampir sempurna! Tinggal sedikit lagi.",
      1: "Coba perhatikan kembali perbedaan kombinasi dan permutasi.",
      0: "Tidak masalah. Mari kita ingat kembali konsep dasarnya."
    };
    area.innerHTML = `
      <div class="quiz-result quiz-card">
        <p class="quiz-result__label">LATIHAN SELESAI</p>
        <p class="quiz-result__score" id="scoreCounter">0 / ${quizQuestions.length}</p>
        <p class="quiz-result__msg">${messages[Math.min(score, 3)] || messages[0]}</p>
      </div>
    `;
    const counter = $("#scoreCounter");
    let n = 0;
    const target = score;
    const timer = setInterval(() => {
      n++;
      counter.textContent = `${n} / ${quizQuestions.length}`;
      if (n >= target) clearInterval(timer);
    }, 260);
    if (target === 0) counter.textContent = `0 / ${quizQuestions.length}`;
  }

  render();
}

/* 
   INIT ALL
    */
document.addEventListener("DOMContentLoaded", () => {
  initIntro();
  initNavigation();
  initTeam();
  initAnalogy();
  initFormula();
  initComparison();
  initSoalViewer();
  initQuiz();
  initFullscreen();
});
