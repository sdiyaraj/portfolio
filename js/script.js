/* =====================================================================
   PORTFOLIO SCRIPT – S Diya Raj
   =====================================================================
   Plain JavaScript only (no libraries).

   WHAT'S INSIDE
   0.  Settings you can edit (email, typing words, default skills)
   1.  Small helper functions
   2.  Dark / light theme toggle
   3.  Mobile hamburger menu
   4.  Smooth scrolling + placeholder-link hints
   5.  Scroll effects (navbar shadow, back-to-top, active link)
   6.  Scroll-reveal animation
   7.  Typing animation in the hero
   8.  Editable skills section
   9.  Achievements (counters + filter)
   10. Projects (filter + tilt hover)
   11. Preview modal (certificates and proof images)
   12. Contact form validation
   13. Footer year
   ===================================================================== */

"use strict";

// Tell the CSS that JavaScript is running (CSS uses this for reveal animations)
document.documentElement.classList.add("js");


/* ---------------------------------------------------------------------
   0. SETTINGS – EDIT THESE
   --------------------------------------------------------------------- */

// Your real email. The contact form opens your email app addressed to this.
const CONTACT_EMAIL = "your.email@example.com";

// Words shown by the typing animation in the hero (each continues "I'm ...")
const TYPING_WORDS = [
  "a BCA first-year student",
  "a curious programmer",
  "a problem solver in the making",
  "a lifelong learner",
  "building one project at a time"
];

// Skill levels: the number saved for each skill → label and bar width
const SKILL_LEVELS = {
  1: { label: "Beginner",    width: "30%" },
  2: { label: "Learning",    width: "60%" },
  3: { label: "Comfortable", width: "85%" }
};

// Default skills. These are only a starting point, so remove any you haven't
// learned yet using the "Edit skills" button (or delete lines here).
// level: 1 = Beginner, 2 = Learning, 3 = Comfortable
const DEFAULT_SKILLS = [
  { category: "Programming Languages", icon: "💻", items: [
    { name: "C", level: 2 }, { name: "Python", level: 2 },
    { name: "Java", level: 1 }, { name: "JavaScript", level: 1 }
  ]},
  { category: "Web Development", icon: "🌐", items: [
    { name: "HTML", level: 2 }, { name: "CSS", level: 2 }, { name: "JavaScript", level: 1 }
  ]},
  { category: "Computer Science Fundamentals", icon: "🧠", items: [
    { name: "Data Structures and Algorithms", level: 1 },
    { name: "Object-Oriented Programming", level: 1 },
    { name: "Database Management Systems", level: 1 },
    { name: "Computer Networks", level: 1 },
    { name: "Operating Systems", level: 1 }
  ]},
  { category: "Tools and Platforms", icon: "🛠", items: [
    { name: "Git and GitHub", level: 1 }, { name: "VS Code", level: 2 },
    { name: "MySQL", level: 1 }, { name: "Linux basics", level: 1 }
  ]}
];

const SKILLS_STORAGE_KEY = "diya-portfolio-skills-v1";
const THEME_STORAGE_KEY = "diya-portfolio-theme";


/* ---------------------------------------------------------------------
   1. SMALL HELPER FUNCTIONS
   --------------------------------------------------------------------- */

// Shortcuts for finding elements
const $  = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Browser storage can be blocked, so every use is wrapped in try/catch
function saveToStorage(key, value) {
  try { localStorage.setItem(key, value); } catch (error) { /* ignore: site still works */ }
}
function loadFromStorage(key) {
  try { return localStorage.getItem(key); } catch (error) { return null; }
}

// Create an element with a class and optional text (text is inserted safely)
function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

// Small pop-up message at the bottom of the screen
const toastBox = $("#toast");
let toastTimer;
function showToast(message) {
  toastBox.textContent = message;
  toastBox.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastBox.classList.remove("is-visible"), 3800);
}


/* ---------------------------------------------------------------------
   2. DARK / LIGHT THEME TOGGLE
   --------------------------------------------------------------------- */
const themeButton = $("#theme-toggle");

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
  themeButton.setAttribute("aria-label", label);
  themeButton.setAttribute("title", label);
  // Keep the browser's address-bar colour in step with the theme
  const meta = $('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme === "dark" ? "#1A0D19" : "#561238");
}

