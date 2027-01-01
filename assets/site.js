const routes = {
  // El título de "/" debe coincidir con el <title> del HTML: si no, el JS pisa
  // en la carga el que ve Google.
  "/": { view: "home", title: "Academia de pintura y dibujo en Getxo · VAMALA Estudio Creativo" },
  "/que-ofrecemos": { view: "que-ofrecemos", title: "Clases de pintura y dibujo en Getxo · VAMALA" },
  "/horarios-y-tarifas": { view: "horarios-y-tarifas", title: "Horarios y precios de las clases · VAMALA Getxo" },
  "/talleres-y-monograficos": { view: "talleres-y-monograficos", title: "Talleres y monográficos de pintura en Getxo · VAMALA" },
  "/quien-hay-detras": { view: "quien-hay-detras", title: "¿Quién hay detrás? · VAMALA" },
  "/el-estudio": { view: "el-estudio", title: "El estudio · VAMALA" },
  "/taller-a-medida": { view: "taller-a-medida", title: "Diseña tu taller a medida en Getxo · VAMALA" },
  "/taller-pastel": { view: "taller-pastel", title: "Taller de pastel: pinta una flor · VAMALA Getxo" },
  "/taller-halloween": { view: "taller-halloween", title: "Taller de Halloween · VAMALA" },
  "/taller-tarjetas-navidenas": { view: "taller-tarjetas-navidenas", title: "Taller de tarjetas navideñas · VAMALA" },
  "/taller-navidad": { view: "taller-navidad", title: "Taller de Navidad · VAMALA" },
  "/taller-mascota": { view: "taller-mascota", title: "Taller pinta a tu mascota en acuarela · VAMALA Getxo" },
  "/taller-pareja": { view: "taller-pareja", title: "Taller pinta en pareja en acuarela · VAMALA Getxo" },
  "/taller-pascua": { view: "taller-pascua", title: "Taller de Pascua para niños · VAMALA Getxo" },
  "/taller-primavera": { view: "taller-primavera", title: "Taller pinta una flor en acuarela · VAMALA Getxo" },
  "/regala-arte": { view: "regala-arte", title: "Tarjetas regalo · VAMALA Estudio Creativo" },
  "/encargo": { view: "encargo", title: "Quiero un encargo · VAMALA" },
  "/bodas": { view: "bodas", title: "Retratos en directo e invitaciones de boda · VAMALA" },
  "/encargo-formulario": { view: "encargo-formulario", title: "Cuéntame tu idea · VAMALA" },
  "/encargo-galeria": { view: "encargo-galeria", title: "Una pequeña muestra de mi galería · VAMALA" },
};

// Talleres que cambian solos a una hora: data-until desaparece, data-from aparece
// y data-past-from pasa a "ya impartido" (en blanco y negro, al final de la lista).
// Las fechas llevan su hora de Espana, asi que da igual donde este quien mira.
// Ventana con todos los talleres realizados: uno cada vez, con flechas para pasar.
function openPastModal(tiles) {
  let index = 0;
  const modal = document.createElement("div");
  modal.className = "past-modal";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-label", "Talleres realizados");
  modal.innerHTML = `
    <div class="past-modal__backdrop"></div>
    <div class="past-modal__panel">
      <button class="past-modal__close" type="button" aria-label="Cerrar">✕</button>
      <p class="eyebrow past-modal__title">Talleres realizados</p>
      <div class="past-modal__stage">
        <button class="past-modal__nav" type="button" aria-label="Anterior">←</button>
        <div class="past-modal__slide"></div>
        <button class="past-modal__nav" type="button" aria-label="Siguiente">→</button>
      </div>
      <p class="past-modal__count"></p>
    </div>`;
  const slide = modal.querySelector(".past-modal__slide");
  const count = modal.querySelector(".past-modal__count");
  const [prev, next] = modal.querySelectorAll(".past-modal__nav");

  function show(i) {
    index = (i + tiles.length) % tiles.length;
    const card = tiles[index].cloneNode(true);
    card.hidden = false;
    card.classList.remove("workshop-tile--more");
    card.querySelector(".past-more")?.remove();
    card.querySelectorAll("img[data-src]").forEach((img) => { img.src = img.dataset.src; });
    card.classList.add("is-visible");
    slide.replaceChildren(card);
    count.textContent = `${index + 1} / ${tiles.length}`;
  }

  function close() {
    modal.remove();
    document.body.classList.remove("menu-open");
    document.removeEventListener("keydown", onKey);
  }
  function onKey(event) {
    if (event.key === "Escape") close();
    if (event.key === "ArrowLeft") show(index - 1);
    if (event.key === "ArrowRight") show(index + 1);
  }

  prev.addEventListener("click", () => show(index - 1));
  next.addEventListener("click", () => show(index + 1));
  modal.querySelector(".past-modal__close").addEventListener("click", close);
  modal.querySelector(".past-modal__backdrop").addEventListener("click", close);
  document.addEventListener("keydown", onKey);

  document.body.appendChild(modal);
  document.body.classList.add("menu-open");
  show(0);
  next.focus();
}

