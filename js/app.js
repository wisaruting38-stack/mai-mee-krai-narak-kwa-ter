(() => {
  "use strict";

  const config = window.SITE_CONFIG || {};
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const gate = $("#gate");
  const site = $("#site");
  const modal = $("#modal");
  const modalContent = $("#modalContent");
  let lastFocusedElement = null;
  let heartCount = 0;

  // Add personalization without needing to edit HTML.
  $$('[data-her-name]').forEach((node) => { node.textContent = config.herName || "คนพิเศษ"; });

  // Welcome screen. This is a presentation gate, not secure authentication.
  const gateForm = $("#gateForm");
  const gateInput = $("#accessCode");
  const gateError = $("#gateError");

  function unlockSite() {
    gate.classList.add("gate-leaving");
    window.setTimeout(() => {
      gate.classList.add("is-hidden");
      site.classList.remove("is-hidden");
      document.body.classList.add("site-open");
      sessionStorage.setItem("ourLittleUniverseOpened", "yes");
      initRevealObserver();
      burstHearts(window.innerWidth * 0.5, window.innerHeight * 0.55, 12);
    }, 360);
  }

  gateForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (gateInput.value === (config.accessCode || "ourstory")) {
      gateError.textContent = "";
      unlockSite();
    } else {
      gateError.textContent = "รหัสยังไม่ถูกนะ ลองอีกครั้งได้ไหม ♡";
      gateInput.select();
      gate.classList.remove("gate-shake");
      void gate.offsetWidth;
      gate.classList.add("gate-shake");
    }
  });

  if (sessionStorage.getItem("ourLittleUniverseOpened") === "yes") {
    gate.classList.add("is-hidden");
    site.classList.remove("is-hidden");
    document.body.classList.add("site-open");
  }

  // Small mobile navigation.
  const menuToggle = $("#menuToggle");
  const mainNav = $(".main-nav");
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("nav-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.textContent = isOpen ? "×" : "☰";
  });
  $$(".main-nav a").forEach((link) => link.addEventListener("click", () => {
    mainNav.classList.remove("nav-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.textContent = "☰";
  }));

  // Light/dark pastel theme.
  const themeToggle = $("#themeToggle");
  const savedTheme = localStorage.getItem("ourLittleUniverseTheme");
  if (savedTheme === "night") document.body.classList.add("night-mode");
  themeToggle.textContent = document.body.classList.contains("night-mode") ? "☀" : "☾";
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("night-mode");
    const night = document.body.classList.contains("night-mode");
    localStorage.setItem("ourLittleUniverseTheme", night ? "night" : "day");
    themeToggle.textContent = night ? "☀" : "☾";
    showToast(night ? "เปิดโหมดพระจันทร์แล้ว 🌙" : "กลับสู่โหมดสีชมพูแล้ว 🌷");
  });

  // Open image / letter modal.
  function openModal(content, focusTarget) {
    lastFocusedElement = focusTarget || document.activeElement;
    modalContent.replaceChildren(content);
    modal.classList.add("modal-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-active");
    $(".modal-close", modal).focus();
  }

  function closeModal() {
    modal.classList.remove("modal-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-active");
    modalContent.replaceChildren();
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") lastFocusedElement.focus();
  }

  $$('[data-close-modal]').forEach((el) => el.addEventListener("click", closeModal));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("modal-open")) closeModal();
  });

  $$(".memory-photo").forEach((button) => button.addEventListener("click", () => {
    const image = document.createElement("img");
    image.className = "modal-photo";
    image.src = button.dataset.photo;
    image.alt = button.querySelector("img")?.alt || "ภาพความทรงจำ";
    const title = document.createElement("h3");
    title.className = "modal-title";
    title.textContent = button.dataset.title || "ความทรงจำของเรา";
    const desc = document.createElement("p");
    desc.className = "modal-description";
    desc.textContent = button.dataset.description || "";
    const wrapper = document.createElement("div");
    wrapper.className = "memory-modal-content";
    wrapper.append(image, title, desc);
    openModal(wrapper, button);
  }));

  // The letter is written in the creator's voice but can be edited in app.js.
  const letterText = [
    `ถึง ${config.herName || "เธอ"},`,
    "",
    "ไม่รู้ว่าจะเริ่มต้นจดหมายฉบับนี้ยังไงดี เพราะมีหลายอย่างที่อยากบอก แต่พอถึงเวลาจริง ๆ ก็กลัวว่าจะพูดออกมาได้ไม่หมด",
    "",
    "ที่ผ่านมาเคยมีช่วงเวลาที่ดีด้วยกัน และก็มีช่วงเวลาที่ทำให้เราต้องห่างกันไป ไม่่ได้อยากทำเหมือนเรื่องที่ผ่านมาไม่เคยเกิดขึ้น หรือขอให้เธอลืมทุกอย่าง แต่อยากให้เก็บสิ่งที่ได้เรียนรู้ไว้ แล้วลองค่อย ๆ ทำความเข้าใจกันใหม่",
    "",
    "การที่ยังได้กลับมาคุยกัน ได้ออกไปกินข้าว ดูหนัง และใช้เวลาด้วยกันอีกครั้ง มันทำให้รู้ว่า ...ยังอยากมีเธออยู่ในวันธรรมดา ๆ ของเรา",
    "",
    "ไม่ได้อยากกลับไปเป็นเหมือนเดิมทุกอย่าง แต่อยากเริ่มต้นใหม่ให้ดีกว่าเดิม ตั้งใจฟังกันมากขึ้น พูดกันให้ชัดเจนขึ้น และดูแลความรู้สึกของกันและกันด้วยการกระทำ",
    "",
    "เลยอยากถามเธอจริงจังว่า... เธอจะกลับมาเป็นแฟนกับเราอีกครั้งไหม?",
    "",
    "ถ้าเธอยังไม่พร้อม เราก็เข้าใจนะ ไม่ต้องรีบตอบ ไม่ต้องฝืนความรู้สึกตัวเองเลย แค่อยากให้รู้ว่าคำถามนี้มาจากใจเราจริง ๆ",
    "",
    "ขอบคุณที่อ่านมาถึงตรงนี้นะ ♡",
    `จาก ${config.yourName || "สุดหล่อ ิ ิ"}`,
  ].join("\n");

  $("#openLetter").addEventListener("click", (event) => {
    const article = document.createElement("article");
    article.className = "letter-paper";
    const top = document.createElement("div");
    top.className = "letter-paper-top";
    top.textContent = "a little letter, just for you ♡";
    const body = document.createElement("div");
    body.className = "letter-paper-body";
    body.textContent = letterText;
    const actions = document.createElement("div");
    actions.className = "letter-paper-actions";
    const copy = document.createElement("button");
    copy.className = "button button-primary button-small";
    copy.type = "button";
    copy.textContent = "คัดลอกจดหมาย ♡";
    copy.addEventListener("click", () => copyText(letterText));
    actions.append(copy);
    article.append(top, body, actions);
    openModal(article, event.currentTarget);
    burstHearts(window.innerWidth * 0.5, window.innerHeight * 0.45, 8);
  });

  // Song: only load the official YouTube embed after the visitor clicks.
  $("#playSong").addEventListener("click", () => {
    const player = $("#youtubePlayer");
    const frame = $("#songFrame");
    player.classList.remove("is-hidden");
    if (!frame.src) {
      const videoId = encodeURIComponent(config.youtubeVideoId || "FMuIkvsIjL0");
      frame.src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`;
    }
    $("#playSong").textContent = "♫ เพลงกำลังเล่นอยู่";
    player.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  // Daily notes and random date ideas.
  const dailyMessages = config.dailyMessages || ["วันนี้ขอให้เป็นวันที่ดีนะ ♡"];
  const dateIdeas = config.dateIdeas || ["ไปกินของอร่อยด้วยกัน"];
  $("#randomMessage").addEventListener("click", () => {
    $("#dailyMessage").textContent = randomItem(dailyMessages);
    burstHearts(window.innerWidth * 0.5, window.innerHeight * 0.65, 5);
  });
  $("#randomDate").addEventListener("click", () => {
    $("#dateIdea").textContent = randomItem(dateIdeas);
    burstHearts(window.innerWidth * 0.5, window.innerHeight * 0.65, 5);
  });
  function randomItem(items) { return items[Math.floor(Math.random() * items.length)]; }

  // Secret heart hunt.
  $$(".hidden-heart").forEach((heart) => heart.addEventListener("click", () => {
    if (heart.classList.contains("found")) return;
    heart.classList.add("found");
    heart.textContent = "♥";
    heartCount += 1;
    $("#huntStatus").textContent = `เจอแล้ว ${heartCount} / 5 ดวง`;
    burstHearts(heart.getBoundingClientRect().left + 20, heart.getBoundingClientRect().top + 18, 5);
    if (heartCount === 5) {
      $("#huntStatus").textContent = "เก่งมาก! เจอครบทั้ง 5 ดวงแล้ว ♡";
      showToast("ปลดล็อกข้อความลับแล้ว 💗");
      const reveal = document.createElement("div");
      reveal.className = "secret-reveal";
      reveal.innerHTML = "<span>♡</span><strong>ข้อความลับถึงเธอ</strong><p>ไม่ว่าจะเป็นวันที่สดใสหรือวันที่เหนื่อย เราก็อยากให้เธอมีพื้นที่ที่เป็นตัวเองได้เสมอ และถ้าเธออยากให้เราอยู่ข้าง ๆ เราก็อยากตั้งใจทำให้ดีที่สุด</p>";
      $(".secret-card").append(reveal);
      burstHearts(window.innerWidth * 0.5, window.innerHeight * 0.55, 24);
    }
  }));

  // Proposal answers: respectful options, with optional external reply link.
  const answerCopy = {
    yes: {
      title: "ดีใจจัง ♡",
      text: "ขอบคุณที่เลือกเรานะ เราอยากค่อย ๆ ทำให้ความสัมพันธ์ครั้งนี้เป็นพื้นที่ที่ดีสำหรับเราทั้งคู่ จะตั้งใจดูแลเธอให้เห็นจากการกระทำเลย"
    },
    talk: {
      title: "ได้เลย ค่อย ๆ คุยกันนะ 🌷",
      text: "เราอยากฟังความรู้สึกของเธอเหมือนกัน ไม่ต้องรีบกำหนดอะไรตอนนี้ก็ได้ เรามาคุยกันด้วยความสบายใจนะ"
    },
    think: {
      title: "ไม่เป็นไรเลย ใช้เวลาของเธอได้เต็มที่ 🫧",
      text: "เราเคารพความรู้สึกของเธอนะ ไม่ต้องรีบตอบเพราะเกรงใจเรา อยากให้คำตอบเป็นสิ่งที่เธอรู้สึกจริง ๆ"
    }
  };

  $$("[data-answer]").forEach((button) => button.addEventListener("click", () => {
    const choice = button.dataset.answer;
    const message = answerCopy[choice];
    const feedback = $("#answerFeedback");
    feedback.replaceChildren();
    const title = document.createElement("h3");
    title.textContent = message.title;
    const text = document.createElement("p");
    text.textContent = message.text;
    feedback.append(title, text);

    if (choice === "yes") {
      feedback.classList.add("answer-happy");
      burstHearts(window.innerWidth * 0.5, window.innerHeight * 0.55, 46);
    } else {
      feedback.classList.remove("answer-happy");
      burstHearts(window.innerWidth * 0.5, window.innerHeight * 0.55, 13);
    }

    if (config.responseLink) {
      const link = document.createElement("a");
      link.className = "button button-primary button-small response-link";
      link.href = config.responseLink;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "ส่งคำตอบให้เรา ↗";
      feedback.append(link);
    }
    feedback.classList.add("feedback-visible");
  }));

  $("#copyReply").addEventListener("click", () => {
    const reply = $("#replyText").value.trim();
    if (!reply) return showToast("พิมพ์ข้อความก่อนนะ ♡");
    copyText(reply);
  });

  // Clipboard with a fallback for browsers that block navigator.clipboard.
  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const input = document.createElement("textarea");
        input.value = text;
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.append(input);
        input.select();
        document.execCommand("copy");
        input.remove();
      }
      showToast("คัดลอกเรียบร้อยแล้ว ♡");
    } catch (error) {
      showToast("คัดลอกไม่สำเร็จ ลองเลือกข้อความแล้วคัดลอกเองนะ");
    }
  }

  // Toast and floating heart particles.
  let toastTimer;
  function showToast(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("toast-show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("toast-show"), 2600);
  }

  function burstHearts(x, y, amount = 10) {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;
    const particles = ["♡", "♥", "✦", "✿", "⋆"];
    for (let i = 0; i < amount; i += 1) {
      const particle = document.createElement("span");
      particle.className = "heart-particle";
      particle.textContent = randomItem(particles);
      particle.style.left = `${x + (Math.random() - 0.5) * 110}px`;
      particle.style.top = `${y + (Math.random() - 0.5) * 35}px`;
      particle.style.setProperty("--drift-x", `${(Math.random() - 0.5) * 180}px`);
      particle.style.setProperty("--particle-rotate", `${(Math.random() - 0.5) * 90}deg`);
      particle.style.fontSize = `${14 + Math.random() * 19}px`;
      particle.style.animationDuration = `${1.15 + Math.random() * 0.7}s`;
      document.body.append(particle);
      window.setTimeout(() => particle.remove(), 2100);
    }
  }

  // Scroll reveal and reading progress.
  let revealObserver;
  function initRevealObserver() {
    if (!("IntersectionObserver" in window)) {
      $$(".reveal").forEach((element) => element.classList.add("revealed"));
      return;
    }
    if (revealObserver) revealObserver.disconnect();
    revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    $$(".reveal").forEach((element) => revealObserver.observe(element));
  }
  initRevealObserver();

  const progress = $("#readingProgress");
  const backToTop = $("#backToTop");
  function updateScrollUi() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const percent = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progress.style.width = `${Math.min(100, percent)}%`;
    backToTop.classList.toggle("back-to-top-visible", window.scrollY > 500);
  }
  window.addEventListener("scroll", updateScrollUi, { passive: true });
  updateScrollUi();
  backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
})();