// On load: use the saved choice, otherwise follow the device setting
const savedTheme = loadFromStorage(THEME_STORAGE_KEY);
const deviceWantsDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
applyTheme(savedTheme || (deviceWantsDark ? "dark" : "light"));

themeButton.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
  saveToStorage(THEME_STORAGE_KEY, next);
});


/* ---------------------------------------------------------------------
   3. MOBILE HAMBURGER MENU
   --------------------------------------------------------------------- */
const menuButton = $("#menu-toggle");
const navLinks = $("#nav-links");

function setMenu(isOpen) {
  navLinks.classList.toggle("open", isOpen);
  menuButton.classList.toggle("is-open", isOpen);
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
}

menuButton.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));

// Close with the Escape key
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navLinks.classList.contains("open")) {
    setMenu(false);
    menuButton.focus();
  }
});

// Close when clicking outside the menu
document.addEventListener("click", (event) => {
  if (!navLinks.classList.contains("open")) return;
  if (!event.target.closest("#nav-links") && !event.target.closest("#menu-toggle")) setMenu(false);
});


/* ---------------------------------------------------------------------
   4. SMOOTH SCROLLING + PLACEHOLDER-LINK HINTS
   One click listener on the whole page handles every link.
   --------------------------------------------------------------------- */
const navbar = $("#navbar");

document.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link) return;

  // (a) Links still waiting for the student's real URL show a helpful hint
  if (link.hasAttribute("data-placeholder")) {
    event.preventDefault();
    showToast(link.getAttribute("data-placeholder") || "This is a placeholder link. Add your real link in index.html.");
    return;
  }

  // (b) In-page links (#about, #projects ...) scroll smoothly
  const href = link.getAttribute("href");
  if (href && href.length > 1 && href.startsWith("#")) {
    const target = document.querySelector(href);
    if (!target) return;
    event.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - navbar.offsetHeight + 1;
    window.scrollTo({ top: Math.max(top, 0), behavior: prefersReducedMotion ? "auto" : "smooth" });
    setMenu(false);
  }
});


/* ---------------------------------------------------------------------
   5. SCROLL EFFECTS: navbar shadow, back-to-top button, active link
   --------------------------------------------------------------------- */
const backToTop = $("#to-top");
const navAnchors = $$(".nav-link");
const sectionIds = navAnchors.map((a) => a.getAttribute("href").slice(1));

function setActiveLink(id) {
  navAnchors.forEach((a) => {
    const isActive = a.getAttribute("href") === "#" + id;
    a.classList.toggle("active", isActive);
    if (isActive) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
}

function onScroll() {
  navbar.classList.toggle("is-scrolled", window.scrollY > 10);
  backToTop.classList.toggle("is-visible", window.scrollY > 600);

  // Edge cases for active link: very top and very bottom of the page
  if (window.scrollY < 80) setActiveLink("home");
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
  if (atBottom) setActiveLink("contact");
}

// requestAnimationFrame keeps scrolling smooth by limiting how often we run
let scrollQueued = false;
window.addEventListener("scroll", () => {
  if (scrollQueued) return;
  scrollQueued = true;
  requestAnimationFrame(() => { onScroll(); scrollQueued = false; });
}, { passive: true });
onScroll();

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
});

// Active-link highlighting: watch which section is in the middle of the screen
if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) setActiveLink(entry.target.id);
    });
  }, { rootMargin: "-40% 0px -55% 0px" });

  sectionIds.forEach((id) => {
    const section = document.getElementById(id);
    if (section) sectionObserver.observe(section);
  });
}


/* ---------------------------------------------------------------------
   6. SCROLL-REVEAL ANIMATION
   Anything with class="reveal" fades in when it enters the screen.
   --------------------------------------------------------------------- */
let revealObserver = null;

if ("IntersectionObserver" in window) {
  revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);      // animate only once
      }
    });
  }, { threshold: 0.12 });
}

function observeReveal(element) {
  if (revealObserver) revealObserver.observe(element);
  else element.classList.add("is-visible");     // very old browsers: just show it
}

