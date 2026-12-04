/* Shared behaviour for the new sub-pages (header, mobile menu, reveal, footer year).
   Deliberately separate from script.js, which only works on index.html. */
(function () {
  var hd = document.getElementById("top"), mn = document.getElementById("menu"), bg = document.getElementById("bg");
  if (bg && mn && hd) {
    bg.onclick = function () {
      var o = mn.classList.toggle("on");
      hd.classList.toggle("open", o);
      bg.setAttribute("aria-expanded", o);
    };
    mn.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { mn.classList.remove("on"); hd.classList.remove("open"); });
    });
  }
  var yr = document.getElementById("yr");
  if (yr) yr.textContent = new Date().getFullYear();

  // Fade-in on scroll. Call window.revealAll() after injecting new .rv elements.
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.1 }) : null;
  window.revealAll = function () {
    document.querySelectorAll(".rv:not(.in)").forEach(function (el) { io ? io.observe(el) : el.classList.add("in"); });
  };
  window.revealAll();
})();
