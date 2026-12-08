const modules = [
  { id: 'orientation', title: 'Адаптация сотрудников', assigned: 24, completed: 20, overdue: 0, summary: 'Маршрут первой недели, внутренние сервисы и правила работы команды.' },
  { id: 'feedback', title: 'Обратная связь', assigned: 18, completed: 14, overdue: 1, summary: 'Практика постановки вопросов и обсуждения результатов работы.' },
  { id: 'data', title: 'Защита данных', assigned: 20, completed: 12, overdue: 4, summary: 'Работа с учебными и рабочими данными, права доступа и правила обмена файлами.' },
  { id: 'projects', title: 'Управление проектами', assigned: 16, completed: 11, overdue: 3, summary: 'Планирование этапов проекта, распределение ролей и проверка контрольных точек.' },
  { id: 'communication', title: 'Деловая переписка', assigned: 12, completed: 9, overdue: 0, summary: 'Структура рабочих сообщений и фиксация договорённостей.' },
  { id: 'analytics', title: 'Основы аналитики', assigned: 8, completed: 4, overdue: 2, summary: 'Интерпретация показателей, подготовка выборки и чтение отчётов.' },
];

const query = document.querySelector('#query');
const status = document.querySelector('#status');
const rows = document.querySelector('#module-rows');
const resultsCount = document.querySelector('#results-count');
const exportButton = document.querySelector('#export');
const dialog = document.querySelector('#module-dialog');

const sum = (field) => modules.reduce((total, module) => total + module[field], 0);
const assigned = sum('assigned');
const completed = sum('completed');
document.querySelector('#metric-modules').textContent = modules.length;
document.querySelector('#metric-assigned').textContent = assigned;
document.querySelector('#metric-rate').textContent = `${Math.round(100 * completed / assigned)}%`;
document.querySelector('#metric-completed').textContent = `${completed} из ${assigned} назначений`;
document.querySelector('#metric-overdue').textContent = sum('overdue');

const overdueModules = modules.filter((module) => module.overdue > 0);
for (const module of [...overdueModules].sort((a, b) => b.overdue - a.overdue)) {
  const item = document.createElement('li');
  item.className = 'flex justify-between gap-2 border-b border-blue-200/70 pb-2';
  const label = document.createElement('span');
  label.textContent = module.title;
  const value = document.createElement('span');
  value.className = 'text-brand';
  value.textContent = module.overdue;
  item.append(label, value);
  document.querySelector('#attention-list').append(item);
}

function visibleModules() {
  const term = query.value.trim().toLocaleLowerCase('ru');
  return modules.filter((module) => {
    const matchesStatus = status.value === 'all' || (status.value === 'overdue' ? module.overdue > 0 : module.overdue === 0);
    return matchesStatus && module.title.toLocaleLowerCase('ru').includes(term);
  });
}

function renderModules() {
  const visible = visibleModules();
  rows.replaceChildren();
  for (const module of visible) {
    const row = rows.insertRow();
    const moduleCell = row.insertCell();
    moduleCell.className = 'py-3 pl-4 sm:pl-6';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'rounded text-left font-extrabold text-brand hover:underline focus-visible:outline-2 focus-visible:outline-offset-2';
    button.textContent = module.title;
    button.addEventListener('click', () => {
      document.querySelector('#dialog-title').textContent = module.title;
      document.querySelector('#dialog-summary').textContent = module.summary;
      document.querySelector('#dialog-numbers').textContent = `Назначено ${module.assigned} · Завершено ${module.completed} · Просрочено ${module.overdue}`;
      dialog.showModal();
    });
    moduleCell.append(button);

    for (const count of [module.assigned, module.completed, module.overdue]) {
      const cell = row.insertCell();
      cell.className = 'px-3 py-3 font-semibold tabular-nums';
      cell.textContent = count;
    }

    const statusCell = row.insertCell();
    statusCell.className = 'px-3 py-3 pr-4 sm:pr-6';
    const badge = document.createElement('span');
    badge.className = 'inline-block rounded-full px-2 py-1 text-xs font-bold whitespace-nowrap';
    badge.classList.add(...(module.overdue ? ['bg-amber-100', 'text-amber-900'] : ['bg-emerald-100', 'text-emerald-900']));
    badge.textContent = module.overdue ? 'Есть просрочка' : 'В срок';
    statusCell.append(badge);
  }

  resultsCount.textContent = visible.length ? `Показано ${visible.length} из ${modules.length} модулей` : 'Модули не найдены. Измените запрос или фильтр.';
  exportButton.disabled = visible.length === 0;
}

query.addEventListener('input', renderModules);
status.addEventListener('change', renderModules);
document.querySelector('#show-overdue').addEventListener('click', () => {
  query.value = '';
  status.value = 'overdue';
  renderModules();
  location.hash = 'modules';
  document.querySelector('#modules-heading').focus({ preventScroll: true });
});

exportButton.addEventListener('click', () => {
  const lines = [
    ['Модуль', 'Назначено', 'Завершено', 'Просрочено'],
    ...visibleModules().map(({ title, assigned, completed, overdue }) => [title, assigned, completed, overdue]),
  ];
  const csv = lines.map((line) => line.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv, '\r\n'], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'training-modules.csv';
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
});

function updateNavigation() {
  const active = location.hash === '#modules' ? '#modules' : '#overview';
  for (const link of document.querySelectorAll('aside nav a[href^="#"]')) {
    if (link.hash === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

window.addEventListener('hashchange', updateNavigation);
updateNavigation();
renderModules();