$$(".reveal").forEach(observeReveal);


/* ---------------------------------------------------------------------
   7. TYPING ANIMATION (hero)
   --------------------------------------------------------------------- */
function startTyping() {
  const output = $("#typed-text");
  if (!output) return;

  if (prefersReducedMotion) {                  // no animation: show the first phrase
    output.textContent = TYPING_WORDS[0];
    return;
  }

  let wordIndex = 0;       // which phrase we are on
  let charCount = 0;       // how many letters are visible
  let isDeleting = false;

  function tick() {
    const word = TYPING_WORDS[wordIndex];
    charCount += isDeleting ? -1 : 1;
    output.textContent = word.slice(0, charCount);

    let delay = isDeleting ? 40 : 80;
    if (!isDeleting && charCount === word.length) {        // finished typing: pause
      isDeleting = true;
      delay = 1700;
    } else if (isDeleting && charCount === 0) {            // finished deleting: next word
      isDeleting = false;
      wordIndex = (wordIndex + 1) % TYPING_WORDS.length;
      delay = 400;
    }
    setTimeout(tick, delay);
  }
  tick();
}
startTyping();


/* ---------------------------------------------------------------------
   8. EDITABLE SKILLS
   The skill cards are built from a list of data (DEFAULT_SKILLS above).
   Changes are saved in this browser with localStorage.
   --------------------------------------------------------------------- */
const skillsGrid = $("#skills-grid");
const skillsEditBtn = $("#skills-edit-btn");
const skillsResetBtn = $("#skills-reset-btn");
const skillForm = $("#skill-form");
const skillCategorySelect = $("#skill-category");
const skillNameInput = $("#skill-name");
const skillLevelSelect = $("#skill-level");
const skillFormError = $("#skill-form-error");

// Make a copy of the default list so we never change the original
function copyDefaultSkills() {
  return JSON.parse(JSON.stringify(DEFAULT_SKILLS));
}

// Load saved skills (if any), otherwise use the defaults
function loadSkills() {
  const saved = loadFromStorage(SKILLS_STORAGE_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    } catch (error) { /* broken data: fall back to defaults */ }
  }
  return copyDefaultSkills();
}

let skills = loadSkills();
let isFirstSkillRender = true;

function saveSkills() {
  saveToStorage(SKILLS_STORAGE_KEY, JSON.stringify(skills));
}

// Fill the "Category" drop-down in the add-skill form
function fillCategorySelect() {
  skillCategorySelect.textContent = "";
  skills.forEach((group, index) => {
    const option = makeElement("option", "", group.category);
    option.value = String(index);
    skillCategorySelect.appendChild(option);
  });
}

// Build one skill row (name, level label, bar, edit controls)
function buildSkillItem(skill, groupIndex, itemIndex) {
  const level = SKILL_LEVELS[skill.level] || SKILL_LEVELS[1];
  const item = makeElement("li", "skill-item");

  const head = makeElement("div", "skill-item__head");
  head.appendChild(makeElement("span", "skill-item__name", skill.name));
  head.appendChild(makeElement("span", "skill-item__level", level.label));
  item.appendChild(head);

  const bar = makeElement("div", "skill-bar");
  bar.setAttribute("role", "img");
  bar.setAttribute("aria-label", skill.name + ": " + level.label);
  const fill = makeElement("span", "skill-bar__fill");
  fill.style.setProperty("--w", level.width);
  bar.appendChild(fill);
  item.appendChild(bar);

  // Edit controls: change level or remove (only visible in edit mode)
  const edit = makeElement("div", "skill-item__edit");
  const select = makeElement("select", "skill-level-select");
  select.setAttribute("aria-label", "Level for " + skill.name);
  select.dataset.group = String(groupIndex);
  select.dataset.item = String(itemIndex);
  Object.keys(SKILL_LEVELS).forEach((value) => {
    const option = makeElement("option", "", SKILL_LEVELS[value].label);
    option.value = value;
    if (Number(value) === Number(skill.level)) option.selected = true;
    select.appendChild(option);
  });
  const removeBtn = makeElement("button", "skill-remove", "✕ Remove");
  removeBtn.type = "button";
  removeBtn.setAttribute("aria-label", "Remove " + skill.name);
  removeBtn.dataset.group = String(groupIndex);
  removeBtn.dataset.item = String(itemIndex);
  edit.appendChild(select);
  edit.appendChild(removeBtn);
  item.appendChild(edit);

  return item;
}