(function applyWorkshopSchedule() {
  const now = Date.now();
  // Con ?ver-nuevos en la direccion se ve ya como quedara, para revisarlo antes.
  const preview = new URLSearchParams(window.location.search).has("ver-nuevos");
  const reached = (value) => preview || now >= Date.parse(value);
  document.querySelectorAll("[data-until]").forEach((el) => { if (reached(el.dataset.until)) el.remove(); });
  document.querySelectorAll("[data-from]").forEach((el) => {
    if (reached(el.dataset.from)) el.hidden = false;
    else el.remove();
  });

  // Talleres con fecha (data-date): al acabar ese dia, en la portada desaparecen
  // y en la lista pasan a "Realizado", en blanco y negro, al final.
  const isPast = (date) => now > Date.parse(`${date}T23:59:59+01:00`);
  document.querySelectorAll(".upcoming [data-date]").forEach((el) => { if (isPast(el.dataset.date)) el.remove(); });

  const list = document.querySelector('[data-view="talleres-y-monograficos"] .workshop-tiles');
  if (!list) return;
  list.querySelectorAll("a.workshop-tile[data-date]").forEach((el) => {
    if (!isPast(el.dataset.date)) return;
    const past = document.createElement("div");
    past.className = "workshop-tile workshop-tile--sold";
    past.setAttribute("data-reveal", "");
    past.dataset.date = el.dataset.date;
    past.innerHTML = el.innerHTML;
    past.querySelector(".spots-left")?.remove();
    past.querySelector(".workshop-tile__media")?.insertAdjacentHTML("beforeend", '<span class="workshop-tile__badge">Realizado</span>');
    const meta = past.querySelector(".workshop-tile__meta");
    if (meta) meta.textContent = meta.textContent.split("·")[0].trim();
    el.replaceWith(past);
  });

  // Los realizados, del mas reciente al mas antiguo. En la lista solo se ve la
  // foto del ultimo, con "Ver mas talleres realizados" encima; al pulsarlo se
  // abre la ventana con todos.
  const done = [...list.querySelectorAll(".workshop-tile--sold[data-date]")]
    .sort((a, b) => b.dataset.date.localeCompare(a.dataset.date));
  done.forEach((el) => list.appendChild(el));
  if (done.length) {
    done.slice(1).forEach((el) => { el.hidden = true; });
    const cover = done[0];
    cover.classList.add("workshop-tile--more");
    const more = document.createElement("button");
    more.type = "button";
    more.className = "past-more";
    more.textContent = "Ver más talleres realizados";
    more.addEventListener("click", () => openPastModal(done));
    cover.querySelector(".workshop-tile__media")?.appendChild(more);
  }
})();

const menuButton = document.querySelector("[data-menu-toggle]");
const menuPanel = document.querySelector("[data-menu-panel]");
const header = document.querySelector("[data-header]");
const views = [...document.querySelectorAll("[data-view]")];
let lastFocusedElement = null;

function currentPath() {
  const hash = window.location.hash.slice(1).split("?")[0];
  return routes[hash] ? hash : "/";
}

function closeMenu({ restoreFocus = false } = {}) {
  if (menuPanel.hidden) return;
  menuButton.setAttribute("aria-expanded", "false");
  menuPanel.hidden = true;
  document.body.classList.remove("menu-open");
  header.classList.remove("menu-is-open");
  if (restoreFocus && lastFocusedElement) lastFocusedElement.focus();
}

function openMenu() {
  lastFocusedElement = document.activeElement;
  menuButton.setAttribute("aria-expanded", "true");
  menuPanel.hidden = false;
  document.body.classList.add("menu-open");
  header.classList.add("menu-is-open");
  const firstLink = menuPanel.querySelector("a");
  window.requestAnimationFrame(() => firstLink?.focus());
}

