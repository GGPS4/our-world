(function () {
  var s = window.SITE || {}, $ = function (q) { return document.querySelector(q); };
  var clean = function (v) { return String(v || "").trim(); };
  var web = function (u) { return /^https:\/\/\S+$/i.test(clean(u)); };
  var note = function (t) { // a marked gap before launch, nothing after
    var n = document.createElement("span");
    if (s.launched) { n.hidden = true; return n; }
    n.className = "placeholder"; n.textContent = "Placeholder: " + t; return n;
  };
  var link = function (text, href, cls) {
    var a = document.createElement("a"); a.href = href; a.textContent = text; if (cls) a.className = cls;
    if (web(href)) { a.target = "_blank"; a.rel = "noopener"; } return a;
  };

  document.querySelectorAll("[data-order]").forEach(function (el) {
    if (web(s.amazonUrl)) { el.append(link("Order now", clean(s.amazonUrl), "order")); return; }
    var b = document.createElement("button"); b.type = "button"; b.className = "order"; b.disabled = true;
    b.textContent = s.launched ? "Coming soon" : "Order now"; el.append(b, note("Amazon link"));
  });

  var bio = $("[data-bio]"), photo = $("[data-photo]");
  if (clean(s.bio)) bio.textContent = clean(s.bio); else bio.append(note("a short bio from Milo"));
  if (clean(s.authorPhoto)) {
    var img = new Image(); img.src = clean(s.authorPhoto); img.alt = "Milo Lemberger"; img.className = "portrait"; photo.append(img);
  } else if (s.launched) photo.remove();
  else { var box = note("author photo (optional)"); box.classList.add("portrait"); photo.append(box); }
  if (s.launched && !clean(s.bio)) $(".author").hidden = true;

  (s.socials || []).forEach(function (x) {
    if (!web(x.url) && s.launched) return;
    var li = document.createElement("li"); li.append(web(x.url) ? link(x.name, clean(x.url)) : note(x.name + " link")); $("[data-socials]").append(li);
  });
  var mail = clean(s.email);
  if (/^\S+@\S+\.\S+$/.test(mail)) $("[data-email]").append(link(mail, "mailto:" + mail));
  else if (s.launched) $("[data-contact]").hidden = true;
  else $("[data-email]").append(note("contact email"));

  var shown = (s.reviews || []).filter(function (r) { return r && clean(r.text); });
  if (shown.length) $(".word").hidden = false;
  shown.forEach(function (r) {
    var li = document.createElement("li"), q = document.createElement("blockquote"), c = document.createElement("cite");
    q.textContent = "“" + clean(r.text) + "”"; c.textContent = clean(r.name) || "A reader"; li.append(q, c); $("[data-reviews]").append(li);
  });

  var on = web(s.formUrl);
  if (!on && s.launched) $(".join").hidden = true;
  document.querySelectorAll(".join form").forEach(function (f) {
    var b = f.querySelector("button"), say = f.querySelector(".status");
    if (!on) { b.disabled = true; f.append(note("form link")); }
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!on || b.disabled) return;
      var words = f.querySelector("textarea");
      if (words && !clean(words.value)) { say.textContent = "Write a few words first."; words.focus(); return; }
      b.disabled = true; say.textContent = "Sending…";
      fetch(clean(s.formUrl), { method: "POST", body: new FormData(f), headers: { Accept: "application/json" } }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        f.reset(); say.textContent = f.dataset.done;
      }).catch(function () { say.textContent = "That didn’t send. Please try again in a few minutes."; }).then(function () { b.disabled = false; });
    });
  });
})();
