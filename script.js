// Transisi masuk dari layar pembuka ke undangan utama
    const splashGate = document.getElementById("splashGate");
    const invitationShell = document.getElementById("invitationShell");
    const openInvitationBtn = document.getElementById("openInvitationBtn");
    const weddingMusic = document.getElementById("weddingMusic");
    const musicControl = document.getElementById("musicControl");

    function updateMusicControl(isPlaying) {
      musicControl.classList.toggle("is-playing", isPlaying);
      musicControl.setAttribute("aria-label", isPlaying ? "Matikan musik" : "Nyalakan musik");
      musicControl.setAttribute("title", isPlaying ? "Matikan musik" : "Nyalakan musik");
    }

    openInvitationBtn.addEventListener("click", function () {
      openInvitationBtn.disabled = true;
      splashGate.classList.add("is-opening");
      invitationShell.classList.add("is-visible");
      const hero = invitationShell.querySelector(".hero");
      if (hero) {
        window.setTimeout(function () {
          hero.classList.add("is-revealed");
        }, 420);
      }
      musicControl.hidden = false;
      window.scrollTo({ top: 0, behavior: "auto" });

      window.setTimeout(function () {
        splashGate.setAttribute("hidden", "");
      }, 920);

      weddingMusic.volume = 0.6;
      weddingMusic.play()
        .then(function () {
          updateMusicControl(true);
        })
        .catch(function () {
          updateMusicControl(false);
        });
    });

    // Reveals each section only when it enters the screen.
    const revealItems = document.querySelectorAll(".reveal-item");
    if ("IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        });
      }, {
        threshold: 0.14,
        rootMargin: "0px 0px -4% 0px"
      });

      revealItems.forEach(function (item) {
        revealObserver.observe(item);
      });
    } else {
      revealItems.forEach(function (item) {
        item.classList.add("is-revealed");
      });
    }

    // Reveal splash text and main invitation headings character by character.
    const characterRevealSelectors = [
      ".splash-title",
      ".splash-date",
      ".intro-text",
      ".schedule-heading",
      ".location-tag",
      ".bank-title",
      ".bank-sub",
      ".ivory-title",
      ".ivory-sub",
      ".closing-footer p",
      ".closing-names"
    ];

    function splitTextIntoCharacters(element) {
      if (!element) return;
      let characterIndex = 0;

      const textNodes = [];
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      let currentNode = walker.nextNode();
      while (currentNode) {
        if (currentNode.textContent.trim()) textNodes.push(currentNode);
        currentNode = walker.nextNode();
      }

      textNodes.forEach(function (textNode) {
        const fragment = document.createDocumentFragment();
        Array.from(textNode.textContent).forEach(function (character) {
          if (character === " ") {
            fragment.appendChild(document.createTextNode(" "));
          } else {
            const span = document.createElement("span");
            span.className = "char-reveal";
            span.style.setProperty("--char-delay", (characterIndex * 0.055) + "s");
            span.textContent = character;
            fragment.appendChild(span);
            characterIndex += 1;
          }
        });
        textNode.replaceWith(fragment);
      });
    }

    characterRevealSelectors.forEach(function (selector) {
      document.querySelectorAll(selector).forEach(splitTextIntoCharacters);
    });

    musicControl.addEventListener("click", function () {
      if (weddingMusic.paused) {
        weddingMusic.play()
          .then(function () {
            updateMusicControl(true);
          })
          .catch(function () {
            updateMusicControl(false);
          });
      } else {
        weddingMusic.pause();
        updateMusicControl(false);
      }
    });

    // Hitung Mundur menuju Minggu, 3 Januari 2027 pukul 08.00 WIB (+07:00)
    const EVENT_TARGET = new Date("2027-01-03T08:00:00+07:00").getTime();
    const cdDays = document.getElementById("cdDays");
    const cdHours = document.getElementById("cdHours");
    const cdMinutes = document.getElementById("cdMinutes");
    const cdSeconds = document.getElementById("cdSeconds");
    const countdownDisplay = document.getElementById("countdownDisplay");

    function padTwo(num) {
      return String(num).padStart(2, "0");
    }

    function updateCountdown() {
      const now = Date.now();
      const diff = EVENT_TARGET - now;

      if (diff <= 0) {
        countdownDisplay.className = "cd-done";
        countdownDisplay.textContent = "Hari Bahagia Pernikahan Ajis & Maesaroh Telah Tiba!";
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      cdDays.textContent = padTwo(days);
      cdHours.textContent = padTwo(hours);
      cdMinutes.textContent = padTwo(minutes);
      cdSeconds.textContent = padTwo(seconds);
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);

    // Salin nomor rekening Mandiri
    const copyBankAccountButtons = document.querySelectorAll(".copy-account-btn");

    copyBankAccountButtons.forEach(function (copyBankAccountBtn) {
      copyBankAccountBtn.addEventListener("click", async function () {
        const accountNumber = copyBankAccountBtn.dataset.account || "";

        try {
          await navigator.clipboard.writeText(accountNumber);
        } catch (err) {
          const tempInput = document.createElement("textarea");
          tempInput.value = accountNumber;
          tempInput.setAttribute("readonly", "");
          tempInput.style.position = "fixed";
          tempInput.style.opacity = "0";
          document.body.appendChild(tempInput);
          tempInput.select();
          document.execCommand("copy");
          document.body.removeChild(tempInput);
        }

        const label = copyBankAccountBtn.querySelector("span");
        copyBankAccountBtn.classList.add("copied");
        label.textContent = "Tersalin";

        window.setTimeout(function () {
          copyBankAccountBtn.classList.remove("copied");
          label.textContent = "Salin";
        }, 1800);
      });
    });

    // Kartu Ucapan
    const STORAGE_KEY = "ucapan_ajis_maesaroh_v1";
    const wishForm = document.getElementById("wishForm");
    const wishesList = document.getElementById("wishesList");
    const WISH_LIMIT = 5;
    let wishesExpanded = false;

    const defaultWishes = [
      {
        name: "Keluarga Besar",
        relation: "Keluarga",
        message: "Barakallahu lakuma wa baraka 'alaikuma wa jama'a bainakuma fi khair. Semoga langgeng dan penuh berkah untuk Ajis & Maesaroh.",
        date: "Ucapan Pembuka"
      }
    ];

    function loadWishes() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return defaultWishes;
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) && parsed.length > 0 ? parsed : defaultWishes;
      } catch (err) {
        return defaultWishes;
      }
    }

    function saveWishes(items) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      } catch (err) {}
    }

    function renderWishes() {
      const wishes = loadWishes();
      wishesList.innerHTML = "";

      if (wishes.length === 0) {
        wishesList.innerHTML = '<div class="empty-note">Belum ada kartu ucapan. Jadilah yang pertama mengirimkan doa!</div>';
        return;
      }

      const visibleWishes = wishesExpanded ? wishes : wishes.slice(0, WISH_LIMIT);

      visibleWishes.forEach((item) => {
        const card = document.createElement("div");
        card.className = "wish-item";

        const header = document.createElement("div");
        header.className = "wish-top";

        const sender = document.createElement("span");
        sender.className = "wish-author";
        sender.textContent = item.name;
        header.appendChild(sender);

        if (item.relation) {
          const badge = document.createElement("span");
          badge.className = "wish-tag";
          badge.textContent = item.relation;
          header.appendChild(badge);
        }

        const msg = document.createElement("p");
        msg.className = "wish-body";
        msg.textContent = item.message;

        const dateEl = document.createElement("div");
        dateEl.className = "wish-time";
        dateEl.textContent = item.date || "";

        card.appendChild(header);
        card.appendChild(msg);
        if (item.date) card.appendChild(dateEl);

        wishesList.appendChild(card);
      });

      if (wishes.length > WISH_LIMIT) {
        const toggle = document.createElement("button");
        toggle.type = "button";
        toggle.className = "wish-toggle";
        toggle.setAttribute("aria-expanded", String(wishesExpanded));

        if (wishesExpanded) {
          toggle.textContent = "Tutup";
        } else {
          const remaining = wishes.length - WISH_LIMIT;
          toggle.textContent = "Lihat Lebih (" + remaining + " lainnya)";
        }

        toggle.addEventListener("click", function () {
          wishesExpanded = !wishesExpanded;
          renderWishes();
        });

        wishesList.appendChild(toggle);
      }
    }

    wishForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const name = document.getElementById("wishName").value.trim();
      const relation = document.getElementById("wishRelation").value.trim();
      const message = document.getElementById("wishMessage").value.trim();

      if (!name || !message) return;

      const nowText = new Date().toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric"
      });

      const current = loadWishes();
      current.unshift({
        name,
        relation,
        message,
        date: nowText
      });

      saveWishes(current);
      renderWishes();
      wishForm.reset();
    });

    renderWishes();