function setupRevealAnimations(scope = document) {
  const items = [...scope.querySelectorAll("[data-reveal]")];
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12 }
  );

  items.forEach((item, index) => {
    item.classList.remove("is-visible");
    item.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
    observer.observe(item);
  });
}

// Las letras de la portada aparecen despacio, una tras otra. A diferencia del
// resto, se apagan al salir de la pantalla para volver a aparecer al subir o bajar.
function setupHeroLines() {
  const lines = [...document.querySelectorAll("[data-hero-line]")];
  if (!lines.length) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    lines.forEach((line) => line.classList.add("is-visible"));
    return;
  }
  lines.forEach((line, index) => { line.style.transitionDelay = `${index * 220}ms`; });
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => entry.target.classList.toggle("is-visible", entry.isIntersecting));
    },
    { threshold: 0.2 }
  );
  lines.forEach((line) => observer.observe(line));
}
setupHeroLines();

// Las vistas ocultas llevan data-src en lugar de src: así la portada no arrastra
// las imágenes de las demás. loading="lazy" no vale aquí, porque el navegador lo
// ignora cuando el elemento está dentro de un contenedor oculto.
function loadViewImages(view) {
  view?.querySelectorAll("img[data-src]").forEach((image) => {
    image.src = image.dataset.src;
    delete image.dataset.src;
  });
}

function renderRoute({ preserveScroll = false } = {}) {
  const path = currentPath();
  const route = routes[path];

  views.forEach((view) => {
    view.hidden = view.dataset.view !== route.view;
  });

  document.title = route.title;
  // En la portada la cabecera se vuelve transparente arriba, sobre la foto.
  document.body.classList.toggle("is-home", route.view === "home");
  document.querySelectorAll("[data-route-link]").forEach((link) => {
    const isCurrent = link.getAttribute("href") === `#${path}`;
    if (isCurrent) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });

  closeMenu();
  if (!preserveScroll) {
    const [, hashQuery] = window.location.hash.split("?");
    const scrollTargetId = hashQuery ? new URLSearchParams(hashQuery).get("scrollTo") : null;
    const scrollTarget = scrollTargetId ? document.getElementById(scrollTargetId) : null;
    if (scrollTarget) scrollTarget.scrollIntoView({ behavior: "instant" });
    else window.scrollTo({ top: 0, behavior: "instant" });
  }
  const activeView = document.querySelector(`[data-view="${route.view}"]`);
  loadViewImages(activeView);
  setupRevealAnimations(activeView);
}

menuButton.addEventListener("click", () => {
  if (menuPanel.hidden) openMenu();
  else closeMenu({ restoreFocus: true });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu({ restoreFocus: true });
});

menuPanel.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMenu();
});

document.addEventListener("click", (event) => {
  const scrollButton = event.target.closest("[data-scroll-to]");
  if (scrollButton) {
    document.getElementById(scrollButton.dataset.scrollTo)?.scrollIntoView({ behavior: "smooth" });
  }

  const reservationLink = event.target.closest("[data-reserve-link]");
  if (reservationLink) {
    event.preventDefault();
    document.getElementById("reserva")?.scrollIntoView({ behavior: "smooth" });
  }
});

window.addEventListener("hashchange", () => renderRoute());

