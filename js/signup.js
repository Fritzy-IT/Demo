/**
 * Sign-up page logic: validation, password strength, submit.
 * The submit handler simulates a request — replace simulateSignup()
 * with a real fetch() to your API.
 */
(function () {
  "use strict";

  var form = document.getElementById("signup-form");
  if (!form) return;

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var USERNAME_RE = /^[a-zA-Z0-9_]{3,20}$/;

  /* ---------- Error helpers ---------- */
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

  function clearAll() {
    form.querySelectorAll(".field__input").forEach(clearError);
    hideBanner();
  }

  function showBanner(message) {
    var banner = document.getElementById("form-banner");
    banner.textContent = message;
    banner.hidden = false;
  }

  function hideBanner() {
    document.getElementById("form-banner").hidden = true;
  }

  /* ---------- Password strength ---------- */
  var bars = document.querySelectorAll("#strength-bars .strength__bar");
  var strengthLabel = document.getElementById("strength-label");

  function scorePassword(pw) {
    if (!pw) return 0;
    var score = 0;
    if (pw.length >= 8) score++;
    if (pw.length >= 12) score++;
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
    if (/\d/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return Math.min(score, 4);
  }

  function updateStrength() {
    var pw = form.elements.password.value;
    var score = scorePassword(pw);
    var levels = ["weak", "fair", "good", "strong"];
    var labels = ["Too weak", "Fair", "Good", "Strong"];

    bars.forEach(function (bar, i) {
      bar.className = "strength__bar";
      if (pw && i < score) {
        bar.classList.add("is-on-" + levels[score - 1]);
      }
    });

    strengthLabel.textContent = pw
      ? "Password strength: " + labels[Math.max(score - 1, 0)]
      : "Enter a password";
  }

  form.elements.password.addEventListener("input", updateStrength);

  /* ---------- Validation ---------- */
  function validate() {
    var ok = true;
    var f = form.elements;

    if (!f.firstName.value.trim()) {
      setError(f.firstName, "Please enter your first name.");
      ok = false;
    }

    if (!f.lastName.value.trim()) {
      setError(f.lastName, "Please enter your last name.");
      ok = false;
    }

    if (!EMAIL_RE.test(f.email.value.trim())) {
      setError(f.email, "Enter a valid email address.");
      ok = false;
    }

    if (f.password.value.length < 8) {
      setError(f.password, "Password must be at least 8 characters.");
      ok = false;
    }

    if (f.confirm.value !== f.password.value) {
      setError(f.confirm, "Passwords do not match.");
      ok = false;
    }

    var uname = f.username.value.trim();
    if (uname && !USERNAME_RE.test(uname)) {
      setError(f.username, "3–20 characters: letters, numbers, underscore only.");
      ok = false;
    }

    if (!f.terms.checked) {
      showBanner("You must accept the Terms of Use to continue.");
      ok = false;
    }

    return ok;
  }

  /* ---------- Submit ---------- */
  function simulateSignup(payload) {
    // Stand-in for: return fetch("/api/auth/register", {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   body: JSON.stringify(payload),
    // }).then(r => r.json());
    return new Promise(function (resolve) {
      setTimeout(function () {
        console.log("Signup payload:", payload);
        resolve({ ok: true });
      }, 900);
    });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    clearAll();

    if (!validate()) {
      var bad = form.querySelector('[aria-invalid="true"]');
      if (bad) bad.focus();
      return;
    }

    var btn = document.getElementById("signup-submit");
    btn.classList.add("is-busy");
    btn.disabled = true;

    var payload = {
      firstName: form.elements.firstName.value.trim(),
      lastName: form.elements.lastName.value.trim(),
      email: form.elements.email.value.trim().toLowerCase(),
      password: form.elements.password.value,
      username: form.elements.username.value.trim() || null,
    };

    simulateSignup(payload)
      .then(function (res) {
        if (!res.ok) throw new Error("Request failed");
        document.getElementById("signup-view").hidden = true;
        document.getElementById("success-email").textContent = payload.email;
        document.getElementById("success-view").hidden = false;
        window.scrollTo({ top: 0, behavior: "smooth" });
      })
      .catch(function () {
        showBanner("Something went wrong. Please try again.");
      })
      .finally(function () {
        btn.classList.remove("is-busy");
        btn.disabled = false;
      });
  });

  /* ---------- Clear errors as the user types ---------- */
  form.querySelectorAll(".field__input").forEach(function (input) {
    input.addEventListener("input", function () {
      if (input.getAttribute("aria-invalid") === "true") clearError(input);
    });
  });

  /* ---------- Focus the first field on load ---------- */
  form.elements.firstName.focus();
})();
