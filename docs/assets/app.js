(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const menuButton = $('.menu-toggle');
  const mobileNav = $('#mobile-nav');
  const setMenu = open => {
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    mobileNav.hidden = !open;
  };
  menuButton.addEventListener('click', () => setMenu(mobileNav.hidden));
  $$('a', mobileNav).forEach(link => link.addEventListener('click', () => setMenu(false)));

  // Tabs use native buttons and retain one keyboard focus point per tab list.
  $$('[role="tablist"]').forEach(list => {
    const tabs = $$('[role="tab"]', list);
    const activate = (selected, focus = false) => {
      tabs.forEach(tab => {
        const active = tab === selected;
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
        tab.classList.toggle('active', active);
        document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
      });
      if (focus) selected.focus({ preventScroll: true });
    };
    tabs.forEach(tab => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', event => {
        const index = tabs.indexOf(tab);
        let next;
        if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
        if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = tabs.length - 1;
        if (next !== undefined) {
          event.preventDefault();
          event.stopPropagation();
          activate(tabs[next], true);
          tabs[next].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
        }
      });
    });
  });

  const filters = (buttons, rows, attribute, rowAttribute) => {
    buttons.forEach(button => button.addEventListener('click', () => {
      const value = button.dataset[attribute];
      buttons.forEach(item => {
        const active = item === button;
        item.classList.toggle('active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      rows.forEach(row => { row.hidden = value !== 'all' && row.dataset[rowAttribute] !== value; });
    }));
  };
  filters($$('[data-risk-filter]'), $$('[data-risk-level]'), 'riskFilter', 'riskLevel');
  filters($$('[data-gantt-filter]'), $$('[data-gantt-group]'), 'ganttFilter', 'ganttGroup');

  const ganttDetail = $('.gantt-detail');
  let detailTimer;
  $$('.gantt-bar').forEach(bar => bar.addEventListener('click', () => {
    clearTimeout(detailTimer);
    ganttDetail.textContent = bar.dataset.detail;
    ganttDetail.hidden = false;
    detailTimer = setTimeout(() => { ganttDetail.hidden = true; }, 6500);
  }));

  const imageDialog = $('.image-dialog');
  const image = $('#dialog-image');
  let imageOpener;
  $$('.image-open').forEach(button => button.addEventListener('click', () => {
    imageOpener = button;
    image.src = button.dataset.image;
    image.alt = button.dataset.caption;
    $('#image-dialog-title').textContent = button.dataset.caption;
    document.body.classList.add('modal-open');
    imageDialog.showModal();
    $('.dialog-image-wrap').scrollTop = 0;
    $('.dialog-close').focus();
  }));
  $('.dialog-close').addEventListener('click', () => imageDialog.close());
  imageDialog.addEventListener('click', event => {
    if (event.target !== imageDialog) return;
    const r = imageDialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) imageDialog.close();
  });
  imageDialog.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
    imageOpener?.focus({ preventScroll: true });
  });

  const stops = $$('[data-stop]');
  const chapters = $$('.chapter[id]');
  const controls = $('.presentation-controls');
  const presentButton = $('.present-toggle');
  const previous = $('[data-present-prev]');
  const next = $('[data-present-next]');
  let presenting = false;
  let current = 0;
  const currentStop = () => {
    let index = 0;
    const threshold = $('.site-header').getBoundingClientRect().height + 85;
    stops.forEach((stop, i) => { if (stop.getBoundingClientRect().top <= threshold) index = i; });
    return index;
  };
  const updateControls = () => {
    $('#presentation-count').textContent = `${String(current + 1).padStart(2, '0')} / ${String(stops.length).padStart(2, '0')}`;
    $('#presentation-title').textContent = stops[current].dataset.stop;
    previous.disabled = current === 0;
    next.disabled = current === stops.length - 1;
  };
  const setPresentation = active => {
    presenting = active;
    presentButton.setAttribute('aria-pressed', String(active));
    document.body.classList.toggle('presenting', active);
    controls.hidden = !active;
    setMenu(false);
    current = currentStop();
    updateControls();
  };
  const go = index => {
    current = Math.max(0, Math.min(index, stops.length - 1));
    updateControls();
    stops[current].scrollIntoView({ behavior: motion.matches ? 'instant' : 'smooth', block: 'start' });
  };
  presentButton.addEventListener('click', () => setPresentation(!presenting));
  previous.addEventListener('click', () => go(current - 1));
  next.addEventListener('click', () => go(current + 1));
  $('[data-present-close]').addEventListener('click', () => { setPresentation(false); presentButton.focus({ preventScroll: true }); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      if (imageDialog.open) return;
      setMenu(false);
      ganttDetail.hidden = true;
      if (presenting) setPresentation(false);
      return;
    }
    if (!presenting || imageDialog.open || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target.closest('input,textarea,select,[contenteditable="true"],[role="tab"]')) return;
    let index;
    if (['ArrowRight', 'PageDown'].includes(event.key) || (event.key === ' ' && !event.target.closest('button,a,summary'))) index = current + 1;
    if (['ArrowLeft', 'PageUp'].includes(event.key)) index = current - 1;
    if (event.key === 'Home') index = 0;
    if (event.key === 'End') index = stops.length - 1;
    if (index !== undefined) { event.preventDefault(); go(index); }
  });

  const progress = $('.reading-progress > span');
  let scheduled = false;
  const updateReading = () => {
    scheduled = false;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${max > 0 ? Math.min(100, Math.max(0, window.scrollY / max * 100)) : 0}%`;
    let active = '';
    chapters.forEach(chapter => { if (chapter.getBoundingClientRect().top <= 180) active = chapter.id; });
    $$('[data-nav]').forEach(link => {
      const selected = link.dataset.nav === active;
      link.classList.toggle('active', selected);
      if (selected) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    if (presenting) { current = currentStop(); updateControls(); }
  };
  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(updateReading);
  };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  document.fonts.ready.then(schedule);
  updateReading();
})();
