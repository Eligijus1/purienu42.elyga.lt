/* Purienų 42: meniu, šviesus ir tamsus vaizdas, nuotraukų peržiūra, 3D maketo užkrovimas.
   Be šio failo tinklapis veikia: meniu rodomas visas, nuotraukos atsidaro kaip paprastos nuorodos. */
(function () {
  "use strict";
  var root = document.documentElement;
  var dark = window.matchMedia("(prefers-color-scheme: dark)");

  function currentTheme() {
    return root.dataset.theme || (dark.matches ? "dark" : "light");
  }
  function announce() {
    document.dispatchEvent(new CustomEvent("tema", { detail: currentTheme() }));
  }

  // Šviesus ir tamsus vaizdas
  var themeBtn = document.querySelector(".theme");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("tema", next); } catch (e) { /* privatus režimas */ }
      announce();
    });
  }
  if (dark.addEventListener) dark.addEventListener("change", announce);

  // Meniu siaurame ekrane
  var menuBtn = document.querySelector(".top__menu");
  var nav = document.getElementById("meniu");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // Nuotraukų peržiūra per visą ekraną
  var links = Array.prototype.slice.call(document.querySelectorAll("a.zoom"));
  if (links.length && window.HTMLDialogElement) {
    var dlg = document.createElement("dialog");
    dlg.className = "lb";
    dlg.setAttribute("aria-label", "Nuotraukos peržiūra");
    dlg.innerHTML =
      '<img alt="">' +
      '<div class="lb__bar"><p class="lb__cap"></p><div class="lb__btns">' +
      '<button type="button" data-step="-1" aria-label="Ankstesnė nuotrauka">←</button>' +
      '<button type="button" data-step="1" aria-label="Kita nuotrauka">→</button>' +
      '<button type="button" data-close>Uždaryti</button></div></div>';
    document.body.appendChild(dlg);
    var big = dlg.querySelector("img");
    var cap = dlg.querySelector(".lb__cap");
    var index = 0;

    var show = function (i) {
      index = (i + links.length) % links.length;
      var a = links[index];
      var small = a.querySelector("img");
      big.src = a.href;
      big.alt = small ? small.alt : "";
      cap.textContent = (a.dataset.caption || (small && small.alt) || "") + "  (" + (index + 1) + " iš " + links.length + ")";
    };
    links.forEach(function (a, i) {
      a.addEventListener("click", function (ev) {
        if (ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
        ev.preventDefault();
        show(i);
        dlg.showModal();
      });
    });
    dlg.addEventListener("click", function (ev) {
      var t = ev.target;
      if (t === dlg || t === big || t.hasAttribute("data-close")) dlg.close();
      else if (t.dataset.step) show(index + Number(t.dataset.step));
    });
    dlg.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowLeft") show(index - 1);
      if (ev.key === "ArrowRight") show(index + 1);
    });
  }

  // 3D maketas užkraunamas tik tada, kai priartėja prie ekrano.
  var stage = document.querySelector("[data-maketas]");
  if (stage && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      import("./namas3d.js?v=2").then(function (m) {
        m.start(stage, currentTheme);
      }).catch(function (err) {
        console.warn("3D maketas neužkrautas, lieka nuotrauka.", err);
      });
    }, { rootMargin: "300px" });
    io.observe(stage);
  }
})();