// El dibujo de arriba y el nombre del pie llevan a la portada. Si ya estás en
// ella, el enlace no cambia la direccion y no pasaria nada: sube arriba del todo.
document.querySelectorAll(".brand").forEach((link) => {
  link.addEventListener("click", (event) => {
    if (currentPath() !== "/") return;
    event.preventDefault();
    closeMenu();
    if (window.location.hash !== "#/") history.replaceState(null, "", "#/");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});
window.addEventListener("scroll", () => header.classList.toggle("is-scrolled", window.scrollY > 18), { passive: true });

document.querySelectorAll("[data-year]").forEach((item) => { item.textContent = new Date().getFullYear(); });
renderRoute({ preserveScroll: true });

const CALENDAR_CLOSED_RANGES = [
  ["2026-10-12", "2026-10-12"], // Pilar (el sábado y el domingo ya cierran solos)
  // Navidad: el 28 y 29 de diciembre y el 4 y 5 de enero hay clase.
  ["2026-12-24", "2026-12-27"],
  ["2026-12-30", "2027-01-03"],
  ["2027-01-06", "2027-01-06"],
  ["2027-03-22", "2027-03-28"], // Semana Santa: el lunes 29 hay clase
];
// Cada taller lleva su nombre y su ficha: el calendario no solo marca el día,
// también dice de qué taller se trata y enlaza con toda la información.
const CALENDAR_WORKSHOPS = [
  { date: "2026-10-31", name: "Taller especial de Halloween", time: "10:00 – 13:00", path: "#/taller-halloween" },
  { date: "2026-11-21", name: "Pinta una flor a pastel", time: "10:00 – 14:00", path: "#/taller-pastel" },
  { date: "2026-12-12", name: "Tarjetas navideñas en acuarela", time: "10:00 – 13:00", path: "#/taller-tarjetas-navidenas" },
  { date: "2026-12-19", name: "Taller de Navidad", time: "10:00 – 12:00", path: "#/taller-navidad" },
  { date: "2027-01-23", name: "Pinta a tu mascota", time: "10:00 – 13:00", path: "#/taller-mascota" },
  { date: "2027-02-13", name: "Pinta en pareja", time: "10:00 – 13:00", path: "#/taller-pareja" },
  { date: "2027-03-13", name: "Taller de Pascua", time: "10:00 – 12:00", path: "#/taller-pascua" },
  { date: "2027-04-10", name: "Pinta una flor en acuarela", time: "10:00 – 13:00", path: "#/taller-primavera" },
];
const CALENDAR_MONTH_NAMES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const CALENDAR_WEEKDAYS = ["L", "M", "X", "J", "V", "S", "D"];
const CALENDAR_START = { year: 2026, month: 8 };
const CALENDAR_MONTH_COUNT = 11;

// Un mismo calendario sirve para la ventana de "Consulta el calendario" y para el
// que se ve directamente en la portada. Los dos empiezan en el mes en curso.
const pad = (n) => String(n).padStart(2, "0");
const toISO = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
// Los findes no se marcan: se sobreentiende que no hay clase. Solo se señalan
// los cierres excepcionales (festivos y vacaciones).
// Los sabados y domingos no se marcan nunca como cerrados, aunque caigan en
// unas vacaciones: ya se sobreentiende que no hay clase.
const isWeekend = (iso) => [0, 6].includes(new Date(`${iso}T12:00:00`).getDay());
const isClosedDay = (iso) => !isWeekend(iso) && CALENDAR_CLOSED_RANGES.some(([start, end]) => iso >= start && iso <= end);
const workshopOn = (iso) => CALENDAR_WORKSHOPS.find((workshop) => workshop.date === iso);

// Cuantos meses van desde el primero del calendario hasta hoy, sin salirse de el.
function todayCalendarCursor() {
  const today = new Date();
  const months = (today.getFullYear() - CALENDAR_START.year) * 12 + (today.getMonth() - CALENDAR_START.month);
  return Math.min(Math.max(months, 0), CALENDAR_MONTH_COUNT - 1);
}

// En la portada, el calendario enseña tres meses seguidos en el ordenador y uno
// en el movil. La ventana de "Consulta el calendario" siempre enseña uno.
const wideScreen = window.matchMedia("(min-width: 821px)");

function setupCalendar(root, { onEventClick } = {}) {
  const months = root.querySelector("[data-calendar-months]");
  const singleGrid = root.querySelector("[data-calendar-grid]");
  const singleTitle = root.querySelector("[data-calendar-title]");
  const prev = root.querySelector("[data-calendar-prev]");
  const next = root.querySelector("[data-calendar-next]");
  const events = root.querySelector("[data-calendar-events]");
  let cursor = todayCalendarCursor();

  const visibleCount = () => (months && wideScreen.matches ? 3 : 1);
  const maxCursor = () => Math.max(0, CALENDAR_MONTH_COUNT - visibleCount());

  function dateAt(offset) {
    const total = CALENDAR_START.month + cursor + offset;
    return { year: CALENDAR_START.year + Math.floor(total / 12), month: total % 12 };
  }

  function renderMonth(grid, title, year, month) {
    const todayISO = toISO(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
    title.textContent = `${CALENDAR_MONTH_NAMES[month].charAt(0).toUpperCase()}${CALENDAR_MONTH_NAMES[month].slice(1)} ${year}`;
    grid.innerHTML = "";

    CALENDAR_WEEKDAYS.forEach((label) => {
      const cell = document.createElement("span");
      cell.className = "calendar-grid__weekday";
      cell.textContent = label;
      grid.appendChild(cell);
    });

    const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstWeekday; i++) {
      grid.appendChild(document.createElement("span"));
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const iso = toISO(year, month, d);
      const cell = document.createElement("span");
      cell.className = "calendar-grid__day";
      const workshop = workshopOn(iso);
      // El taller manda: es el único motivo por el que se abre en fin de semana.
      if (workshop) {
        cell.classList.add("calendar-grid__day--workshop");
        cell.title = workshop.name;
      } else if (isClosedDay(iso)) {
        cell.classList.add("calendar-grid__day--closed");
      }
      if (iso === todayISO) cell.classList.add("calendar-grid__day--today");
      cell.textContent = d;
      grid.appendChild(cell);
    }
  }

  // Lista de talleres de los meses indicados, dentro de "target".
  function renderEvents(target, shown) {
    if (!target) return;
    const prefixes = shown.map(({ year, month }) => `${year}-${pad(month + 1)}-`);
    const workshops = CALENDAR_WORKSHOPS.filter((workshop) => prefixes.some((prefix) => workshop.date.startsWith(prefix)));
    target.innerHTML = "";
    target.hidden = workshops.length === 0;

    workshops.forEach((workshop) => {
      const [, , d] = workshop.date.split("-").map(Number);
      const day = d;
      const link = document.createElement("a");
      link.className = "calendar-events__item";
      link.href = workshop.path;
      link.innerHTML = `<span class="calendar-events__day">${day}</span><span class="calendar-events__body"><strong>${workshop.name}</strong><span>${workshop.time} · Más información</span></span>`;
      if (onEventClick) link.addEventListener("click", onEventClick);
      target.appendChild(link);
    });
  }

  function render() {
    cursor = Math.min(cursor, maxCursor());
    const shown = Array.from({ length: visibleCount() }, (_, i) => dateAt(i));

    if (months) {
      months.innerHTML = "";
      shown.forEach(({ year, month }) => {
        const block = document.createElement("div");
        block.className = "calendar-month";
        const title = document.createElement("h3");
        title.className = "calendar-modal__month";
        const grid = document.createElement("div");
        grid.className = "calendar-grid";
        // Los talleres de cada mes, justo debajo de su mes.
        const monthEvents = document.createElement("div");
        monthEvents.className = "calendar-events";
        block.append(title, grid, monthEvents);
        months.appendChild(block);
        renderMonth(grid, title, year, month);
        renderEvents(monthEvents, [{ year, month }]);
      });
      if (events) events.hidden = true;
    } else {
      renderMonth(singleGrid, singleTitle, shown[0].year, shown[0].month);
      renderEvents(events, shown);
    }

    prev.disabled = cursor <= 0;
    next.disabled = cursor >= maxCursor();
  }

  prev.addEventListener("click", () => {
    if (cursor > 0) { cursor -= 1; render(); }
  });
  next.addEventListener("click", () => {
    if (cursor < maxCursor()) { cursor += 1; render(); }
  });
  if (months) wideScreen.addEventListener("change", render);

  return {
    showToday() { cursor = todayCalendarCursor(); render(); },
  };
}

const calendarModal = document.querySelector("[data-calendar-modal]");
const calendarToggleButtons = document.querySelectorAll("[data-calendar-toggle]");

if (calendarModal && calendarToggleButtons.length) {
  const calendarPanel = calendarModal.querySelector(".calendar-modal__panel");
  let calendarLastFocused = null;

  function closeCalendar() {
    if (calendarModal.hidden) return;
    calendarModal.hidden = true;
    document.body.classList.remove("menu-open");
    calendarLastFocused?.focus();
  }

  const modalCalendar = setupCalendar(calendarModal, { onEventClick: closeCalendar });

  function openCalendar() {
    calendarLastFocused = document.activeElement;
    modalCalendar.showToday();
    calendarModal.hidden = false;
    document.body.classList.add("menu-open");
    window.requestAnimationFrame(() => calendarModal.querySelector(".calendar-modal__close")?.focus());
  }

  calendarToggleButtons.forEach((button) => button.addEventListener("click", openCalendar));

  calendarModal.addEventListener("click", (event) => {
    if (event.target.closest("[data-calendar-close]")) closeCalendar();
  });

  calendarPanel.addEventListener("click", (event) => event.stopPropagation());

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeCalendar();
  });

  window.addEventListener("hashchange", closeCalendar);
}

