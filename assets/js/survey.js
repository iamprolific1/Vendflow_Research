(() => {
  "use strict";

  const app = document.getElementById("app");
  const sectionOrder = [
    "Business basics",
    "Current workflow",
    "Challenges",
    "Exploring an idea",
    "Optional follow-up",
  ];
  const sectionMessages = [
    [
      "Let's start with your business.",
      "A little about what you sell and where customers find you.",
    ],
    [
      "Thanks. Now let's look at how you handle orders.",
      "We'll ask how customers order, and how you keep track of products and payments.",
    ],
    [
      "Every business has its own way of working.",
      "Let's talk about what gets difficult in your day-to-day work.",
    ],
    [
      "Now we'd like to introduce an idea we're exploring.",
      "First, here's the idea in a few simple steps.",
    ],
    [
      "That's the research portion complete.",
      "You can finish anonymously, or leave contact details if you'd like to hear from us about future research.",
    ],
  ];
  const noChallengeOptions = ["None of these", "Prefer not to say"];
  const hasChallenge = (s) =>
    (s.answers.business_challenges || []).some(
      (value) => !noChallengeOptions.includes(value),
    );
  const questions = [
    {
      id: "business_category",
      section: 0,
      title: "What do you sell online?",
      multi: true,
      required: true,
      options: [
        "Fashion and clothing",
        "Beauty and skincare",
        "Food and beverages",
        "Electronics and gadgets",
        "Shoes and accessories",
        "Home and lifestyle products",
        "Other",
      ],
    },
    {
      id: "sales_channels",
      section: 0,
      title: "Where do most of your customers find you?",
      multi: true,
      required: true,
      options: [
        "WhatsApp",
        "Instagram",
        "Facebook",
        "TikTok",
        "My website",
        "Online marketplaces",
        "Other",
      ],
      hint: "An online marketplace is a site where many sellers list products, such as Jumia or Jiji.",
    },
    {
      id: "selling_duration",
      section: 0,
      title: "How long have you been selling online?",
      required: true,
      options: [
        "Less than 6 months",
        "6–12 months",
        "1–3 years",
        "More than 3 years",
        "Prefer not to say",
      ],
    },
    {
      id: "business_type",
      section: 0,
      title: "Is online selling your main business or a side business?",
      required: true,
      why: "This helps us understand the different ways people fit online selling into their work.",
      options: ["My main business", "A side business", "Prefer not to say"],
    },
    {
      id: "order_method",
      section: 1,
      title: "How do customers usually place orders?",
      multi: true,
      required: true,
      options: [
        "WhatsApp messages",
        "Instagram direct messages",
        "Website or online store",
        "Phone calls",
        "Other",
      ],
    },
    {
      id: "product_display_method",
      section: 1,
      title: "How do customers usually see your products?",
      multi: true,
      required: true,
      options: [
        "WhatsApp status",
        "Instagram posts or stories",
        "Product catalogue",
        "Website or online store",
        "I send product images individually",
        "Other",
      ],
      hint: "A product catalogue could be a WhatsApp catalogue or a product list you share with customers.",
    },
    {
      id: "order_tracking_method",
      section: 1,
      title: "How do you keep track of customer orders?",
      required: true,
      options: [
        "WhatsApp conversations",
        "Notebook",
        "Spreadsheet",
        "Dedicated business application",
        "I don't have a consistent system",
        "Other",
      ],
      hint: "For example, a business app could be an app you use to record orders or customer details.",
    },
    {
      id: "payment_tracking_method",
      section: 1,
      title: "How do you track customer payments?",
      multi: true,
      required: true,
      options: [
        "Bank transaction notifications",
        "Manual records",
        "Spreadsheet",
        "Business application",
        "Other",
      ],
      hint: "Select all the ways you use, even if you also check your bank notifications.",
    },
    {
      id: "availability_method",
      section: 1,
      title: "How do you communicate product availability?",
      multi: true,
      required: true,
      options: [
        "Update customers manually",
        "Update social media posts or statuses",
        "Maintain a product list",
        "Use a website or catalogue",
        "Other",
      ],
    },
    {
      id: "business_challenges",
      section: 2,
      title: "Which challenges do you experience while running your business?",
      multi: true,
      required: true,
      exclusive: noChallengeOptions,
      options: [
        "Missing or forgetting customer orders",
        "Losing track of customer conversations",
        "Repeatedly answering questions about prices and products",
        "Difficulty tracking payments",
        "Difficulty communicating product availability",
        "Managing multiple customers simultaneously",
        "Forgetting to follow up with customers",
        "Keeping customer information organized",
        "Coordinating delivery or fulfilment",
        "Other",
        "None of these",
        "Prefer not to say",
      ],
    },
    {
      id: "most_impactful_challenge",
      section: 2,
      title: "Which one affects your business the most?",
      required: true,
      choices: (s) => s.answers.business_challenges || [],
      hint: "Choose from the challenges you selected above.",
      condition: hasChallenge,
    },
    {
      id: "biggest_challenge",
      section: 2,
      title: "Would you like to tell us anything more about that challenge?",
      kind: "textarea",
      optional: true,
      placeholder: "Share as much or as little as you'd like…",
      hint: "This is optional.",
      condition: hasChallenge,
    },
    {
      id: "product_interest",
      section: 3,
      title: "How useful would something like this be for your business?",
      required: true,
      why: "We want to understand your honest reaction, including if it would not be useful to you.",
      options: [
        "Very useful",
        "Somewhat useful",
        "Not sure",
        "Not very useful",
        "Not useful at all",
      ],
    },
    {
      id: "desired_features",
      section: 3,
      title: "Which of these would be most valuable to you?",
      multi: true,
      required: true,
      exclusive: ["None of these", "Not sure"],
      options: [
        "A shareable online store",
        "Product images, descriptions and prices",
        "A customer ordering system",
        "An order management dashboard",
        "Order status updates",
        "Customer information management",
        "Payment status tracking",
        "WhatsApp integration",
        "Product availability management",
        "Other",
        "None of these",
        "Not sure",
      ],
    },
    {
      id: "concerns",
      section: 3,
      title: "What concerns would you have about using something like this?",
      kind: "textarea",
      optional: true,
      placeholder:
        "For example, cost, setup, internet access, or something else…",
      hint: "This is optional.",
    },
    {
      id: "willingness_to_pay",
      section: 3,
      title:
        "Would you consider paying a monthly subscription for a platform that genuinely solves these problems?",
      required: true,
      why: "This is a hypothetical question. Your answer is useful even if you are unsure or would not pay.",
      options: ["Yes", "Maybe", "No", "Prefer not to say"],
    },
    {
      id: "expected_monthly_price",
      section: 3,
      title: "If yes or maybe, what monthly price would feel reasonable?",
      required: true,
      options: [
        "Less than ₦2,000",
        "₦2,000–₦3,000",
        "₦3,001–₦5,000",
        "₦5,001–₦10,000",
        "More than ₦10,000",
        "Not sure",
      ],
      condition: (s) =>
        ["Yes", "Maybe"].includes(s.answers.willingness_to_pay?.[0]),
    },
  ];

  const state = {
    screen: "welcome",
    section: 0,
    index: 0,
    answers: {},
    otherAnswers: {},
    contact: {
      contact_name: "",
      business_name: "",
      contact_details: "",
      contact_consent: false,
    },
    honeypot: "",
    error: "",
    submitting: false,
    responseId: null,
    pendingPayload: null,
    uncertain: false,
    editingFromReview: false,
  };
  let supabase = null;
  const cfg = window.VENDFLOW_CONFIG || {};
  try {
    if (cfg.supabaseUrl && cfg.supabaseAnonKey && window.supabase) {
      supabase = window.supabase.createClient(
        cfg.supabaseUrl,
        cfg.supabaseAnonKey,
        {
          auth: {
            persistSession: false,
            autoRefreshToken: false,
            detectSessionInUrl: false,
          },
        },
      );
    }
  } catch (_) {
    supabase = null;
  }

  const esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const activeQuestions = () =>
    questions.filter((q) => !q.condition || q.condition(state));
  const choicesFor = (q) => (q.choices ? q.choices(state) : q.options);
  const sectionName = (q) => sectionOrder[q.section];
  const valueOf = (id) => state.answers[id];
  const selected = (q, option) => (state.answers[q.id] || []).includes(option);
  const uuid = () =>
    window.crypto?.randomUUID
      ? window.crypto.randomUUID()
      : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
          const r = (Math.random() * 16) | 0;
          return (c === "x" ? r : (r & 3) | 8).toString(16);
        });

  function progress() {
    const current = Math.min(state.section, sectionOrder.length - 1);
    const reviewing = state.screen === "review";
    const segments = sectionOrder
      .map(
        (name, i) =>
          `<span class="section-segment ${reviewing || i < current ? "complete" : ""} ${!reviewing && i === current ? "current" : ""}" title="${esc(name)}"></span>`,
      )
      .join("");
    return `<div class="section-progress" aria-label="Research sections"><div class="section-progress-head"><span>${reviewing ? "Review" : "Part " + (current + 1) + " of " + sectionOrder.length}</span><strong>${reviewing ? "All sections complete" : esc(sectionOrder[current])}</strong></div><div class="section-segments" aria-hidden="true">${segments}</div></div>`;
  }
  function render() {
    const views = {
      welcome: renderWelcome,
      transition: renderTransition,
      question: renderQuestion,
      concept: renderConcept,
      contact: renderContact,
      review: renderReview,
      success: renderSuccess,
    };
    views[state.screen]?.();
    const heading = app.querySelector("h1");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus();
    }
  }
  function renderWelcome() {
    app.innerHTML = `<section class="panel welcome"><p class="eyebrow">VendFlow Research</p><h1>Let's understand how you run your business.</h1><p class="lead">We're learning how online vendors manage products, customer conversations and orders. Your experience can help us understand what works, what doesn't, and where things could be better.</p><p class="welcome-copy">This research is for people in Nigeria who sell products online, including through WhatsApp, Instagram and other channels. We'll ask about your current ways of working, the challenges you face, and your honest reaction to an idea we're exploring.</p><div class="trust-row"><span class="trust-pill">About 5–8 minutes <span class="note-inline">(estimate; pending participant testing)</span></span><span class="trust-pill">No account needed</span><span class="trust-pill">Voluntary</span><span class="trust-pill">Contact details optional</span></div><details class="privacy-note"><summary>How your answers and contact details are used</summary><p>Your survey answers are available to authorized research administrators for this study. You can submit anonymously. Contact details are only saved if you provide them and agree to future research or early-testing follow-up.</p></details><div class="honeypot" aria-hidden="true"><label>Leave this field empty<input tabindex="-1" autocomplete="off" name="website" id="hp-welcome"></label></div><button class="button" data-action="start">Let's get started <span aria-hidden="true">&nbsp; →</span></button></section>`;
    bind();
  }
  function renderTransition() {
    const [title, copy] = sectionMessages[state.section];
    app.innerHTML = `<section class="panel transition-panel">${progress()}<p class="eyebrow">A quick note</p><h1 class="question-title">${esc(title)}</h1><p class="lead">${esc(copy)}</p><div class="actions"><button class="button text" data-action="back-transition">← Back</button><button class="button" data-action="enter-section">Continue →</button></div></section>`;
    bind();
  }
  function renderQuestion() {
    const qs = activeQuestions();
    state.index = Math.max(0, Math.min(state.index, qs.length - 1));
    const q = qs[state.index],
      options = choicesFor(q) || [];
    const group = options
      .map(
        (o) =>
          `<button type="button" class="option" data-option="${esc(o)}" aria-pressed="${selected(q, o)}"><span>${esc(o)}</span><span class="option-indicator" aria-hidden="true"></span></button>`,
      )
      .join("");
    let content = "";
    if (q.kind === "textarea")
      content = `<textarea id="answer-text" class="text-input" aria-labelledby="question-title" rows="5" maxlength="2000" placeholder="${esc(q.placeholder)}">${esc(valueOf(q.id) || "")}</textarea>`;
    else if (qs.length && options)
      content = `<div class="options" role="group" aria-label="${esc(q.title)}">${group}</div>`;
    const otherSelected = q.options?.includes("Other") && selected(q, "Other");
    const otherField = otherSelected
      ? `<label class="field-label" for="other-answer">What would you add?</label><textarea id="other-answer" class="text-input" rows="3" maxlength="500" placeholder="Tell us briefly…">${esc(state.otherAnswers[q.id] || "")}</textarea>`
      : "";
    const why = q.why
      ? `<details class="why-note"><summary>Why are we asking?</summary><p>${esc(q.why)}</p></details>`
      : "";
    const instruction = q.multi
      ? "Select all that apply."
      : q.kind === "textarea"
        ? "This is optional."
        : "Choose one.";
    app.innerHTML = `<section class="panel">${progress()}<h1 class="question-title" id="question-title">${esc(q.title)}</h1><p class="hint">${esc(instruction)}${q.hint ? ` ${esc(q.hint)}` : ""}</p>${why}${content}${otherField}<p class="error" role="alert" ${state.error ? "" : "hidden"}>${esc(state.error)}</p><div class="honeypot"><label>Leave this field empty<input tabindex="-1" autocomplete="off" name="website" id="hp-question"></label></div><div class="actions"><button class="button text" data-action="back">← Back</button><div class="actions-right">${q.optional ? `<button class="button text" data-action="skip">Skip</button>` : ""}<button class="button" data-action="next">Continue →</button></div></div></section>`;
    bind();
  }
  function renderConcept() {
    state.section = 3;
    app.innerHTML = `<section class="panel concept-panel">${progress()}<p class="eyebrow">An idea we're exploring</p><h1 class="question-title">Imagine having your own shareable online store.</h1><p class="hint">This is a concept we're researching, not a service that's available today.</p><div class="concept-steps"><article class="concept-step"><span class="step-number">1</span><div><h2>Share a store</h2><p>Show customers your products, photos and prices in one place.</p></div></article><article class="concept-step"><span class="step-number">2</span><div><h2>Customer places an order</h2><p>Customers browse and send an order without creating an account.</p></div></article><article class="concept-step"><span class="step-number">3</span><div><h2>Manage the order</h2><p>Keep track of orders, while continuing conversations through WhatsApp where useful.</p></div></article></div><div class="actions"><button class="button text" data-action="back-concept">← Back</button><button class="button" data-action="concept-next">Continue →</button></div></section>`;
    bind();
  }
  function renderContact() {
    state.section = 4;
    const c = state.contact;
    app.innerHTML = `<section class="panel">${progress()}<p class="step-label">Optional follow-up</p><h1 class="question-title">Would you like to stay in touch?</h1><p class="contact-explainer">You can finish this research anonymously. If you choose to leave contact details, we'll only use them to ask about future research or early testing opportunities, and only if you agree.</p><div class="contact-fields"><div><label class="field-label" for="contact-name">Name <span class="note-inline">(optional)</span></label><input id="contact-name" class="text-input" maxlength="120" value="${esc(c.contact_name)}" autocomplete="name"></div><div><label class="field-label" for="business-name">Business name <span class="note-inline">(optional)</span></label><input id="business-name" class="text-input" maxlength="160" value="${esc(c.business_name)}" autocomplete="organization"></div></div><label class="field-label" for="contact-details">WhatsApp number or email address <span class="note-inline">(optional)</span></label><input id="contact-details" class="text-input" maxlength="200" value="${esc(c.contact_details)}" autocomplete="email" placeholder="Optional"><label class="consent"><input id="contact-consent" type="checkbox" ${c.contact_consent ? "checked" : ""}><span>I agree to be contacted about future research or early testing opportunities.</span></label><p class="note">If you leave this unchecked, any contact information you entered will not be saved.</p><p class="error" role="alert" ${state.error ? "" : "hidden"}>${esc(state.error)}</p><div class="actions"><button class="button text" data-action="back-contact">← Back</button><div class="actions-right"><button class="button text" data-action="skip-contact">Skip</button><button class="button" data-action="review">Review answers →</button></div></div></section>`;
    bind();
  }
  function answerDisplay(q) {
    const v = state.answers[q.id];
    if (
      v === undefined ||
      v === null ||
      v === "" ||
      (Array.isArray(v) && !v.length)
    )
      return "Not answered";
    return Array.isArray(v) ? v.join(", ") : v;
  }
  function renderReview() {
    const groups = sectionOrder
      .slice(0, 4)
      .map((name, si) => {
        const qs = activeQuestions().filter((q) => q.section === si);
        if (!qs.length) return "";
        return `<div class="review-group"><p class="review-heading">${esc(name)}</p>${qs.map((q) => `<div class="review-row"><span class="label">${esc(q.title)}</span><span class="value">${esc(answerDisplay(q))}${state.otherAnswers[q.id] ? `\nOther: ${esc(state.otherAnswers[q.id])}` : ""} <button class="edit-link" data-edit="${q.id}">Edit</button></span></div>`).join("")}</div>`;
      })
      .join("");
    const c = state.contact,
      contactValue = (v) =>
        c.contact_consent ? v || "Not provided" : "Not shared";
    app.innerHTML = `<section class="panel">${progress()}<p class="step-label">One last look</p><h1 class="question-title">Review your answers</h1><p class="hint">You can go back and change anything before submitting.</p><div>${groups}<div class="review-group"><p class="review-heading">Optional contact <button class="edit-link" data-action="edit-contact">Edit</button></p><div class="review-row"><span class="label">Name</span><span class="value">${esc(contactValue(c.contact_name))}</span></div><div class="review-row"><span class="label">Business name</span><span class="value">${esc(contactValue(c.business_name))}</span></div><div class="review-row"><span class="label">Contact details</span><span class="value">${esc(contactValue(c.contact_details))}</span></div><div class="review-row"><span class="label">Consent</span><span class="value">${c.contact_consent ? "Yes" : "No"}</span></div></div></div><p class="error" role="alert" ${state.error ? "" : "hidden"}>${esc(state.error)}</p><div class="actions"><button class="button text" data-action="back-review">← Back</button><button class="button" data-action="submit" ${state.submitting ? 'disabled aria-busy="true"' : ""}>${state.submitting ? '<span class="loading-indicator loading-indicator--button"><span class="loading-spinner" aria-hidden="true"></span><span>Sending…</span></span>' : "Submit my answers"}</button></div><p class="note">Your answers will be used for this research. Contact details are only saved with your consent.</p></section>`;
    if (state.uncertain) {
      app
        .querySelectorAll(
          '[data-edit],[data-action="edit-contact"],[data-action="back-review"]',
        )
        .forEach((node) => node.remove());
      app.querySelector(".hint").textContent =
        "Please retry the same response so we can confirm whether it was received.";
      if (!state.submitting)
        app.querySelector('[data-action="submit"]').textContent =
          "Retry sending";
    }
    bind();
  }
  function renderSuccess() {
    app.innerHTML = `<section class="panel"><div class="success-mark" aria-hidden="true">✓</div><p class="eyebrow">Response received</p><h1 class="question-title">Thank you for contributing.</h1><p class="lead">Your response was submitted successfully. It will help us understand how online vendors work and what challenges they face.</p><p class="note">We appreciate the time you took to share your experience.</p></section>`;
  }
  function syncContact() {
    state.contact = {
      contact_name: document.getElementById("contact-name")?.value.trim() || "",
      business_name:
        document.getElementById("business-name")?.value.trim() || "",
      contact_details:
        document.getElementById("contact-details")?.value.trim() || "",
      contact_consent: !!document.getElementById("contact-consent")?.checked,
    };
  }
  function bind() {
    app
      .querySelectorAll(".honeypot")
      .forEach((node) => node.setAttribute("aria-hidden", "true"));
    app
      .querySelectorAll("[data-action]")
      .forEach((el) =>
        el.addEventListener("click", () => action(el.dataset.action)),
      );
    app
      .querySelectorAll("[data-option]")
      .forEach((el) =>
        el.addEventListener("click", () => toggleOption(el.dataset.option)),
      );
    app.querySelectorAll("[data-edit]").forEach((el) =>
      el.addEventListener("click", () => {
        state.index = Math.max(
          0,
          activeQuestions().findIndex((q) => q.id === el.dataset.edit),
        );
        state.section = activeQuestions()[state.index].section;
        state.screen = "question";
        state.editingFromReview = true;
        state.error = "";
        render();
      }),
    );
    const ta = document.getElementById("answer-text");
    if (ta)
      ta.addEventListener("input", () => {
        state.answers[activeQuestions()[state.index].id] = ta.value;
        state.error = "";
      });
    const other = document.getElementById("other-answer");
    if (other)
      other.addEventListener("input", () => {
        state.otherAnswers[activeQuestions()[state.index].id] = other.value;
        state.error = "";
      });
    ["contact-name", "business-name", "contact-details"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("input", syncContact);
    });
    const consent = document.getElementById("contact-consent");
    if (consent) consent.addEventListener("change", syncContact);
  }
  function updateHoney() {
    const value = [...app.querySelectorAll(".honeypot input")]
      .map((x) => x.value)
      .find(Boolean);
    if (value) state.honeypot = value;
  }
  function toggleOption(option) {
    const q = activeQuestions()[state.index];
    let values = state.answers[q.id] || [];
    if (q.multi) {
      if (values.includes(option)) values = values.filter((x) => x !== option);
      else if (q.exclusive?.includes(option)) values = [option];
      else
        values = [...values.filter((x) => !q.exclusive?.includes(x)), option];
    } else values = [option];
    state.answers[q.id] = values;
    if (!values.includes("Other")) delete state.otherAnswers[q.id];
    if (q.id === "willingness_to_pay" && !["Yes", "Maybe"].includes(values[0]))
      delete state.answers.expected_monthly_price;
    if (
      q.id === "business_challenges" &&
      state.answers.most_impactful_challenge &&
      !values.includes(state.answers.most_impactful_challenge[0])
    )
      delete state.answers.most_impactful_challenge;
    if (q.id === "business_challenges" && !hasChallenge(state)) {
      delete state.answers.most_impactful_challenge;
      delete state.answers.biggest_challenge;
    }
    state.error = "";
    renderQuestion();
    [...app.querySelectorAll("[data-option]")]
      .find((node) => node.dataset.option === option)
      ?.focus({ preventScroll: true });
  }
  function enterNextSection(nextIndex) {
    const qs = activeQuestions();
    state.index = nextIndex;
    if (nextIndex >= qs.length) {
      state.section = 4;
      state.screen = "transition";
      return render();
    }
    state.section = qs[nextIndex].section;
    state.screen = "transition";
    render();
  }
  async function action(name) {
    updateHoney();
    if (name === "start") {
      if (document.getElementById("hp-welcome")?.value) return;
      state.section = 0;
      state.screen = "transition";
      return render();
    }
    if (name === "enter-section") {
      if (state.section === 4) {
        state.screen = "contact";
        return render();
      }
      if (state.section === 3) {
        state.screen = "concept";
        return render();
      }
      state.index = activeQuestions().findIndex(
        (q) => q.section === state.section,
      );
      state.screen = "question";
      return render();
    }
    if (name === "back-transition") {
      if (state.section === 0) {
        state.screen = "welcome";
        return render();
      }
      if (state.section === 3) {
        state.screen = "question";
        state.index = activeQuestions().findIndex(
          (q) => q.id === "biggest_challenge",
        );
        state.section = 2;
        return render();
      }
      state.section--;
      state.index = activeQuestions().reduce(
        (last, q, i) => (q.section === state.section ? i : last),
        -1,
      );
      state.screen = "question";
      return render();
    }
    if (name === "next" || name === "skip") {
      const qs = activeQuestions(),
        q = qs[state.index];
      if (
        name === "next" &&
        q.required &&
        (!(state.answers[q.id] || []).length ||
          (choicesFor(q) || []).length === 0)
      ) {
        state.error = "Please choose an answer to continue.";
        return render();
      }
      state.error = "";
      if (state.editingFromReview) {
        const follow =
          q.id === "business_challenges" &&
          hasChallenge(state) &&
          !state.answers.most_impactful_challenge
            ? "most_impactful_challenge"
            : q.id === "willingness_to_pay" &&
                ["Yes", "Maybe"].includes(
                  state.answers.willingness_to_pay?.[0],
                ) &&
                !state.answers.expected_monthly_price
              ? "expected_monthly_price"
              : null;
        if (follow) {
          state.index = qs.findIndex((item) => item.id === follow);
          state.section = qs[state.index].section;
          return render();
        }
        state.editingFromReview = false;
        state.section = 4;
        state.screen = "review";
        return render();
      }
      if (state.index === qs.length - 1) {
        state.section = 4;
        state.screen = "transition";
        return render();
      }
      const nextIndex = state.index + 1;
      if (q.id === "biggest_challenge") {
        state.section = 3;
        state.screen = "concept";
        return render();
      }
      if (qs[nextIndex].section !== q.section) {
        state.section = qs[nextIndex].section;
        state.index = nextIndex;
        state.screen = state.section === 3 ? "concept" : "transition";
        return render();
      }
      state.index = nextIndex;
      return render();
    }
    if (name === "back") {
      if (state.editingFromReview) {
        state.editingFromReview = false;
        state.section = 4;
        state.screen = "review";
        state.error = "";
        return render();
      }
      if (state.index === 0) {
        state.screen = "transition";
        state.section = activeQuestions()[0].section;
        return render();
      }
      const qs = activeQuestions();
      if (qs[state.index].id === "product_interest") {
        state.screen = "concept";
        state.section = 3;
        return render();
      }
      state.index--;
      state.section = qs[state.index].section;
      return render();
    }
    if (name === "concept-next") {
      state.index = activeQuestions().findIndex(
        (q) => q.id === "product_interest",
      );
      state.section = 3;
      state.screen = "question";
      return render();
    }
    if (name === "back-concept") {
      state.index = activeQuestions().reduce(
        (last, q, i) => (q.section === 2 ? i : last),
        -1,
      );
      state.section = 2;
      state.screen = "question";
      return render();
    }
    if (name === "back-contact") {
      if (state.editingContactFromReview) {
        state.editingContactFromReview = false;
        state.screen = "review";
        return render();
      }
      state.index = activeQuestions().length - 1;
      state.section = 3;
      state.screen = "question";
      return render();
    }
    if (name === "skip-contact") {
      state.contact = {
        contact_name: "",
        business_name: "",
        contact_details: "",
        contact_consent: false,
      };
      state.editingContactFromReview = false;
      state.screen = "review";
      return render();
    }
    if (name === "review") {
      syncContact();
      state.editingContactFromReview = false;
      state.error = "";
      state.screen = "review";
      return render();
    }
    if (name === "edit-contact") {
      state.editingContactFromReview = true;
      state.screen = "contact";
      return render();
    }
    if (name === "back-review") {
      state.screen = "contact";
      return render();
    }
    if (name === "submit") return submit();
  }
  async function submit() {
    if (state.submitting) return;
    if (state.honeypot) {
      state.error =
        "We couldn't submit this response. Please reload the page and try again.";
      return render();
    }
    if (!supabase) {
      state.error =
        "We can't connect to the response service right now. Your answers are still here; please try again later.";
      return render();
    }
    if (!state.pendingPayload) {
      const answers = Object.fromEntries(
        activeQuestions().map((q) => {
          const value = state.answers[q.id];
          return [
            q.id,
            q.kind === "textarea"
              ? value || null
              : q.multi
                ? value || []
                : value?.[0] || null,
          ];
        }),
      );
      const contact = state.contact.contact_consent
        ? {
            contact_name: state.contact.contact_name || null,
            business_name: state.contact.business_name || null,
            contact_details: state.contact.contact_details || null,
            contact_consent: true,
          }
        : {
            contact_name: null,
            business_name: null,
            contact_details: null,
            contact_consent: false,
          };
      state.pendingPayload = JSON.parse(
        JSON.stringify({
          id: state.responseId || (state.responseId = uuid()),
          ...answers,
          other_answers: state.otherAnswers,
          ...contact,
        }),
      );
    }
    state.submitting = true;
    state.error = "";
    render();
    const controller = new AbortController();
    const abortTimeout = setTimeout(() => controller.abort(), 30000);
    const timeout = setTimeout(() => {
      const button = app.querySelector('[data-action="submit"]');
      if (button) {
        button.disabled = true;
        button.innerHTML = '<span class="loading-indicator loading-indicator--button"><span class="loading-spinner" aria-hidden="true"></span><span>Still sending…</span></span>';
      }
      const note = document.createElement("p");
      note.className = "note submission-status";
      note.setAttribute("role", "status");
      note.innerHTML = '<span class="loading-spinner" aria-hidden="true"></span><span>The connection is taking longer than expected. Please keep this page open; your answers are saved here.</span>';
      app.querySelector(".actions")?.after(note);
    }, 9000);
    try {
      const { error, status } = await supabase
        .from("vendor_research_responses")
        .insert(state.pendingPayload)
        .abortSignal(controller.signal);
      const alreadyReceived =
        error?.code === "23505" &&
        error.message?.includes("vendor_research_responses_pkey");
      if (!error || alreadyReceived) {
        state.screen = "success";
        state.uncertain = false;
        return;
      }
      if (status >= 400 && status < 500 && status !== 408 && !state.uncertain) {
        state.pendingPayload = null;
        state.error =
          "We couldn't send your answers. Please try again later; your responses are still on this page.";
      } else {
        state.uncertain = true;
        state.error =
          "We couldn't confirm whether your response was received. Please retry sending the same response.";
      }
    } catch (_) {
      state.uncertain = true;
      state.error =
        "We couldn't confirm whether your response was received. Check your connection and retry sending the same response.";
    } finally {
      clearTimeout(timeout);
      clearTimeout(abortTimeout);
      state.submitting = false;
      render();
    }
  }
  render();
})();
