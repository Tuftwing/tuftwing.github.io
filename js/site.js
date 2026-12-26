// The page works without this file. It only turns the silent clips into quiet loops with a pause button.
(function () {
  "use strict";
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(prefers-reduced-data: reduce)").matches ||
    !!(navigator.connection && navigator.connection.saveData);
  var loops = [];
  document.querySelectorAll("[data-loop]").forEach(function (box) {
    var video = box.querySelector("video"), button = box.querySelector("button");
    var loop = { video: video, stopped: calm, seen: false };   // stopped = by the visitor, or because they asked for less movement
    function show() {
      var paused = video.paused;
      box.classList.toggle("paused", paused);
      button.setAttribute("aria-label", paused ? button.dataset.play : button.dataset.pause);
    }
    loop.update = function () {
      if (loop.seen && !loop.stopped) { video.play().catch(show); } else { video.pause(); }
      show();
    };
    video.removeAttribute("controls");
    video.muted = true;
    button.hidden = false;
    button.addEventListener("click", function () { loop.stopped = !video.paused; loop.seen = true; loop.update(); });
    video.addEventListener("play", show);
    video.addEventListener("pause", show);
    show();
    loops.push(loop);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) { loop.seen = entries[entries.length - 1].isIntersecting; loop.update(); }, { threshold: 0.35 }).observe(video);
    }
  });
  var films = document.querySelectorAll("video.film");   // only one thing with sound at a time
  addEventListener("resize", function () { films.forEach(function (film) { if (!film.getClientRects().length) { film.pause(); } }); });   // the trailer has a tall and a wide version
  films.forEach(function (film) {
    film.addEventListener("play", function () {
      loops.forEach(function (loop) { loop.video.pause(); });
      films.forEach(function (other) { if (other !== film) { other.pause(); } });
    });
  });
})();