// El calendario fijo de la portada, debajo de los proximos talleres.
document.querySelectorAll("[data-calendar-inline]").forEach((root) => setupCalendar(root).showToday());

const commissionForm = document.querySelector("[data-commission-form]");

if (commissionForm) {
  commissionForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(commissionForm);
    const lines = [
      "Hola Valeria, quiero hacerte un encargo:",
      `¿Qué te gustaría crear? ${data.get("tipo") || "-"}`,
      `Presupuesto: ${data.get("presupuesto") || "-"}`,
      `Idea: ${data.get("idea") || "-"}`,
      `¿Cuándo lo necesita? ${data.get("fecha") || "-"}`,
      `Nombre: ${data.get("nombre") || "-"}`,
    ];
    const message = encodeURIComponent(lines.join("\n"));
    window.open(`https://wa.me/34649599775?text=${message}`, "_blank", "noreferrer");
  });
}

const PROCESS_IMAGES = [
  { file: "proceso-02", alt: "Ilustración a tinta de una cebolla dentro de un recuadro dibujado a mano" },
  { file: "proceso-03", alt: "Una mano dibujando a tinta una berenjena en miniatura" },
  { file: "proceso-04", alt: "Ilustración a tinta de un pez león sobre papel de acuarela" },
  { file: "proceso-06", alt: "Acuarela en blanco y negro de un árbol retorcido" },
  { file: "proceso-09", alt: "Detalle de la acuarela de la surfista y el perro corriendo por la orilla" },
  { file: "proceso-12", alt: "Detalle de un cuadro de golf con dos jugadores y sus sombras" },
  { file: "proceso-13", alt: "Detalle de un cuadro de golf con jugadores alrededor de la bandera" },
  { file: "proceso-14", alt: "Ilustración de un pez sobre una lámina de papel negro" },
  { file: "proceso-15", alt: "Cuadro enmarcado de un perro salchicha sobre un caballete" },
  { file: "proceso-17", alt: "Acuarela de un árbol recortado contra un cielo al atardecer" },
  { file: "proceso-18", alt: "Acuarela de una polilla sobre papel blanco" },
  { file: "proceso-19", alt: "Dos peces pintados sobre una pieza redonda de madera" },
  { file: "proceso-22", alt: "Ilustración de un árbol sobre papel, en una mesa de madera" },
  { file: "proceso-23", alt: "Acuarela de una tienda de campaña al pie de una montaña" },
  { file: "proceso-25", alt: "Ilustración de un tucán en un marco antiguo tallado" },
  { file: "proceso-26", alt: "Dos láminas impresas sobre una superficie oscura" },
  { file: "proceso-27", alt: "Acuarela de una montaña nevada" },
  { file: "proceso-28", alt: "Una mano dando pinceladas a una acuarela de montañas" },
  { file: "proceso-29", alt: "Acuarela de las olas rompiendo contra unas rocas" },
  { file: "proceso-30", alt: "Tres ilustraciones de peces sobre una lámina en el suelo" },
  { file: "proceso-32", alt: "Retrato en acuarela de un perro, enmarcado" },
  { file: "proceso-33", alt: "Dos hojas secas pintadas junto a una paleta de color" },
  { file: "proceso-34", alt: "Acuarela de unos patos sobre el agua" },
  { file: "proceso-35", alt: "Paisaje en sepia con caballos cruzando la orilla" },
  { file: "proceso-37", alt: "Flor blanca pintada sobre un fondo verde" },
  { file: "proceso-38", alt: "Lámina con una flor blanca sobre una mesa de madera" },
  { file: "proceso-39", alt: "Acuarela de una margarita con un insecto posado" },
  { file: "proceso-40", alt: "Acuarela de unas montañas nevadas" },
  { file: "proceso-41", alt: "Acuarela de un paisaje de marismas con casas al fondo" },
];

