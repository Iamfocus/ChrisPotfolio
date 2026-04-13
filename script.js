const menuToggle = document.getElementById("menuToggle");
const siteNav = document.getElementById("siteNav");
const mobileNavClose = document.getElementById("mobileNavClose");
const navScrim = document.getElementById("navScrim");
const yearEl = document.getElementById("year");

if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const canTilt = window.matchMedia("(min-width: 900px)").matches;

if (menuToggle && siteNav) {
  const setNavOpen = (isOpen) => {
    siteNav.classList.toggle("open", isOpen);
    document.body.classList.toggle("nav-open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    if (navScrim) {
      navScrim.classList.toggle("open", isOpen);
    }
  };

  menuToggle.addEventListener("click", () => {
    const isOpen = !siteNav.classList.contains("open");
    setNavOpen(isOpen);
  });

  if (mobileNavClose) {
    mobileNavClose.addEventListener("click", () => setNavOpen(false));
  }

  if (navScrim) {
    navScrim.addEventListener("click", () => setNavOpen(false));
  }

  siteNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      setNavOpen(false);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setNavOpen(false);
    }
  });
}

const revealEls = document.querySelectorAll(".reveal");
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("show");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);

revealEls.forEach((el) => observer.observe(el));

const navLinks = [...document.querySelectorAll(".site-nav a[href^='#']")];
const sectionEls = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

const navObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = `#${entry.target.id}`;
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === id);
      });
    });
  },
  { rootMargin: "-30% 0px -60% 0px", threshold: 0.1 }
);

sectionEls.forEach((section) => navObserver.observe(section));

const counters = document.querySelectorAll(".count");
const countObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const counter = entry.target;
      const target = Number(counter.dataset.target || 0);
      let current = 0;
      const increment = Math.max(1, Math.ceil(target / 28));

      const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
          current = target;
          clearInterval(timer);
        }
        counter.textContent = String(current);
      }, 40);

      countObserver.unobserve(counter);
    });
  },
  { threshold: 0.4 }
);

counters.forEach((counter) => countObserver.observe(counter));

