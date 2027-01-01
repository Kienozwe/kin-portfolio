(function () {
  "use strict";

  const form = document.getElementById("contactForm");
  if (!form) return;

  const status = document.getElementById("formStatus");
  const submit = document.getElementById("formSubmit");
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  let endpoint = "";
  Site.formReady = Site.loadJSON("data/config.json")
    .then((cfg) => { endpoint = (cfg.form && cfg.form.endpoint) || ""; })
    .catch(() => { endpoint = ""; });

  function setStatus(type, text) {
    status.className = "form__status" + (type ? " is-" + type : "");
    status.textContent = text || "";
  }

  function fieldError(name, msg) {
    const input = form.elements[name];
    const holder = input.closest(".field");
    const out = form.querySelector('[data-for="' + name + '"]');
    holder.classList.toggle("has-error", !!msg);
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    out.textContent = msg || "";
  }

  function validate() {
    const v = (n) => form.elements[n].value.trim();
    const errs = {};
    if (v("name").length < 2) errs.name = "Please enter your name (at least 2 characters).";
    if (!EMAIL_RE.test(v("email"))) errs.email = "Please enter a valid email address.";
    if (v("subject").length < 3) errs.subject = "Please add a subject (at least 3 characters).";
    if (v("message").length < 10) errs.message = "Message should be at least 10 characters.";
    ["name", "email", "subject", "message"].forEach((n) => fieldError(n, errs[n]));
    const first = Object.keys(errs)[0];
    if (first) form.elements[first].focus();
    return !first;
  }

  ["name", "email", "subject", "message"].forEach((n) =>
    form.elements[n].addEventListener("input", () => fieldError(n, ""))
  );

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    setStatus("", "");
    if (form.elements._gotcha.value) return; // honeypot: bots only
    if (!validate()) return;

    await Site.formReady;

    if (!endpoint) {
      setStatus(
        "error",
        "This form is not connected to an email service yet, so your message was NOT sent. " +
        "Set form.endpoint in data/config.json (see README.md)."
      );
      return;
    }

    submit.disabled = true;
    const original = submit.textContent;
    submit.textContent = "SENDING…";
    setStatus("info", "Sending your message…");

    try {
      const data = new FormData(form);
      data.delete("_gotcha");
      data.append("_subject", "Portfolio message: " + form.elements.subject.value.trim());
      data.append("_template", "table");
      data.append("_captcha", "false");
      let res;
      try {
        res = await fetch(endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
      } catch (netErr) {
        console.warn(netErr);
        const local = window.location.protocol === "file:";
        setStatus("error", local
          ? "Your message was NOT sent: the page was opened as a local file. Open the site through a web server (e.g. python3 -m http.server → http://localhost:8000) or from your hosted URL, then try again."
          : "Your message was NOT sent: could not reach the email service. Check your internet connection and try again.");
        return;
      }
      const out = await res.json().catch(() => ({}));
      const msg = out && out.message ? String(out.message) : "";
      if (/activat/i.test(msg)) {
        setStatus("info", "Almost there: the email service needs a one-time activation. An activation link was sent to the site owner's inbox (check Spam too). Once it is confirmed, messages will be delivered, so please try again afterwards.");
        return;
      }
      if (!res.ok || out.success === false || out.success === "false") {
        console.warn("Form rejected:", res.status, out);
        setStatus("error", "Your message was NOT sent" + (msg ? ": " + msg : " (service error " + res.status + ")") + ". Please try again later.");
        return;
      }
      form.reset();
      setStatus("success", "Message sent. Thank you — I'll get back to you soon.");
    } catch (err) {
      console.warn(err);
      setStatus("error", "Something went wrong and your message was not sent. Please try again later.");
    } finally {
      submit.disabled = false;
      submit.textContent = original;
    }
  });
})();