const filmstripTrack = document.querySelector("[data-filmstrip-track]");

if (filmstripTrack) {
  const buildSlide = (image, duplicated) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "zoom-trigger";
    // La segunda vuelta es decorativa: se oculta a lectores de pantalla y al tabulador.
    if (duplicated) {
      button.setAttribute("aria-hidden", "true");
      button.tabIndex = -1;
    } else {
      button.setAttribute("aria-label", `Ver más grande: ${image.alt.toLowerCase()}`);
    }
    const img = document.createElement("img");
    // Aplazada igual que el resto: la cinta solo se ve dentro de la galería.
    img.dataset.src = `assets/images/proceso/${image.file}-min.jpg`;
    img.dataset.full = `assets/images/proceso/${image.file}.jpg`;
    img.alt = duplicated ? "" : image.alt;
    img.loading = "lazy";
    img.decoding = "async";
    button.appendChild(img);
    return button;
  };

  [false, true].forEach((duplicated) => {
    PROCESS_IMAGES.forEach((image) => filmstripTrack.appendChild(buildSlide(image, duplicated)));
  });

  // La cinta se monta después del primer renderRoute: si se ha entrado directo a
  // la galería, hay que cargarla ahora porque ya no habrá otro cambio de ruta.
  const filmstripView = filmstripTrack.closest("[data-view]");
  if (filmstripView && !filmstripView.hidden) loadViewImages(filmstripView);
}