// Draw all skill cards
function renderSkills() {
  skillsGrid.textContent = "";
  let visibleGroups = 0;

  skills.forEach((group, groupIndex) => {
    if (!group.items.length) return;           // hide categories with no skills left
    visibleGroups++;

    const card = makeElement("article", "card skill-group reveal");
    const title = makeElement("h3", "skill-group__title");
    title.appendChild(makeElement("span", "", group.icon || "⭐"));
    title.appendChild(document.createTextNode(group.category));
    card.appendChild(title);

    const list = makeElement("ul", "skill-list");
    group.items.forEach((skill, itemIndex) => list.appendChild(buildSkillItem(skill, groupIndex, itemIndex)));
    card.appendChild(list);
    skillsGrid.appendChild(card);

    // First draw: animate when scrolled into view. Later redraws: show straight away.
    if (isFirstSkillRender) observeReveal(card);
    else card.classList.add("is-visible");
  });

  if (!visibleGroups) {
    skillsGrid.appendChild(makeElement("p", "skills-empty", "No skills to show. Use “Edit skills” to add some, or reset to the default list."));
  }
  isFirstSkillRender = false;
  fillCategorySelect();
}

// Turn edit mode on or off
function setEditMode(isEditing) {
  skillsGrid.classList.toggle("is-editing", isEditing);
  skillForm.hidden = !isEditing;
  skillsResetBtn.hidden = !isEditing;
  skillsEditBtn.setAttribute("aria-pressed", String(isEditing));
  skillsEditBtn.textContent = isEditing ? "✔ Done editing" : "✏️ Edit skills";
  skillFormError.textContent = "";
}

skillsEditBtn.addEventListener("click", () => {
  setEditMode(!skillsGrid.classList.contains("is-editing"));
});

// Remove a skill / change a level (event delegation: one listener for the whole grid)
skillsGrid.addEventListener("click", (event) => {
  const button = event.target.closest(".skill-remove");
  if (!button) return;
  const group = skills[Number(button.dataset.group)];
  const removed = group.items.splice(Number(button.dataset.item), 1)[0];
  saveSkills();
  renderSkills();
  showToast("Removed “" + removed.name + "”. Use Reset to get the default list back.");
});

skillsGrid.addEventListener("change", (event) => {
  const select = event.target.closest(".skill-level-select");
  if (!select) return;
  skills[Number(select.dataset.group)].items[Number(select.dataset.item)].level = Number(select.value);
  saveSkills();
  renderSkills();
});

// Add a new skill
skillForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = skillNameInput.value.trim();
  const group = skills[Number(skillCategorySelect.value)];

  if (name.length < 2) {
    skillFormError.textContent = "Please type a skill name (at least 2 characters).";
    skillNameInput.focus();
    return;
  }
  const alreadyThere = group.items.some((s) => s.name.toLowerCase() === name.toLowerCase());
  if (alreadyThere) {
    skillFormError.textContent = "“" + name + "” is already in " + group.category + ".";
    return;
  }

  group.items.push({ name: name, level: Number(skillLevelSelect.value) });
  saveSkills();
  skillNameInput.value = "";
  skillFormError.textContent = "";
  renderSkills();
  showToast("Added “" + name + "” to " + group.category + ".");
});

// Reset to the default list
skillsResetBtn.addEventListener("click", () => {
  if (!window.confirm("Reset all skills to the default list? Your changes will be lost.")) return;
  skills = copyDefaultSkills();
  saveSkills();
  renderSkills();
  showToast("Skills reset to the default list.");
});

renderSkills();


/* ---------------------------------------------------------------------
   Reusable filter buttons (used by Achievements and Projects)
   buttonsBox: the container with the filter buttons
   items:      the cards to show or hide
   getTypes:   a function that returns the categories of a card
   --------------------------------------------------------------------- */
