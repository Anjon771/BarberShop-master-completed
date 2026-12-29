document.documentElement.classList.add("js");
const $ = (id) => document.getElementById(id);

// Change services and prices here.
const services = [
  { name: "Haircut", price: 18, mins: 30, img: "pic-1.jpg", text: "Scissor or clipper cut, finished with a neck tidy." },
  { name: "Beard trim", price: 12, mins: 20, img: "pic-2.jpg", text: "Shaped by hand with clean razor lines." },
  { name: "Hair styling", price: 15, mins: 20, img: "pic-3.jpg", text: "Blow-dry and product, ready for the evening." },
  { name: "Wash and massage", price: 10, mins: 15, img: "pic-4.jpg", text: "A slow wash at the basin with a scalp massage." },
];
// Opening hours: weekdays 9 to 21, weekends 8 to 23.
const hoursFor = (d) => ([0, 6].includes(d.getDay()) ? [8, 23] : [9, 21]);
const clock = (m) => `${((Math.floor(m / 60) + 11) % 12) + 1}:${String(m % 60).padStart(2, "0")}${m < 720 ? "am" : "pm"}`;
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

// Menu
const menu = document.querySelector(".menu"), nav = $("nav");
const setMenu = (on) => { nav.classList.toggle("on", on); menu.setAttribute("aria-expanded", on); menu.textContent = on ? "Close" : "Menu"; };
menu.onclick = () => setMenu(!nav.classList.contains("on"));
nav.onclick = (e) => { if (e.target.closest("a")) setMenu(false); };

// Open now?
const now = new Date(), [o, c] = hoursFor(now), h = now.getHours();
$("openNow").textContent = h >= o && h < c ? `Open now, until ${clock(c * 60)}` : h < o ? `Closed now, opens at ${clock(o * 60)}` : "Closed now, opens again tomorrow morning";

// Price list
services.forEach((s, i) => {
  const li = document.createElement("li");
  li.innerHTML = `<button type="button"><img src="img/${s.img}" alt="" width="420" height="280" loading="lazy"><span><strong>${s.name}</strong>${s.text} ${s.mins} minutes.</span><span class="p">$${s.price}</span></button>`;
  li.firstChild.onclick = () => { $("service").value = i; slots(); $("book").scrollIntoView(); $("service").focus({ preventScroll: true }); };
  $("board").append(li);
  $("service").add(new Option(`${s.name}, $${s.price}`, i));
});

// Booking
const date = $("date"), last = new Date(); last.setDate(last.getDate() + 30);
date.min = iso(now); date.max = iso(last);
const first = new Date(); first.setDate(first.getDate() + 1); date.value = iso(first);

function slots() {
  const box = $("slots"), keep = box.querySelector("input:checked")?.value;
  box.textContent = "";
  if (!date.value || date.value < date.min || date.value > date.max) { box.textContent = "Choose a day in the next 30 days."; return; }
  const [a, b] = hoursFor(parse(date.value)), len = services[$("service").value].mins, n = new Date();
  const from = date.value === iso(n) ? n.getHours() * 60 + n.getMinutes() : 0;
  for (let m = a * 60; m + len <= b * 60; m += 30) {
    if (m <= from) continue;
    const l = document.createElement("label");
    l.innerHTML = `<input type="radio" name="time" value="${m}"><span>${clock(m)}</span>`;
    if (String(m) === keep) l.firstChild.checked = true;
    box.append(l);
  }
  if (!box.children.length) box.textContent = "No times left today. Choose another day.";
}
date.onchange = $("service").onchange = slots; slots();

$("form").onsubmit = (e) => {
  e.preventDefault();
  const t = document.querySelector("[name=time]:checked"), name = $("name").value.trim();
  $("err").textContent = !t ? "Choose a day and a time." : !name ? "Enter your name." : "";
  if (!t || !name) return;
  const s = services[$("service").value], k = $("ticket");
  k.innerHTML = `<h3></h3><p></p><p>Demo website: this booking was not sent to a real shop.</p><button class="btn" type="button">Make another booking</button>`;
  k.children[0].textContent = `See you soon, ${name}`;
  k.children[1].textContent = `${s.name}, $${s.price}. ${parse(date.value).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })} at ${clock(+t.value)}.`;
  k.lastChild.onclick = () => { k.hidden = true; $("form").hidden = false; $("service").focus(); };
  $("form").hidden = true; k.hidden = false; k.focus();
};