const lightbox = document.querySelector("[data-lightbox]");

if (lightbox) {
  const lightboxImage = lightbox.querySelector("[data-lightbox-image]");
  const lightboxCounter = lightbox.querySelector("[data-lightbox-counter]");
  let lightboxItems = [];
  let lightboxIndex = 0;
  let lightboxLastFocused = null;

  function showLightboxImage(index) {
    const total = lightboxItems.length;
    if (!total) return;
    lightboxIndex = (index + total) % total;
    const image = lightboxItems[lightboxIndex];
    // En el carrusel la miniatura es sólo la vista previa: aquí se pide la grande.
    lightboxImage.src = image.dataset.full || image.currentSrc || image.src;
    lightboxImage.alt = image.alt;
    lightboxCounter.textContent = `${lightboxIndex + 1} / ${total}`;
    lightbox.querySelectorAll("[data-lightbox-prev], [data-lightbox-next]").forEach((button) => {
      button.hidden = total < 2;
    });
  }

  function openLightbox(trigger) {
    const group = trigger.closest("[data-zoom-group]");
    const groupName = group?.dataset.zoomGroup;
    // Las flechas recorren todas las fotos del mismo grupo, aunque estén en rejillas distintas.
    const scope = groupName
      ? [...document.querySelectorAll(`[data-zoom-group="${groupName}"]`)]
      : [group].filter(Boolean);
    lightboxItems = scope
      .flatMap((container) => [...container.querySelectorAll(".zoom-trigger")])
      .filter((button) => button.getAttribute("aria-hidden") !== "true")
      .map((button) => button.querySelector("img"));

    const clicked = trigger.querySelector("img");
    const start = lightboxItems.indexOf(clicked);
    lightboxLastFocused = trigger;
    showLightboxImage(start < 0 ? 0 : start);
    lightbox.hidden = false;
    document.body.classList.add("menu-open");
    window.requestAnimationFrame(() => lightbox.querySelector(".lightbox__close")?.focus());
  }

  function closeLightbox() {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove("menu-open");
    lightboxLastFocused?.focus();
  }

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest(".zoom-trigger");
    if (trigger) openLightbox(trigger);
  });

  lightbox.addEventListener("click", (event) => {
    if (event.target.closest("[data-lightbox-close]")) closeLightbox();
    else if (event.target.closest("[data-lightbox-prev]")) showLightboxImage(lightboxIndex - 1);
    else if (event.target.closest("[data-lightbox-next]")) showLightboxImage(lightboxIndex + 1);
  });

  document.addEventListener("keydown", (event) => {
    if (lightbox.hidden) return;
    if (event.key === "Escape") closeLightbox();
    else if (event.key === "ArrowLeft") showLightboxImage(lightboxIndex - 1);
    else if (event.key === "ArrowRight") showLightboxImage(lightboxIndex + 1);
  });

  // Deslizar con el dedo para pasar de foto en el móvil.
  let touchStartX = null;
  lightbox.addEventListener("touchstart", (event) => { touchStartX = event.changedTouches[0].clientX; }, { passive: true });
  lightbox.addEventListener("touchend", (event) => {
    if (touchStartX === null) return;
    const distance = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(distance) > 45) showLightboxImage(lightboxIndex + (distance < 0 ? 1 : -1));
    touchStartX = null;
  }, { passive: true });

  window.addEventListener("hashchange", closeLightbox);
}
