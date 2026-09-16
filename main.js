(function () {

  var yearEl = document.getElementById("year");

  if (yearEl) yearEl.textContent = String(new Date().getFullYear());



  var prefersReduced =

    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;



  var projectGrid = document.getElementById("project-grid");

  if (projectGrid) {

    var raw = projectGrid.getAttribute("data-project-count");

    var count = parseInt(raw, 10);

    if (!count || count < 1) count = 24;



    var frag = document.createDocumentFragment();

    for (var i = 1; i <= count; i++) {

      var n = i < 10 ? "0" + i : String(i);

      var fig = document.createElement("figure");

      fig.className = "project-item reveal";

      var img = document.createElement("img");

      img.src = "images/projecten/p" + n + ".jpg";

      img.alt = "";

      img.loading = "lazy";

      img.decoding = "async";

      img.width = 1200;

      img.height = 900;

      fig.appendChild(img);

      frag.appendChild(fig);

    }

    projectGrid.appendChild(frag);

  }

  //

  function initRevealStagger() {

    if (prefersReduced) return;

    document.querySelectorAll(".reveal-stagger").forEach(function (group) {

      var items = group.querySelectorAll(":scope > .reveal");

      items.forEach(function (el, i) {

        var sec = Math.min(i * 0.038, 0.55);

        el.style.setProperty("--reveal-delay", sec + "s");

      });

    });

  }

  initRevealStagger();



  var header = document.getElementById("site-header");

  var progressBar = document.querySelector(".scroll-progress__bar");

  var navLinks = document.querySelectorAll(".site-nav a[href^='#']");

  var sectionOrder = [

    "begin",

    "diensten",

    "werkwijze",

    "projecten",

    "waarom",

    "over",

    "reviews",

    "contact",

  ];



  var scrollTicking = false;

  function onScrollUi() {

    scrollTicking = false;

    var y = window.scrollY || 0;

    if (header) {

      header.classList.toggle("is-scrolled", y > 32);

    }

    if (progressBar && !prefersReduced) {

      var doc = document.documentElement;

      var maxScroll = doc.scrollHeight - doc.clientHeight;

      var p = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;

      progressBar.style.transform = "scaleX(" + p + ")";

    }

    if (navLinks.length) {

      var marker = window.innerHeight * 0.3;

      var current = null;

      sectionOrder.forEach(function (id) {

        var el = document.getElementById(id);

        if (el && el.getBoundingClientRect().top <= marker) {

          current = id;

        }

      });

      navLinks.forEach(function (a) {

        var href = a.getAttribute("href") || "";

        a.classList.toggle("is-active", href === "#" + current);

      });

    }

  }



  function requestScrollUi() {

    if (scrollTicking) return;

    scrollTicking = true;

    requestAnimationFrame(onScrollUi);

  }



  window.addEventListener("scroll", requestScrollUi, { passive: true });

  window.addEventListener("resize", requestScrollUi, { passive: true });

  onScrollUi();



  var parallaxEl = document.querySelector("[data-hero-parallax]");

  if (parallaxEl && !prefersReduced) {

    var parallaxTicking = false;

    function updateHeroParallax() {

      parallaxTicking = false;

      var hero = parallaxEl.closest(".hero");

      if (!hero) return;

      var rect = hero.getBoundingClientRect();

      var vh = window.innerHeight || 1;

      if (rect.bottom < 0 || rect.top > vh) return;

      var t = Math.min(1, Math.max(0, 1 - rect.top / (vh + rect.height * 0.35)));

      var py = (t - 0.5) * 28;

      parallaxEl.style.transform = "translate3d(0, " + py.toFixed(1) + "px, 0)";

    }

    function onHeroParallax() {

      if (!parallaxTicking) {

        parallaxTicking = true;

        requestAnimationFrame(updateHeroParallax);

      }

    }

    window.addEventListener("scroll", onHeroParallax, { passive: true });

    window.addEventListener("resize", onHeroParallax, { passive: true });

    updateHeroParallax();

  }



  var nav = document.getElementById("site-nav");

  var toggle = document.querySelector(".nav-toggle");



  function setMenuOpen(open) {

    document.body.style.overflow = open ? "hidden" : "";

    document.body.classList.toggle("has-nav-open", open);

    if (toggle) toggle.setAttribute("aria-expanded", open ? "true" : "false");

  }



  if (toggle && nav) {

    toggle.addEventListener("click", function () {

      var open = nav.classList.toggle("is-open");

      setMenuOpen(open);

    });



    nav.querySelectorAll("a").forEach(function (link) {

      link.addEventListener("click", function () {

        nav.classList.remove("is-open");

        setMenuOpen(false);

      });

    });



    document.addEventListener("keydown", function (e) {

      if (e.key === "Escape" && nav.classList.contains("is-open")) {

        nav.classList.remove("is-open");

        setMenuOpen(false);

      }

    });

  }



  var reveals = document.querySelectorAll(".reveal");

  var reduceReveal =

    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!reveals.length || reduceReveal) {

    reveals.forEach(function (el) {

      el.classList.add("is-visible");

    });

  } else {

    var observer = new IntersectionObserver(

      function (entries) {

        entries.forEach(function (entry) {

          if (entry.isIntersecting) {

            entry.target.classList.add("is-visible");

            observer.unobserve(entry.target);

          }

        });

      },

      { root: null, rootMargin: "-5% 0px -10% 0px", threshold: 0.08 }

    );



    reveals.forEach(function (el) {

      observer.observe(el);

    });

  }



  var form = document.getElementById("contact-form");

  if (form) {

    form.addEventListener("submit", function (e) {

      e.preventDefault();

      var naam = (form.querySelector('[name="naam"]') || {}).value || "";

      var email = (form.querySelector('[name="email"]') || {}).value || "";

      var bericht = (form.querySelector('[name="bericht"]') || {}).value || "";

      var subject = encodeURIComponent("Contact via website Sarment Maatwerk");

      var body = encodeURIComponent(

        "Naam: " + naam.trim() + "\nE-mail: " + email.trim() + "\n\n" + bericht.trim()

      );

      window.location.href = "mailto:info@sarmentmaatwerk.nl?subject=" + subject + "&body=" + body;

    });

  }

})();