const solutionResult = document.getElementById("solutionResult");
if (solutionResult) {
  const solutionCounts = solutionResult.querySelectorAll(".result-count");
  const progressFills = solutionResult.querySelectorAll(".progress-fill");

  const animateValue = (el, target, suffix = "") => {
    const safeTarget = Number(target) || 0;
    if (prefersReducedMotion) {
      el.textContent = `${safeTarget}${suffix}`;
      return;
    }

    const duration = 1100;
    const start = performance.now();

    const frame = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(safeTarget * eased);
      el.textContent = `${value}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(frame);
      }
    };

    requestAnimationFrame(frame);
  };

  const solutionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        solutionCounts.forEach((countEl) => {
          const target = Number(countEl.dataset.target || 0);
          animateValue(countEl, target);
        });

        progressFills.forEach((fillEl) => {
          const fill = Math.max(0, Math.min(100, Number(fillEl.dataset.fill || 0)));
          if (prefersReducedMotion) {
            fillEl.style.width = `${fill}%`;
            return;
          }

          fillEl.style.width = "0%";
          requestAnimationFrame(() => {
            fillEl.style.width = `${fill}%`;
          });
        });

        solutionObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.35 }
  );

  solutionObserver.observe(solutionResult);
}

const servicesGrid = document.getElementById("servicesGrid");
if (servicesGrid) {
  const serviceCards = Array.from(servicesGrid.querySelectorAll(".service-option"));
  const spotlightTitle = document.getElementById("serviceSpotlightTitle");
  const spotlightDesc = document.getElementById("serviceSpotlightDesc");
  const spotlightKpi = document.getElementById("serviceSpotlightKpi");
  const spotlightOutcomes = document.getElementById("serviceSpotlightOutcomes");
  const metricALabel = document.getElementById("serviceMetricALabel");
  const metricAValue = document.getElementById("serviceMetricAValue");
  const metricAFill = document.getElementById("serviceMetricAFill");
  const metricBLabel = document.getElementById("serviceMetricBLabel");
  const metricBValue = document.getElementById("serviceMetricBValue");
  const metricBFill = document.getElementById("serviceMetricBFill");
  const serviceSpotlight = document.getElementById("serviceSpotlight");
  const mobileSpotlightMedia = window.matchMedia("(max-width: 980px)");

  const renderSpotlight = (card, userInitiated = false) => {
    if (!card) return;

    serviceCards.forEach((item) => item.classList.remove("active"));
    card.classList.add("active");

    const title = card.dataset.title || "";
    const desc = card.dataset.desc || "";
    const outcomes = String(card.dataset.outcomes || "")
      .split("|")
      .map((item) => item.trim())
      .filter(Boolean);
    const kpi = card.dataset.kpi || "";

    const metricALabelText = card.dataset.metricALabel || "Performance";
    const metricAVal = Math.max(0, Math.min(100, Number(card.dataset.metricAValue || 0)));
    const metricBLabelText = card.dataset.metricBLabel || "Efficiency";
    const metricBVal = Math.max(0, Math.min(100, Number(card.dataset.metricBValue || 0)));

    if (spotlightTitle) spotlightTitle.textContent = title;
    if (spotlightDesc) spotlightDesc.textContent = desc;
    if (spotlightKpi) spotlightKpi.textContent = kpi;

    if (spotlightOutcomes) {
      spotlightOutcomes.innerHTML = "";
      outcomes.forEach((entry) => {
        const li = document.createElement("li");
        li.textContent = entry;
        spotlightOutcomes.appendChild(li);
      });
    }

    if (metricALabel) metricALabel.textContent = metricALabelText;
    if (metricAValue) metricAValue.textContent = `${metricAVal}%`;
    if (metricAFill) {
      metricAFill.style.width = "0%";
      requestAnimationFrame(() => {
        metricAFill.style.width = `${metricAVal}%`;
      });
    }

    if (metricBLabel) metricBLabel.textContent = metricBLabelText;
    if (metricBValue) metricBValue.textContent = `${metricBVal}%`;
    if (metricBFill) {
      metricBFill.style.width = "0%";
      requestAnimationFrame(() => {
        metricBFill.style.width = `${metricBVal}%`;
      });
    }

    if (serviceSpotlight) {
      serviceSpotlight.classList.remove("spotlight-live");
      requestAnimationFrame(() => {
        serviceSpotlight.classList.add("spotlight-live");
      });

      if (userInitiated && mobileSpotlightMedia.matches) {
        window.setTimeout(() => {
          serviceSpotlight.scrollIntoView({
            behavior: prefersReducedMotion ? "auto" : "smooth",
            block: "start"
          });
        }, 90);
      }
    }
  };

  serviceCards.forEach((card) => {
    card.addEventListener("click", () => renderSpotlight(card, true));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        renderSpotlight(card, true);
      }
    });
  });

  renderSpotlight(servicesGrid.querySelector(".service-option.active") || serviceCards[0]);
}

const portfolioTrack = document.getElementById("portfolioTrack");
const portfolioViewport = document.querySelector(".portfolio-viewport");
const portfolioPrev = document.getElementById("portfolioPrev");
const portfolioNext = document.getElementById("portfolioNext");
const portfolioDots = document.getElementById("portfolioDots");
const portfolioCount = document.getElementById("portfolioCount");
const portfolioMoreToggle = document.getElementById("portfolioMoreToggle");
const portfolioMoreGrid = document.getElementById("portfolioMoreGrid");

if (portfolioTrack && portfolioViewport) {
  const slides = Array.from(portfolioTrack.querySelectorAll(".portfolio-slide"));
  let index = 0;

  const buildDots = () => {
    if (!portfolioDots) return;
    portfolioDots.innerHTML = "";
    slides.forEach((_, slideIndex) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "portfolio-dot";
      dot.setAttribute("aria-label", `Go to case study ${slideIndex + 1}`);
      dot.addEventListener("click", () => setSlide(slideIndex, true));
      portfolioDots.appendChild(dot);
    });
  };

  const syncUi = () => {
    slides.forEach((slide, slideIndex) => {
      slide.classList.toggle("active", slideIndex === index);
    });

    if (portfolioDots) {
      Array.from(portfolioDots.children).forEach((dot, dotIndex) => {
        dot.classList.toggle("active", dotIndex === index);
      });
    }

    if (portfolioPrev) portfolioPrev.disabled = index === 0;
    if (portfolioNext) portfolioNext.disabled = index === slides.length - 1;

    if (portfolioCount) {
      const current = String(index + 1).padStart(2, "0");
      const total = String(slides.length).padStart(2, "0");
      portfolioCount.textContent = `${current} / ${total}`;
    }
  };

  const setSlide = (nextIndex, userInitiated = false) => {
    index = Math.max(0, Math.min(slides.length - 1, nextIndex));
    syncUi();

    if (userInitiated && window.matchMedia("(max-width: 980px)").matches) {
      const activeSlide = slides[index];
      const mediaAnchor = activeSlide.querySelector(".portfolio-thumb-link");
      if (mediaAnchor) {
        window.setTimeout(() => {
          mediaAnchor.scrollIntoView({
            behavior: prefersReducedMotion ? "auto" : "smooth",
            block: "nearest"
          });
        }, 70);
      }
    }
  };

  buildDots();
  setSlide(0);

  if (portfolioPrev) {
    portfolioPrev.addEventListener("click", () => setSlide(index - 1, true));
  }

  if (portfolioNext) {
    portfolioNext.addEventListener("click", () => setSlide(index + 1, true));
  }

  document.addEventListener("keydown", (event) => {
    if (!document.getElementById("case-studies")) return;
    if (event.key === "ArrowLeft") setSlide(index - 1);
    if (event.key === "ArrowRight") setSlide(index + 1);
  });
}

if (portfolioMoreToggle && portfolioMoreGrid) {
  let expanded = false;
  portfolioMoreToggle.addEventListener("click", () => {
    expanded = !expanded;
    portfolioMoreGrid.classList.toggle("open", expanded);
    portfolioMoreToggle.textContent = expanded ? "Show Fewer Case Studies" : "View More Case Studies";
  });
}

const processFlow = document.getElementById("processFlow");
if (processFlow) {
  const steps = Array.from(processFlow.querySelectorAll(".process-step-card"));
  const railFill = document.getElementById("processRailFill");
  const detailKicker = document.getElementById("processDetailKicker");
  const detailTitle = document.getElementById("processDetailTitle");
  const detailDesc = document.getElementById("processDetailDesc");
  const detailList = document.getElementById("processDetailList");

  const setProcessStep = (nextIndex) => {
    const index = Math.max(0, Math.min(steps.length - 1, nextIndex));
    const current = steps[index];

    steps.forEach((step, stepIndex) => {
      const isActive = stepIndex === index;
      step.classList.toggle("active", isActive);
      step.setAttribute("aria-selected", String(isActive));
      step.tabIndex = isActive ? 0 : -1;
    });

    if (current && detailKicker) detailKicker.textContent = `Step ${String(index + 1).padStart(2, "0")}`;
    if (current && detailTitle) detailTitle.textContent = current.dataset.title || "";
    if (current && detailDesc) detailDesc.textContent = current.dataset.desc || "";

    if (current && detailList) {
      const points = String(current.dataset.points || "")
        .split("|")
        .map((item) => item.trim())
        .filter(Boolean);

      detailList.innerHTML = "";
      points.forEach((point) => {
        const li = document.createElement("li");
        li.textContent = point;
        detailList.appendChild(li);
      });
    }

    if (railFill) {
      const progress = ((index + 1) / steps.length) * 100;
      railFill.style.height = `${progress}%`;
    }
  };

  steps.forEach((step, index) => {
    step.addEventListener("click", () => setProcessStep(index));
    step.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        setProcessStep(index);
      }
    });
  });

  const activeIndex = steps.findIndex((step) => step.classList.contains("active"));
  setProcessStep(activeIndex >= 0 ? activeIndex : 0);
}

const clientCarousel = document.getElementById("clientCarousel");
if (clientCarousel) {
  const clientGrid = document.getElementById("clientGrid");
  const clientPrev = document.getElementById("clientPrev");
  const clientNext = document.getElementById("clientNext");
  const clientDots = document.getElementById("clientDots");
  const clientCount = document.getElementById("clientCount");

  const testimonials = [
    {
      initials: "GN",
      handle: "@GBRIEL",
      role: "Founder, Afripik",
      text: "I decided to give Christopher's growth system a try and haven't stopped for the past 6 months. What stood out is how practical and measurable everything became."
    },
    {
      initials: "PU",
      handle: "@PASCHAL",
      role: "School & Travel",
      text: "We started with one campaign and now have a structured engine across website, ads, and SEO. The process is clear and performance keeps improving month after month."
    },
    {
      initials: "OF",
      handle: "@FRANK",
      role: "Simmy Franks",
      text: "During a difficult growth period, Christopher helped us rebuild from confusion to consistency. We now attract better leads and convert more of them confidently."
    },
    {
      initials: "MO",
      handle: "@Mohammed",
      role: "Partner, Kopsil",
      text: "From strategy to execution, every step felt intentional. Our ecommerce website really looks awesome, the experience is just topnotch."
    },
    {
      initials: "EM",
      handle: "@MERCY",
      role: "TEFEM",
      text: "The biggest change was clarity. We now know what drives conversions, where to scale budget, and how to keep results stable without wasting spend."
    },
    {
      initials: "RA",
      handle: "@RKY",
      role: "RKY CAREERS",
      text: "For an awesome client aquision specialist, Chhristopher talks less and lets his results do the talking for him."
    }
  ];

  let pageIndex = 0;

  const getVisibleCount = () => {
    if (window.matchMedia("(max-width: 760px)").matches) return 1;
    if (window.matchMedia("(max-width: 980px)").matches) return 2;
    return 3;
  };

  const totalPages = () => Math.max(1, Math.ceil(testimonials.length / getVisibleCount()));

  const buildDots = () => {
    if (!clientDots) return;
    clientDots.innerHTML = "";
    for (let i = 0; i < totalPages(); i += 1) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "client-dot";
      dot.setAttribute("aria-label", `Go to testimonial page ${i + 1}`);
      dot.addEventListener("click", () => {
        pageIndex = i;
        render();
      });
      clientDots.appendChild(dot);
    }
  };

  const renderCards = () => {
    if (!clientGrid) return;
    const visible = getVisibleCount();
    const start = pageIndex * visible;
    const pageItems = testimonials.slice(start, start + visible);

    clientGrid.innerHTML = "";

    pageItems.forEach((item) => {
      const card = document.createElement("article");
      card.className = "client-card";
      card.innerHTML = `
        <header class="client-head">
          <span class="client-avatar">${item.initials}</span>
          <p class="client-name">${item.handle} <span>${item.role}</span></p>
        </header>
        <p class="client-copy">${item.text}</p>
      `;
      clientGrid.appendChild(card);
    });
  };

  const syncUi = () => {
    const max = totalPages() - 1;
    pageIndex = Math.max(0, Math.min(max, pageIndex));

    if (clientPrev) clientPrev.disabled = pageIndex === 0;
    if (clientNext) clientNext.disabled = pageIndex === max;

    if (clientDots) {
      Array.from(clientDots.children).forEach((dot, index) => {
        dot.classList.toggle("active", index === pageIndex);
      });
    }

    if (clientCount) {
      const current = String(pageIndex + 1).padStart(2, "0");
      const total = String(totalPages()).padStart(2, "0");
      clientCount.textContent = `${current} / ${total}`;
    }
  };

  const render = () => {
    renderCards();
    syncUi();
  };

  if (clientPrev) {
    clientPrev.addEventListener("click", () => {
      pageIndex -= 1;
      render();
    });
  }

  if (clientNext) {
    clientNext.addEventListener("click", () => {
      pageIndex += 1;
      render();
    });
  }

  const handleResize = () => {
    const max = totalPages() - 1;
    if (pageIndex > max) pageIndex = max;
    buildDots();
    render();
  };

  window.addEventListener("resize", handleResize);
  buildDots();
  render();
}

const CALENDLY_BOOKING_URL = "https://calendly.com/abarikwu15/meet-with-chris";
let calendlyScriptPromise = null;
const isMobileViewport = () => window.matchMedia("(max-width: 760px)").matches;

const getCalendlyUrlWithPrefill = (name, email) => {
  const url = new URL(CALENDLY_BOOKING_URL);
  if (name) url.searchParams.set("name", name);
  if (email) url.searchParams.set("email", email);
  return url.toString();
};

const ensureCalendlyScript = () => {
  if (window.Calendly && typeof window.Calendly.initPopupWidget === "function") {
    return Promise.resolve(true);
  }

  if (calendlyScriptPromise) return calendlyScriptPromise;

  calendlyScriptPromise = new Promise((resolve, reject) => {
    const existingScript = document.querySelector('script[src*="assets.calendly.com/assets/external/widget.js"]');
    const onReady = () => resolve(true);
    const onFail = () => reject(new Error("Calendly script failed to load"));

    if (existingScript) {
      existingScript.addEventListener("load", onReady, { once: true });
      existingScript.addEventListener("error", onFail, { once: true });
      window.setTimeout(() => {
        if (window.Calendly && typeof window.Calendly.initPopupWidget === "function") {
          resolve(true);
        }
      }, 60);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://assets.calendly.com/assets/external/widget.js";
    script.async = true;
    script.addEventListener("load", onReady, { once: true });
    script.addEventListener("error", onFail, { once: true });
    document.body.appendChild(script);
  });

  return calendlyScriptPromise;
};

const openCalendly = (name, email) => {
  const bookingUrl = getCalendlyUrlWithPrefill(name, email);

  if (siteNav && siteNav.classList.contains("open")) {
    siteNav.classList.remove("open");
    document.body.classList.remove("nav-open");
    if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
    if (navScrim) navScrim.classList.remove("open");
  }

  if (isMobileViewport()) {
    const newTab = window.open(bookingUrl, "_blank", "noopener,noreferrer");
    if (!newTab) {
      window.location.href = bookingUrl;
    }
    return;
  }

  ensureCalendlyScript()
    .then(() => {
      if (!window.Calendly || typeof window.Calendly.initPopupWidget !== "function") {
        throw new Error("Calendly unavailable");
      }

      window.Calendly.initPopupWidget({
        url: CALENDLY_BOOKING_URL,
        prefill: {
          name,
          email
        }
      });
    })
    .catch(() => {
      window.location.href = bookingUrl;
    });
};

const openCalendlyFromForm = (form, noteEl) => {
  const formData = new FormData(form);
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();

  if (noteEl) {
    noteEl.textContent = isMobileViewport() ? "Opening booking page..." : "Opening calendar...";
  }

  openCalendly(name, email);

  form.reset();
  if (noteEl) {
    noteEl.textContent = isMobileViewport()
      ? `Thanks ${name || "there"}, booking opened in a new tab.`
      : `Thanks ${name || "there"}, your booking calendar is open.`;
  }
};

const contactForm = document.getElementById("contactForm");
const aboutContactForm = document.getElementById("aboutContactForm");
const formNote = document.getElementById("formNote");

if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    openCalendlyFromForm(contactForm, formNote);
  });
}

if (aboutContactForm) {
  aboutContactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    openCalendlyFromForm(aboutContactForm);
  });
}

if (!isMobileViewport()) {
  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(() => ensureCalendlyScript().catch(() => {}), { timeout: 1800 });
  } else {
    window.setTimeout(() => ensureCalendlyScript().catch(() => {}), 1200);
  }
}

const tiltCards = document.querySelectorAll("[data-tilt]");

if (!prefersReducedMotion && canTilt && tiltCards.length) {
  tiltCards.forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const rotateY = ((x / rect.width) - 0.5) * 7;
      const rotateX = ((y / rect.height) - 0.5) * -7;
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}
