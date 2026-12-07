/* نادي الأمن السيبراني — جامعة حائل
 * يقرأ المحتوى من data/site.json ويعرضه باستخدام textContent فقط (بدون innerHTML).
 */
(function () {
  "use strict";

  /* ---------- تفعيل خطوط Google بدون حجب العرض ---------- */
  (function loadFonts() {
    var pre = document.getElementById("font-css");
    if (!pre) return;
    var link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = pre.href;
    document.head.appendChild(link);
  })();

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- قائمة الجوال ---------- */
  function initNav() {
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.getElementById("site-nav");
    if (!toggle || !nav) return;

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      nav.classList.toggle("is-open", open);
    }
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* ---------- أدوات ---------- */
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = String(text);
    return node;
  }

  function safeUrl(url, allowMailto) {
    try {
      var u = new URL(url, window.location.href);
      if (u.protocol === "https:") return u.href;
      if (allowMailto && u.protocol === "mailto:") return u.href;
    } catch (e) { /* ignore */ }
    return null;
  }

  function isNum(n) { return typeof n === "number" && isFinite(n) && n >= 0; }

  /* ---------- العدّاد ---------- */
  function animateCount(node, target) {
    if (reduceMotion) { node.textContent = String(target); return; }
    var duration = 1400;
    var start = null;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      node.textContent = String(Math.round(target * eased));
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }

  function initCounters(stats) {
    var nodes = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));
    nodes.forEach(function (node) {
      var key = node.getAttribute("data-count");
      var value = stats && isNum(stats[key]) ? stats[key] : parseInt(node.textContent, 10) || 0;
      node.setAttribute("data-target", String(value));
      node.textContent = String(value);
    });

    if (reduceMotion || !("IntersectionObserver" in window)) return;

    nodes.forEach(function (node) { node.textContent = "0"; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var node = entry.target;
        animateCount(node, parseInt(node.getAttribute("data-target"), 10) || 0);
        io.unobserve(node);
      });
    }, { threshold: 0.5 });
    nodes.forEach(function (node) { io.observe(node); });
  }

  /* ---------- عرض البيانات ---------- */
  function renderStatsText(stats) {
    if (!stats) return;
    document.querySelectorAll("[data-stat-text]").forEach(function (node) {
      var v = stats[node.getAttribute("data-stat-text")];
      if (isNum(v)) node.textContent = String(v);
    });
  }

  function renderLinks(links) {
    if (!links) return;
    var discord = safeUrl(links.discord, false);
    if (discord) {
      document.querySelectorAll('[data-link="discord"]').forEach(function (a) { a.href = discord; });
    }
    if (typeof links.email === "string" && /^[^\s@<>"]+@[^\s@<>"]+$/.test(links.email)) {
      document.querySelectorAll('[data-link="email"]').forEach(function (a) {
        a.href = "mailto:" + links.email;
        a.textContent = links.email;
      });
    }
  }

  function renderTeam(data) {
    var grid = document.getElementById("team-grid");
    if (!grid || !Array.isArray(data.team)) return;

    var yearNode = document.querySelector("[data-team-year]");
    if (yearNode && typeof data.teamYear === "string") yearNode.textContent = data.teamYear;

    var frag = document.createDocumentFragment();
    data.team.forEach(function (unit) {
      var article = el("article", "unit");
      var id = typeof unit.id === "string" ? unit.id.replace(/[^a-z0-9-]/gi, "") : "";
      var head = el("div", "unit-head" + (id ? " unit-head--" + id : ""));
      var en = el("span", "unit-en", unit.en);
      en.setAttribute("dir", "ltr");
      en.setAttribute("lang", "en");
      head.appendChild(en);
      head.appendChild(el("h3", "unit-ar", unit.ar));
      article.appendChild(head);

      var list = el("ul", "unit-list");
      (unit.members || []).forEach(function (m) {
        var li = el("li");
        li.appendChild(el("span", "member-name", m.name));
        li.appendChild(el("span", "member-role", m.role));
        list.appendChild(li);
      });
      article.appendChild(list);
      frag.appendChild(article);
    });
    grid.replaceChildren(frag);
  }

  function isExpired(dateStr) {
    if (typeof dateStr !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
    // ينتهي العرض بنهاية اليوم المحدد
    return Date.now() > new Date(dateStr + "T23:59:59").getTime();
  }

  function renderPartners(partners, links) {
    var list = document.getElementById("partners-list");
    if (!list || !Array.isArray(partners)) return;
    var discord = links ? safeUrl(links.discord, false) : null;
    var frag = document.createDocumentFragment();

    partners.forEach(function (p) {
      if (!p || !p.name) return;
      var card = el("article", "partner card");

      // الشعار
      var logoBox = el("div", "partner-logo");
      var logoSrc = typeof p.logo === "string" && /^assets\/[\w\-\/.]+$/.test(p.logo) ? p.logo : null;
      if (logoSrc) {
        var img = document.createElement("img");
        img.src = logoSrc;
        img.alt = "شعار " + p.name;
        img.loading = "lazy";
        img.decoding = "async";
        img.width = 170;
        img.height = 71;
        logoBox.appendChild(img);
      } else {
        var fallback = el("span", "partner-logo-text", p.name);
        fallback.setAttribute("dir", "ltr");
        logoBox.appendChild(fallback);
      }
      card.appendChild(logoBox);

      // التعريف
      var body = el("div", "partner-body");
      if (p.type) body.appendChild(el("span", "partner-type", p.type));
      var h3 = el("h3", "partner-name", p.name);
      h3.setAttribute("dir", "ltr");
      body.appendChild(h3);
      if (p.description) body.appendChild(el("p", "partner-desc", p.description));
      card.appendChild(body);

      // العرض (يختفي تلقائيًا بعد تاريخ expires)
      var o = p.offer;
      if (o && !isExpired(o.expires)) {
        var offer = el("div", "partner-offer");
        if (o.title) offer.appendChild(el("p", "offer-title", o.title));
        if (Array.isArray(o.items) && o.items.length) {
          var ul = el("ul", "offer-items");
          o.items.forEach(function (it) { ul.appendChild(el("li", null, it)); });
          offer.appendChild(ul);
        }
        if (o.price) {
          var price = el("p", "offer-price");
          var amount = el("span", "offer-amount mono", o.price);
          amount.setAttribute("dir", "ltr");
          price.appendChild(amount);
          if (o.priceLabel) price.appendChild(el("span", "offer-price-label", o.priceLabel));
          offer.appendChild(price);
        }
        var url = safeUrl(o.url, false);
        var a = el("a", "btn btn-red");
        a.target = "_blank";
        if (url) {
          a.href = url;
          a.rel = "sponsored noopener noreferrer";
          a.textContent = o.cta || "استفد من العرض";
        } else if (discord) {
          // لا يوجد رابط للعرض بعد: نوجّه للتواصل عبر Discord
          a.href = discord;
          a.rel = "noopener noreferrer";
          a.textContent = "تواصل معنا للاستفادة";
        }
        if (a.href) offer.appendChild(a);
        card.appendChild(offer);
      }
      frag.appendChild(card);
    });
    list.replaceChildren(frag);
  }

  function renderSocial(social) {
    var list = document.getElementById("social-list");
    if (!list || !Array.isArray(social)) return;
    var frag = document.createDocumentFragment();
    social.forEach(function (s) {
      var url = safeUrl(s.url, false);
      if (!url || !s.name) return;
      var li = el("li");
      var a = el("a");
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.title = s.name;
      a.setAttribute("aria-label", s.name);

      var icon = typeof s.icon === "string" ? s.icon.replace(/[^a-z0-9-]/gi, "") : "";
      if (icon && document.getElementById("icon-" + icon)) {
        var NS = "http://www.w3.org/2000/svg";
        var svg = document.createElementNS(NS, "svg");
        svg.setAttribute("class", "social-icon");
        svg.setAttribute("aria-hidden", "true");
        svg.setAttribute("focusable", "false");
        var use = document.createElementNS(NS, "use");
        use.setAttribute("href", "#icon-" + icon);
        svg.appendChild(use);
        a.appendChild(svg);
      } else {
        a.textContent = s.name; // احتياط لو ما فيه أيقونة
      }
      li.appendChild(a);
      frag.appendChild(li);
    });
    list.replaceChildren(frag);
  }

  /* ---------- للفضوليين ---------- */
  function curiousHint() {
    try {
      console.log(
        "%c[CSC·UOH] 🕵️ أهلًا أيها الفضولي!",
        "color:#A51F22;font-weight:bold;font-size:14px"
      );
      console.log(
        "[CSC·UOH] الخطوة الأولى تمّت. العلَم ليس هنا... اعرض مصدر الصفحة (View Source) وابحث قرب قسم \"للفضوليين\" عن تعليق مخفي. المفتاح: Base64."
      );
    } catch (e) { /* ignore */ }
  }

  /* ---------- التشغيل ---------- */
  function start() {
    initNav();
    curiousHint();

    fetch("data/site.json", { cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        renderLinks(data.links);
        renderStatsText(data.stats);
        renderPartners(data.partners, data.links);
        renderTeam(data);
        renderSocial(data.social);
        initCounters(data.stats);
        // بعد اكتمال العرض، أعد التمرير لو الرابط فيه # (مثل #team)
        if (window.location.hash.length > 1) {
          var target = document.getElementById(window.location.hash.slice(1));
          if (target) target.scrollIntoView();
        }
      })
      .catch(function () {
        initCounters(null);
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
