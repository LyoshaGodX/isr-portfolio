const titles = {
  home: "О дизайн-макете",
  projects: "Мои проекты",
  project: "Карточка проекта",
  tasks: "Этапы и задачи",
  checkpoint: "Контрольная точка",
  teacher: "Панель преподавателя",
  create: "Создание проекта"
};

function currentRoute() {
  const route = location.hash.replace("#", "");
  return titles[route] ? route : "home";
}

function renderRoute() {
  const route = currentRoute();
  document.querySelectorAll(".screen").forEach(el => el.classList.toggle("active", el.dataset.screen === route));
  document.querySelectorAll("[data-route]").forEach(el => {
    const isActive = el.dataset.route === route;
    el.classList.toggle("active", isActive);
    if (isActive) el.setAttribute("aria-current", "page");
    else el.removeAttribute("aria-current");
  });
  document.getElementById("pageTitle").textContent = titles[route];
  document.title = `${titles[route]} — Проектная мастерская`;
  window.scrollTo({ top: 0, behavior: "instant" });
  closeSidebar();
}

function go(route) {
  location.hash = route;
}

document.querySelectorAll("[data-go]").forEach(btn => {
  btn.addEventListener("click", () => go(btn.dataset.go));
});

window.addEventListener("hashchange", renderRoute);
window.addEventListener("DOMContentLoaded", renderRoute);

const sidebar = document.getElementById("sidebar");
const backdrop = document.getElementById("sidebarBackdrop");
const sidebarToggle = document.getElementById("sidebarToggle");
sidebarToggle.addEventListener("click", () => {
  const isOpen = sidebar.classList.toggle("open");
  backdrop.classList.toggle("show", isOpen);
  sidebarToggle.setAttribute("aria-expanded", String(isOpen));
  sidebarToggle.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
});
backdrop.addEventListener("click", closeSidebar);
document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeSidebar();
});

function closeSidebar() {
  sidebar.classList.remove("open");
  backdrop.classList.remove("show");
  sidebarToggle.setAttribute("aria-expanded", "false");
  sidebarToggle.setAttribute("aria-label", "Открыть меню");
}

const search = document.getElementById("projectSearch");
const filters = document.querySelectorAll(".project-filter");
let activeFilter = "all";

function filterProjects() {
  const term = (search?.value || "").trim().toLowerCase();
  let visibleCount = 0;
  document.querySelectorAll("#projectGrid .project-card").forEach(card => {
    const titleMatch = card.dataset.title.toLowerCase().includes(term);
    const statusMatch = activeFilter === "all" || card.dataset.status === activeFilter;
    const isVisible = titleMatch && statusMatch;
    card.hidden = !isVisible;
    if (isVisible) visibleCount += 1;
  });
  document.getElementById("projectEmpty").hidden = visibleCount !== 0;
}

if (search) search.addEventListener("input", filterProjects);
filters.forEach(btn => {
  btn.addEventListener("click", () => {
    filters.forEach(b => {
      b.classList.remove("active");
      b.setAttribute("aria-pressed", "false");
    });
    btn.classList.add("active");
    btn.setAttribute("aria-pressed", "true");
    activeFilter = btn.dataset.filter;
    filterProjects();
  });
});

const toastEl = document.getElementById("appToast");
const toast = new bootstrap.Toast(toastEl, { delay: 2600 });

function showToast(message) {
  document.getElementById("toastText").textContent = message;
  toast.show();
}

document.querySelectorAll("[data-toast]").forEach(button => {
  button.addEventListener("click", () => showToast(button.dataset.toast));
});

document.getElementById("confirmSubmit").addEventListener("click", () => {
  showToast("Контрольная точка отправлена на проверку");
});

const nameInput = document.getElementById("newProjectName");
const previewTitle = document.getElementById("projectPreviewTitle");
const groupInput = document.getElementById("newProjectGroup");
const teamFormatInput = document.getElementById("newProjectTeamFormat");
const startInput = document.getElementById("newProjectStart");
const endInput = document.getElementById("newProjectEnd");
const previewMeta = document.getElementById("previewProjectMeta");
const previewTeamFormat = document.getElementById("previewTeamFormat");

function formatShortDate(value) {
  if (!value) return "дата не указана";
  const [, month, day] = value.split("-");
  return `${day}.${month}`;
}

function updateProjectPreview() {
  previewTitle.textContent = nameInput.value.trim() || "Без названия";
  previewMeta.textContent = `${groupInput.value} · ${formatShortDate(startInput.value)} — ${formatShortDate(endInput.value)}`;
  previewTeamFormat.innerHTML = `<i class="bi bi-people"></i> ${teamFormatInput.value}`;
}

[nameInput, groupInput, teamFormatInput, startInput, endInput].forEach(input => {
  input.addEventListener("input", updateProjectPreview);
  input.addEventListener("change", updateProjectPreview);
});
endInput.min = startInput.value;

document.getElementById("createProjectForm").addEventListener("submit", event => {
  event.preventDefault();
  endInput.setCustomValidity("");
  if (startInput.value && endInput.value && endInput.value < startInput.value) {
    endInput.setCustomValidity("Дата завершения не может быть раньше даты начала");
    endInput.reportValidity();
    return;
  }
  showToast("Демонстрационный проект создан");
});

startInput.addEventListener("change", () => {
  endInput.min = startInput.value;
  endInput.setCustomValidity("");
});

endInput.addEventListener("change", () => endInput.setCustomValidity(""));