function setupFilter(buttonsBox, items, getTypes, emptyMessage) {
  buttonsBox.addEventListener("click", (event) => {
    const button = event.target.closest(".filter");
    if (!button) return;

    $$(".filter", buttonsBox).forEach((b) => b.classList.toggle("is-active", b === button));

    const chosen = button.dataset.filter;
    let shown = 0;
    items.forEach((item) => {
      const matches = chosen === "all" || getTypes(item).includes(chosen);
      item.classList.toggle("is-hidden", !matches);
      if (matches) shown++;
    });
    if (emptyMessage) emptyMessage.hidden = shown !== 0;
  });
}


/* ---------------------------------------------------------------------
   9. ACHIEVEMENTS: category counters + filter
   --------------------------------------------------------------------- */
const achCards = $$(".ach-card");
const achStats = $("#ach-stats");

// The six categories: key must match data-category in the HTML
const ACH_CATEGORIES = [
  { key: "academic",    label: "Academic" },
  { key: "programming", label: "Programming" },
  { key: "project",     label: "Projects" },
  { key: "event",       label: "Technical Events" },
  { key: "learning",    label: "Learning" },
  { key: "leadership",  label: "Leadership" }
];

// Build the counter boxes by counting the cards in the HTML
ACH_CATEGORIES.forEach((category) => {
  const total = achCards.filter((card) => card.dataset.category === category.key).length;
  const box = makeElement("li");
  const number = makeElement("strong", "", "0");
  number.dataset.target = String(total);
  box.appendChild(number);
  box.appendChild(makeElement("span", "", category.label));
  achStats.appendChild(box);
});

// Count up from 0 when the counters scroll into view
function animateCounters() {
  $$("strong[data-target]", achStats).forEach((number) => {
    const target = Number(number.dataset.target);
    if (prefersReducedMotion || target === 0) { number.textContent = String(target); return; }
    let current = 0;
    const timer = setInterval(() => {
      current++;
      number.textContent = String(current);
      if (current >= target) clearInterval(timer);
    }, 220);
  });
}
if ("IntersectionObserver" in window) {
  const counterObserver = new IntersectionObserver((entries, observer) => {
    if (entries[0].isIntersecting) { animateCounters(); observer.disconnect(); }
  }, { threshold: 0.4 });
  counterObserver.observe(achStats);
} else {
  animateCounters();
}

setupFilter($("#ach-filters"), achCards, (card) => [card.dataset.category], $("#ach-empty"));


/* ---------------------------------------------------------------------
   10. PROJECTS: filter + 3D tilt on hover
   --------------------------------------------------------------------- */
const projectCards = $$(".project-card");
setupFilter($("#project-filters"), projectCards, (card) => card.dataset.type.split(" "));

// Tilt effect: the card leans slightly towards the mouse (mouse users only)
const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
if (canHover && !prefersReducedMotion) {
  projectCards.forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const box = card.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;    // -0.5 to +0.5
      const y = (event.clientY - box.top) / box.height - 0.5;
      card.style.transition = "transform 0.12s ease-out, box-shadow 0.3s ease";
      card.style.transform = "perspective(800px) translateY(-6px) rotateX(" + (-y * 7) + "deg) rotateY(" + (x * 7) + "deg)";
    });
    card.addEventListener("mouseleave", () => {
      card.style.transition = "transform 0.4s ease, box-shadow 0.3s ease";
      card.style.transform = "";
    });
  });
}


/* ---------------------------------------------------------------------
   11. PREVIEW MODAL (certificates and achievement proof)
   --------------------------------------------------------------------- */
const modal = $("#preview-modal");
const modalImg = $("#modal-img");
const modalTitle = $("#modal-title");
const modalSub = $("#modal-sub");
const modalClose = $("#modal-close");
let lastFocusedElement = null;

function openModal(imageSrc, title, subtitle) {
  lastFocusedElement = document.activeElement;
  modalImg.src = imageSrc;
  modalImg.alt = "Preview of " + title;
  modalTitle.textContent = title;
  modalSub.textContent = subtitle;
  modal.hidden = false;
  document.body.style.overflow = "hidden";     // stop the page scrolling behind the modal
  modalClose.focus();
}

