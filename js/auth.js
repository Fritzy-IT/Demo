/**
 * Auth page: mode switching + client-side validation + dashboard redirect.
 * No network calls yet — wire these submit handlers to your API later.
 */
(function () {
  "use strict";

  var root = document.getElementById("auth");
  if (!root) return;

  var tabs = root.querySelectorAll("[data-mode]");
  var modes = { signup: "signup", login: "login" };
  var DASHBOARD_URL = "dashboard.html";

  /* ---------- Mode switching ---------- */
  function setMode(mode) {
    if (!modes[mode]) return;
    root.dataset.mode = mode;

    tabs.forEach(function (tab) {
      tab.setAttribute("aria-selected", String(tab.dataset.mode === mode));
    });

    var first = root.querySelector(
      ".form--" + mode + " .field__input"
    );
    if (first && location.hash) first.focus();
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      setMode(tab.dataset.mode);
    });
  });

  root.querySelectorAll("[data-goto]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      setMode(btn.dataset.goto);
    });
  });

  /* ---------- Validation helpers ---------- */
  function setError(input, message) {
    input.setAttribute("aria-invalid", "true");

    var field = input.closest(".field");
    var err = field.querySelector(".field__error");

    if (!err) {
      err = document.createElement("p");
      err.className = "field__error";
      field.append(err);
    }
    err.textContent = message;
  }

  function clearError(input) {
    input.removeAttribute("aria-invalid");

    var field = input.closest(".field");
    var err = field && field.querySelector(".field__error");
    if (err) err.remove();
  }

  function clearAll(form) {
    form.querySelectorAll(".field__input").forEach(clearError);
  }

  function nameFromEmail(email) {
    var localPart = email.split("@")[0] || "Member";
    var formatted = localPart.replace(/[._-]+/g, " ").replace(/\b\w/g, function (ch) {
      return ch.toUpperCase();
    });
    return formatted || "Member";
  }

  function saveSession(user) {
    var payload = JSON.stringify(user);
    try {
      localStorage.setItem("lf_user", payload);
      sessionStorage.setItem("lf_user", payload);
    } catch (err) {
      // Ignore storage quota or private mode errors
    }
  }

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function validateSignup(form) {
    var ok = true;
    var name = form.elements.name;
    var email = form.elements.email;
    var password = form.elements.password;
    var confirm = form.elements.confirm;

    if (!name.value.trim()) {
      setError(name, "Please enter your name.");
      ok = false;
    }

    if (!EMAIL_RE.test(email.value.trim())) {
      setError(email, "Enter a valid email address.");
      ok = false;
    }

    if (password.value.length < 8) {
      setError(password, "Password must be at least 8 characters.");
      ok = false;
    }

    if (confirm.value !== password.value) {
      setError(confirm, "Passwords do not match.");
      ok = false;
    }

    if (!form.elements.terms.checked) {
      setError(form.elements.terms, "You must accept the Terms of Use.");
      ok = false;
    }

    return ok;
  }

  function validateLogin(form) {
    var ok = true;
    var email = form.elements.email;
    var password = form.elements.password;

    if (!EMAIL_RE.test(email.value.trim())) {
      setError(email, "Enter a valid email address.");
      ok = false;
    }

    if (!password.value) {
      setError(password, "Please enter your password.");
      ok = false;
    }

    return ok;
  }

  /* ---------- Submit handlers ---------- */
  var signupForm = document.getElementById("signup-form");
  if (signupForm) {
    signupForm.addEventListener("submit", function (e) {
      e.preventDefault();
      clearAll(signupForm);

      if (!validateSignup(signupForm)) {
        var bad = signupForm.querySelector('[aria-invalid="true"]');
        if (bad) bad.focus();
        return;
      }

      var user = {
        name: signupForm.elements.name.value.trim(),
        email: signupForm.elements.email.value.trim(),
      };

      // TODO: POST /api/auth/register
      saveSession(user);
      window.location.assign(DASHBOARD_URL);
    });
  }

  var loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      clearAll(loginForm);

      if (!validateLogin(loginForm)) {
        var bad = loginForm.querySelector('[aria-invalid="true"]');
        if (bad) bad.focus();
        return;
      }

      var emailVal = loginForm.elements.email.value.trim();
      var user = {
        name: nameFromEmail(emailVal),
        email: emailVal,
        remember: Boolean(loginForm.elements.remember && loginForm.elements.remember.checked),
      };

      // TODO: POST /api/auth/login
      saveSession(user);
      window.location.assign(DASHBOARD_URL);
    });
  }

  /* ---------- Clear an error as soon as the user fixes it ---------- */
  root.querySelectorAll(".field__input").forEach(function (input) {
    input.addEventListener("input", function () {
      if (input.getAttribute("aria-invalid") === "true") clearError(input);
    });
  });

  /* ---------- Open on the right tab from the URL ---------- */
  setMode(location.hash === "#login" ? "login" : "signup");
})();