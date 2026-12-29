import "./contact.js";
import "./editorial.css";

const $ = (s) => document.querySelector(s),
  nav = $("nav"),
  btn = $("#menu");
function toggle(v) {
  nav.classList.toggle("open", v);
  btn.setAttribute("aria-expanded", v);
  btn.setAttribute("aria-label", v ? "Close navigation" : "Open navigation");
}
btn.onclick = () => toggle(!nav.classList.contains("open"));
nav.onclick = () => toggle(false);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    toggle(false);
    btn.focus();
  }
});
document.addEventListener("click", (e) => {
  if (!e.target.closest("header")) toggle(false);
});
const c = $("canvas"),
  g = c.getContext("2d"),
  { sin, cos, PI } = Math;
let x = 0,
  y = 0,
  t = 0;
function draw() {
  let w = c.clientWidth,
    h = c.clientHeight,
    d = Math.min(devicePixelRatio, 2);
  if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) {
    c.width = Math.round(w * d);
    c.height = Math.round(h * d);
  }
  g.setTransform(d, 0, 0, d, 0, 0);
  g.clearRect(0, 0, w, h);
  g.strokeStyle = "#b6432288";
  g.lineWidth = 0.85;
  for (let j = 0; j < 58; j++) {
    g.beginPath();
    for (let k = 0; k <= 400; k++) {
      let u = k / 400;
      g.lineTo(
        w * u,
        h *
          (0.5 +
            0.27 * sin(12 * u + t + x * 2 + j * 0.052) * sin(PI * u) +
            0.3 * (j / 58 - 0.5) * cos(9 * u + y)),
      );
    }
    g.stroke();
  }
}
c.onpointermove = (e) => {
  x = e.offsetX / c.clientWidth - 0.5;
  y = e.offsetY / c.clientHeight - 0.5;
  draw();
};
c.onpointerleave = () => {
  x = y = 0;
  draw();
};
onresize = draw;
draw();
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let timer;
function syncMotion() {
  clearInterval(timer);
  if (!reduced.matches && !document.hidden)
    timer = setInterval(() => {
      if (c.getBoundingClientRect().bottom > 0) {
        t += 0.018;
        draw();
      }
    }, 40);
}
syncMotion();
reduced.addEventListener("change", syncMotion);
document.addEventListener("visibilitychange", syncMotion);

let lines = "",
  nodes = "",
  seeds = "";
function dot(x, y, r, color) {
  return (
    '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + color + '"/>'
  );
}
function line(x, y, a, b, color) {
  return (
    '<path d="M' +
    x +
    " " +
    y +
    "L" +
    a +
    " " +
    b +
    '" stroke="' +
    color +
    '"/>'
  );
}
for (let j of [-1, 1]) {
  let prev = [],
    tone = j < 0 ? "#f5deb8" : "#ff8959";
  for (let [col, n] of [4, 8, 5, 1].entries()) {
    let next = [];
    for (let k = 0; k < n; k++) {
      let X = 60 + col * 83,
        Y = 195 + j * 88 + (k - (n - 1) / 2) * 17;
      for (let p of prev) lines += line(...p, X, Y, tone + "66");
      nodes += dot(X, Y, 4.8, tone);
      next.push([X, Y]);
    }
    prev = next;
  }
  lines +=
    line(309, 195 + j * 88, 360, 195 + j * 44, tone) +
    line(360, 195 + j * 44, 411, 195, "#f5deb8");
  if (j > 0)
    nodes +=
      dot(360, 239, 14, "#28231f") +
      line(354, 233, 366, 245, tone) +
      line(366, 233, 354, 245, tone);
}
$("#network").innerHTML =
  lines +
  nodes +
  dot(411, 195, 7, "#f5deb8") +
  line(418, 195, 480, 195, "#f5deb8") +
  dot(480, 195, 7, "#f5deb8") +
  '<g font-family="F4" font-size="13"><text x="36" y="40" fill="#f5deb8">RGB</text><text x="36" y="355" fill="#ff8959">THERMAL</text><text x="322" y="285" fill="#ff8959">DETACHED</text></g>';
for (let i = 0; i < 370; i++) {
  let a = i * 2.39996,
    r = 15 * Math.sqrt(i),
    X = 270 + r * cos(a),
    Y = 218 + r * sin(a);
  if (Y < 84 + 15 * sin(X / 64) || (Math.abs(X - 270) < 20 && Y < 288))
    continue;
  seeds +=
    '<g transform="translate(' +
    X +
    " " +
    Y +
    ") rotate(" +
    i * 137 +
    ')"><ellipse rx="6" ry="11" fill="' +
    ["#bc723e", "#c8844c", "#a15e2f", "#d49a5e"][i % 4] +
    '"/><path d="M0 -8 Q-3 0 0 8" stroke="#f3d2a7" fill="none"/></g>';
}
for (let r of [38, 67, 100, 140])
  seeds +=
    '<circle cx="270" cy="262" r="' +
    r +
    '" fill="none" stroke="#fff9dc" stroke-width="1.6"/>';
$("#grain").innerHTML =
  seeds +
  '<rect x="259" y="-5" width="22" height="280" rx="11" fill="#38271f"/><rect x="264" y="14" width="3" height="217" fill="#c7ae8f"/>' +
  dot(270, 262, 6, "#ff8446");

document.querySelector("#copy-email")?.addEventListener("click", async () => {
  const status = document.querySelector("#copy-status");
  try {
    await navigator.clipboard.writeText("templegideon001@gmail.com");
    status.textContent = "Email copied.";
  } catch {
    status.textContent = "Please select and copy the email address.";
  }
});