function closeModal() {
  if (modal.hidden) return;
  modal.hidden = true;
  document.body.style.overflow = "";
  if (lastFocusedElement) lastFocusedElement.focus();
}

document.addEventListener("click", (event) => {
  // Achievement proof thumbnails
  const proof = event.target.closest(".proof");
  if (proof) {
    openModal(proof.dataset.proofImg, proof.dataset.proofTitle, proof.dataset.proofSub);
    return;
  }
  // "View Certificate" buttons
  const certButton = event.target.closest("[data-cert-title]");
  if (certButton) {
    const details = certButton.dataset.certOrg + " · " + certButton.dataset.certDate;
    openModal(certButton.dataset.certImg, certButton.dataset.certTitle, details);
    return;
  }
  // Close button or dark backdrop
  if (event.target.closest("[data-close-modal]")) closeModal();
});

document.addEventListener("keydown", (event) => {
  if (modal.hidden) return;
  if (event.key === "Escape") closeModal();
  if (event.key === "Tab") { event.preventDefault(); modalClose.focus(); }   // keep focus inside
});


/* ---------------------------------------------------------------------
   12. CONTACT FORM VALIDATION
   There is no server here, so nothing is "sent". After the form is valid,
   we open the visitor's email app with the message prefilled (mailto:).
   --------------------------------------------------------------------- */
const contactForm = $("#contact-form");
const formStatus = $("#cf-status");

// One rule per field: returns an error message, or "" if the value is fine
const formRules = {
  name: (value) => value.length < 2 ? "Please enter your name (at least 2 characters)." : "",
  email: (value) => {
    if (!value) return "Please enter your email address.";
    const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
    return looksLikeEmail ? "" : "Please enter a valid email, like name@example.com.";
  },
  subject: (value) => value.length < 3 ? "Please add a subject (at least 3 characters)." : "",
  message: (value) => value.length < 10 ? "Your message should be at least 10 characters long." : ""
};

// Check one field and show or clear its error. Returns true when valid.
function validateField(fieldName) {
  const input = contactForm.elements[fieldName];
  const errorBox = $("#cf-" + fieldName + "-error");
  const message = formRules[fieldName](input.value.trim());

  errorBox.textContent = message;
  input.closest(".field").classList.toggle("has-error", message !== "");
  input.setAttribute("aria-invalid", message !== "" ? "true" : "false");
  return message === "";
}

// Re-check a field when the visitor leaves it, and clear errors as they type
Object.keys(formRules).forEach((fieldName) => {
  const input = contactForm.elements[fieldName];
  input.addEventListener("blur", () => validateField(fieldName));
  input.addEventListener("input", () => {
    if (input.closest(".field").classList.contains("has-error")) validateField(fieldName);
  });
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formStatus.textContent = "";
  formStatus.classList.remove("is-success");

  // Check every field (don't stop at the first mistake)
  const results = Object.keys(formRules).map((fieldName) => validateField(fieldName));
  if (results.includes(false)) {
    const firstBad = Object.keys(formRules).find((fieldName) => !validateField(fieldName));
    contactForm.elements[firstBad].focus();
    formStatus.textContent = "Please fix the highlighted fields.";
    return;
  }

  const name = contactForm.elements.name.value.trim();
  const email = contactForm.elements.email.value.trim();
  const subject = contactForm.elements.subject.value.trim();
  const message = contactForm.elements.message.value.trim();

  formStatus.classList.add("is-success");

  if (CONTACT_EMAIL === "your.email@example.com") {
    // The student hasn't set their email yet
    formStatus.textContent = "✔ Form is valid! (Demo mode: set CONTACT_EMAIL in script.js so this opens your email app.)";
    return;
  }

  const body = "Name: " + name + "\nEmail: " + email + "\n\n" + message;
  const mailtoLink = "mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  formStatus.textContent = "✔ Thanks, " + name + "! Opening your email app so you can send the message.";
  window.location.href = mailtoLink;
  contactForm.reset();
});


/* ---------------------------------------------------------------------
   13. FOOTER YEAR
   --------------------------------------------------------------------- */
const yearSpan = $("#year");
if (yearSpan) yearSpan.textContent = String(new Date().getFullYear());
