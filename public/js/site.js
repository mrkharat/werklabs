// Public website behaviour: lightweight event logging and the "Share Your Idea" form.
// Logged data: event type, a link name (werkbook / whatsapp), the page path and a server timestamp.
// No IP address, cookies or user identifiers are stored by this script.
import { db } from "./firebase.js";
import { addDoc, collection, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

const PHONE_PATTERN = /^[+0-9 ]{10,20}$/;

function logEvent(type, target = "") {
  try {
    addDoc(collection(db, "analytics"), {
      type,
      target,
      path: location.pathname.slice(0, 200),
      createdAt: serverTimestamp()
    }).catch(() => {});
  } catch (_) {
    // Tracking must never break the page.
  }
}

// Page view, once per load.
logEvent("pageview");

// Clicks on elements marked with data-track="werkbook" or data-track="whatsapp".
document.querySelectorAll("[data-track]").forEach((el) => {
  el.addEventListener("click", () => logEvent("click", el.dataset.track));
});

// Idea submission form.
const form = document.getElementById("idea-form");
const statusEl = document.getElementById("idea-status");
const submitBtn = document.getElementById("idea-submit");

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.dataset.state = isError ? "error" : "ok";
}

if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    // Honeypot: real visitors leave this field empty. Bots that fill it see a success message, but nothing is saved.
    const honeypot = form.elements.website.value;
    if (honeypot) {
      form.reset();
      setStatus("Thank you! We have received your idea.");
      return;
    }

    const name = form.elements.name.value.trim();
    const phone = form.elements.phone.value.trim();
    const business = form.elements.business.value.trim();
    const workflow = form.elements.workflow.value.trim();

    if (!name || name.length > 100) {
      setStatus("Please enter your name (up to 100 characters).", true);
      return;
    }
    if (!PHONE_PATTERN.test(phone) || phone.replace(/\D/g, "").length < 10) {
      setStatus("Please enter a valid phone or WhatsApp number with at least 10 digits.", true);
      return;
    }
    if (!business || business.length > 100) {
      setStatus("Please tell us your business or trade (up to 100 characters).", true);
      return;
    }
    if (!workflow || workflow.length > 1000) {
      setStatus("Please describe the work you want simplified (up to 1000 characters).", true);
      return;
    }
    if (!form.elements.consent.checked) {
      setStatus("Please tick the consent box so we can store your details and reply.", true);
      return;
    }

    submitBtn.disabled = true;
    setStatus("Sending...");
    try {
      await addDoc(collection(db, "submissions"), {
        name,
        phone,
        business,
        workflow,
        status: "new",
        createdAt: serverTimestamp()
      });
      form.reset();
      setStatus("Thank you! We have received your idea and will be in touch soon.");
    } catch (err) {
      setStatus("Sorry, we could not send your idea right now. Please try again, or chat with us on WhatsApp.", true);
    } finally {
      submitBtn.disabled = false;
    }
  });
}

// "Share Your Idea" modal: opened by any element with data-open-idea.
const ideaModal = document.getElementById("idea-modal");
let ideaTrigger = null;

function openIdea(trigger) {
  if (!ideaModal) return;
  ideaTrigger = trigger || null;
  ideaModal.classList.add("open");
  document.body.style.overflow = "hidden";
  form.elements.name.focus();
}

function closeIdea() {
  if (!ideaModal) return;
  ideaModal.classList.remove("open");
  document.body.style.overflow = "";
  if (ideaTrigger) ideaTrigger.focus();
}

if (ideaModal) {
  document.querySelectorAll("[data-open-idea]").forEach((el) => {
    el.addEventListener("click", (event) => {
      event.preventDefault();
      openIdea(el);
    });
  });
  document.getElementById("idea-close").addEventListener("click", closeIdea);
  ideaModal.addEventListener("click", (event) => {
    if (event.target === ideaModal) closeIdea();
  });
  document.addEventListener("keydown", (event) => {
    const legalOpen = document.getElementById("legal-modal")?.classList.contains("open");
    if (event.key === "Escape" && ideaModal.classList.contains("open") && !legalOpen) closeIdea();
  });
  // Deep link: /#share-idea opens the form straight away.
  if (location.hash === "#share-idea") openIdea();
}

// WerkBook screen carousel: auto-advances every 3.5 s, pauses on hover or keyboard focus,
// and jumps to a screen when its dot is clicked. Auto-advance is off for reduced-motion users.
const carousel = document.querySelector("[data-carousel]");
if (carousel) {
  const slides = carousel.querySelectorAll(".slide");
  const dots = carousel.querySelectorAll(".dots button");
  const caption = carousel.querySelector(".dots-caption");
  const captions = Array.from(slides, (s) => s.getAttribute("aria-label").replace(/^\d of \d: /, ""));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let index = 0;
  let paused = false;
  let timer = null;

  function show(next) {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.classList.toggle("active", i === index);
      slide.setAttribute("aria-hidden", i === index ? "false" : "true");
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle("active", i === index);
      dot.setAttribute("aria-current", i === index ? "true" : "false");
    });
    caption.textContent = captions[index];
  }

  function tick() {
    if (!paused) show(index + 1);
  }

  dots.forEach((dot, i) => dot.addEventListener("click", () => show(i)));
  carousel.addEventListener("mouseenter", () => { paused = true; });
  carousel.addEventListener("mouseleave", () => { paused = false; });
  carousel.addEventListener("focusin", () => { paused = true; });
  carousel.addEventListener("focusout", () => { paused = false; });

  show(0);
  if (!reduceMotion) timer = setInterval(tick, 3500);
}

// Mobile menu: the hamburger button opens a full-screen panel of the same links below 860px.
const header = document.getElementById("hdr");
const menuBtn = header?.querySelector(".menu-btn");
const siteNav = document.getElementById("site-nav");
const mobileQuery = window.matchMedia("(max-width: 860px)");

function setMenu(open) {
  if (!header || !menuBtn) return;
  header.classList.toggle("menu-open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  // The idea modal also locks scrolling; do not unlock it while that modal is open.
  if (!(ideaModal && ideaModal.classList.contains("open"))) {
    document.body.style.overflow = open ? "hidden" : "";
  }
}

if (menuBtn && siteNav) {
  menuBtn.addEventListener("click", () => setMenu(!header.classList.contains("menu-open")));
  siteNav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && header.classList.contains("menu-open")) {
      setMenu(false);
      menuBtn.focus();
    }
  });
  mobileQuery.addEventListener("change", (event) => {
    if (!event.matches) setMenu(false);
  });
}
