import { Capacitor } from '@capacitor/core';
import './style.css';

const STORAGE_KEY = 'studymate-2027-v1';
const WEEK_GOAL = 300;
const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };
const DEFAULT_TITLE = 'StudyMate 2027 — Small steps, big year';

const MODES = {
  focus: { label: 'Focus', timerLabel: 'Focus session', action: 'Start focus', minutes: 25 },
  short: { label: 'Short break', timerLabel: 'Short break', action: 'Start break', minutes: 5 },
  long: { label: 'Long break', timerLabel: 'Long break', action: 'Start long break', minutes: 15 },
};

const ICONS = {
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" /></svg>',
  trash:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4.8h6V7M6.8 7l.9 12h8.6l.9-12M10 11v4.5M14 11v4.5" /></svg>',
  leaf:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19c0-8 5.5-13 14-14 .5 8.5-4 14-12 14H5Z" /><path d="M5 19c2.5-4.5 6-7.5 10-9.5" /></svg>',
};

/* ---------- Small helpers ---------- */

const $ = (id) => document.getElementById(id);

function uid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function esc(value = '') {
  return String(value).replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char],
  );
}

function toISO(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function todayISO() {
  return toISO(new Date());
}

function addDaysISO(days) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return toISO(date);
}

function parseISO(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ''))) return null;
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(year, month - 1, day, 12, 0, 0, 0);
  return Number.isNaN(date.getTime()) ? null : date;
}

function dayNumber(iso) {
  const date = parseISO(iso);
  if (!date) return null;
  return Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}

function daysUntil(iso) {
  const target = dayNumber(iso);
  if (target === null) return null;
  return target - dayNumber(todayISO());
}

function formatShortDate(iso) {
  const date = parseISO(iso);
  if (!date) return '';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function morningState() {
  return {
    version: 1,
    tasks: [
      {
        id: uid(),
        title: "Review today's lecture notes",
        subject: 'Study skills',
        due: todayISO(),
        priority: 'high',
        done: false,
        createdAt: new Date().toISOString(),
        completedAt: null,
      },
      {
        id: uid(),
        title: 'Practice 10 maths problems',
        subject: 'Mathematics',
        due: addDaysISO(1),
        priority: 'medium',
        done: false,
        createdAt: new Date().toISOString(),
        completedAt: null,
      },
      {
        id: uid(),
        title: 'Outline the group project report',
        subject: 'Communication',
        due: addDaysISO(3),
        priority: 'low',
        done: false,
        createdAt: new Date().toISOString(),
        completedAt: null,
      },
      {
        id: uid(),
        title: 'Plan my study week',
        subject: 'Planning',
        due: todayISO(),
        priority: 'medium',
        done: true,
        createdAt: new Date().toISOString(),
        completedAt: new Date().toISOString(),
      },
    ],
    exams: [
      { id: uid(), name: 'Calculus quiz', date: addDaysISO(4) },
      { id: uid(), name: 'Mid-term exams', date: addDaysISO(21) },
    ],
    studyLogs: [],
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.version === 1) {
        return {
          version: 1,
          tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
          exams: Array.isArray(parsed.exams) ? parsed.exams : [],
          studyLogs: Array.isArray(parsed.studyLogs) ? parsed.studyLogs : [],
        };
      }
    }
  } catch {
    // If browser storage is blocked, the app still works for this visit.
  }
  const seeded = morningState();
  saveState(seeded);
  return seeded;
}

function saveState(data = state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

/* ---------- Element references ---------- */

const state = loadState();
const ui = { filter: 'all' };

const els = {
  todayDate: $('todayDate'),
  statTasksValue: $('statTasksValue'),
  statTasksHint: $('statTasksHint'),
  statFocusValue: $('statFocusValue'),
  statFocusHint: $('statFocusHint'),
  statExamValue: $('statExamValue'),
  statExamHint: $('statExamHint'),

  taskForm: $('taskForm'),
  taskTitle: $('taskTitle'),
  taskSubject: $('taskSubject'),
  taskDue: $('taskDue'),
  taskPriority: $('taskPriority'),
  taskError: $('taskError'),
  taskList: $('taskList'),
  taskFraction: $('taskFraction'),
  countAll: $('countAll'),
  countToday: $('countToday'),
  countDone: $('countDone'),
  clearDoneBtn: $('clearDoneBtn'),
  filterBtns: [...document.querySelectorAll('.filter-btn')],

  weekGoalPill: $('weekGoalPill'),
  focusChart: $('focusChart'),

  examForm: $('examForm'),
  examName: $('examName'),
  examDate: $('examDate'),
  examError: $('examError'),
  examList: $('examList'),

  timerCard: $('timerCard'),
  timerTime: $('timerTime'),
  timerModeLabel: $('timerModeLabel'),
  timerRingProgress: $('timerRingProgress'),
  timerToggle: $('timerToggle'),
  timerToggleText: $('timerToggleText'),
  timerReset: $('timerReset'),
  timerStatus: $('timerStatus'),
  timerStatusText: $('timerStatusText'),
  modeBtns: [...document.querySelectorAll('.mode-btn')],
  sessionsToday: $('sessionsToday'),
  weeklyGoalText: $('weeklyGoalText'),
  goalBar: $('goalBar'),

  toast: $('toast'),

  installBtn: $('installBtn'),
  installHelp: $('installHelp'),
  installHelpKicker: $('installHelpKicker'),
  installHelpTitle: $('installHelpTitle'),
  installHelpIntro: $('installHelpIntro'),
  installSteps: $('installSteps'),
};

/* ---------- Toast and form errors ---------- */

let toastTimer = null;

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    els.toast.classList.remove('is-visible');
  }, 2800);
}

function setFormError(input, errorEl, message) {
  errorEl.textContent = message;
  errorEl.hidden = false;
  if (input) input.setAttribute('aria-invalid', 'true');
}

function clearFormError(input, errorEl) {
  errorEl.hidden = true;
  errorEl.textContent = '';
  if (input) input.removeAttribute('aria-invalid');
}

/* ---------- Dates for focus history ---------- */

function getLastSevenDays() {
  const days = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - offset);
    days.push({
      iso: toISO(date),
      label: date.toLocaleDateString('en-US', { weekday: 'short' }),
      isToday: offset === 0,
    });
  }
  return days;
}

function getWeekMinutes() {
  const days = new Set(getLastSevenDays().map((day) => day.iso));
  return state.studyLogs
    .filter((log) => days.has(log.date))
    .reduce((total, log) => total + (Number(log.minutes) || 0), 0);
}

function getUpcomingExam() {
  return [...state.exams]
    .map((exam) => ({ ...exam, days: daysUntil(exam.date) }))
    .filter((exam) => exam.days !== null && exam.days >= 0)
    .sort((a, b) => a.days - b.days)[0];
}

/* ---------- Summary (hero glance) ---------- */

function renderSummary() {
  const total = state.tasks.length;
  const done = state.tasks.filter((task) => task.done).length;
  const open = total - done;
  const weekMinutes = getWeekMinutes();

  els.statTasksValue.textContent = `${done} / ${total}`;
  if (total === 0) {
    els.statTasksHint.textContent = 'No tasks yet';
  } else if (open === 0) {
    els.statTasksHint.textContent = 'Everything done';
  } else {
    els.statTasksHint.textContent = `${open} ${open === 1 ? 'task' : 'tasks'} still to go`;
  }

  els.statFocusValue.textContent = `${weekMinutes} min`;
  els.statFocusHint.textContent = weekMinutes >= WEEK_GOAL ? '7-day goal reached' : `Goal: ${WEEK_GOAL} min`;

  const nextExam = getUpcomingExam();
  if (nextExam) {
    els.statExamValue.textContent =
      nextExam.days === 0 ? 'Today' : nextExam.days === 1 ? 'Tomorrow' : `${nextExam.days} days`;
    els.statExamHint.textContent = nextExam.name;
  } else {
    els.statExamValue.textContent = 'None';
    els.statExamHint.textContent = 'Add a date to count down';
  }
}

/* ---------- Tasks ---------- */

function getDueInfo(due, done) {
  if (!due) return null;
  const diff = daysUntil(due);
  if (diff === null) return { label: formatShortDate(due), className: '' };

  if (done) return { label: formatShortDate(due), className: '' };
  if (diff === 0) return { label: 'Today', className: '' };
  if (diff === 1) return { label: 'Tomorrow', className: '' };
  if (diff > 1) return { label: formatShortDate(due), className: '' };
  if (diff === -1) return { label: '1 day overdue', className: 'due-overdue' };
  return { label: `${Math.abs(diff)} days overdue`, className: 'due-overdue' };
}

function sortTasks(tasks) {
  return [...tasks].sort((a, b) => {
    if (Boolean(a.done) !== Boolean(b.done)) return a.done ? 1 : -1;

    if (!a.done) {
      if (a.due && b.due) {
        const byDate = a.due.localeCompare(b.due);
        if (byDate !== 0) return byDate;
      } else if (a.due) {
        return -1;
      } else if (b.due) {
        return 1;
      }
      const byPriority = (PRIORITY_RANK[a.priority] ?? 1) - (PRIORITY_RANK[b.priority] ?? 1);
      if (byPriority !== 0) return byPriority;
      return String(a.createdAt || '').localeCompare(String(b.createdAt || ''));
    }

    return String(b.completedAt || b.createdAt || '').localeCompare(String(a.completedAt || a.createdAt || ''));
  });
}

function getFilteredTasks() {
  const today = todayISO();
  let tasks = state.tasks;

  if (ui.filter === 'today') tasks = tasks.filter((task) => task.due === today);
  if (ui.filter === 'done') tasks = tasks.filter((task) => task.done);

  return sortTasks(tasks);
}

function taskTemplate(task) {
  const priority = ['high', 'medium', 'low'].includes(task.priority) ? task.priority : 'medium';
  const due = getDueInfo(task.due, task.done);
  const priorityLabel = priority.charAt(0).toUpperCase() + priority.slice(1);

  return `
    <li class="task ${task.done ? 'is-done' : ''}">
      <button
        class="task-check"
        type="button"
        data-action="toggle"
        data-id="${esc(task.id)}"
        aria-pressed="${task.done ? 'true' : 'false'}"
        aria-label="${task.done ? 'Mark as not done' : 'Mark as done'}: ${esc(task.title)}"
      >${ICONS.check}</button>
      <div class="task-body">
        <p class="task-title">${esc(task.title)}</p>
        <div class="task-meta">
          ${task.subject ? `<span class="tag tag-subject">${esc(task.subject)}</span>` : ''}
          ${due ? `<span class="tag tag-due ${due.className}">${esc(due.label)}</span>` : ''}
          <span class="priority priority-${priority}"><i aria-hidden="true"></i>${priorityLabel}</span>
        </div>
      </div>
      <button
        class="icon-btn task-delete"
        type="button"
        data-action="delete"
        data-id="${esc(task.id)}"
        aria-label="Delete task: ${esc(task.title)}"
      >${ICONS.trash}</button>
    </li>
  `;
}

function taskEmptyTemplate() {
  let title = 'Your list is clear.';
  let text = 'Add your first task above and make a start.';

  if (ui.filter === 'today') {
    title = 'Nothing due today.';
    text = 'Enjoy the breathing room, or add a task with today\u2019s date.';
  } else if (ui.filter === 'done') {
    title = 'Nothing finished yet.';
    text = 'Tick off a task and it will show up here.';
  }

  return `
    <li class="empty-state">
      <div class="empty-art">${ICONS.leaf}</div>
      <strong>${title}</strong>
      <span>${text}</span>
    </li>
  `;
}

function renderTasks() {
  const today = todayISO();
  const total = state.tasks.length;
  const done = state.tasks.filter((task) => task.done).length;
  const dueToday = state.tasks.filter((task) => task.due === today).length;
  const visible = getFilteredTasks();

  els.taskList.innerHTML = visible.length ? visible.map(taskTemplate).join('') : taskEmptyTemplate();

  els.taskFraction.textContent = `${done} / ${total}`;
  els.countAll.textContent = String(total);
  els.countToday.textContent = String(dueToday);
  els.countDone.textContent = String(done);
  els.clearDoneBtn.hidden = done === 0;

  for (const button of els.filterBtns) {
    const active = button.dataset.filter === ui.filter;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', active ? 'true' : 'false');
  }
}

/* ---------- Exams ---------- */

function examTemplate(exam) {
  const date = parseISO(exam.date);
  const diff = daysUntil(exam.date);
  const passed = diff !== null && diff < 0;
  const urgent = diff !== null && diff >= 0 && diff <= 7;

  let badge = 'Date passed';
  if (diff === 0) badge = 'Today';
  else if (diff === 1) badge = 'Tomorrow';
  else if (diff > 1) badge = `${diff} days left`;
  else if (diff === -1) badge = '1 day ago';
  else if (diff !== null) badge = `${Math.abs(diff)} days ago`;

  const month = date ? date.toLocaleDateString('en-US', { month: 'short' }).toUpperCase() : '--';
  const day = date ? String(date.getDate()).padStart(2, '0') : '--';

  return `
    <li class="exam ${urgent ? 'is-urgent' : ''} ${passed ? 'is-passed' : ''}">
      <div class="exam-date" aria-hidden="true">
        <span class="exam-date-month">${esc(month)}</span>
        <span class="exam-date-day">${esc(day)}</span>
      </div>
      <div class="exam-body">
        <p class="exam-name">${esc(exam.name)}</p>
        <span class="exam-badge">${esc(badge)}</span>
      </div>
      <button
        class="icon-btn exam-delete"
        type="button"
        data-id="${esc(exam.id)}"
        aria-label="Remove countdown: ${esc(exam.name)}"
      >${ICONS.trash}</button>
    </li>
  `;
}

function renderExams() {
  const sorted = [...state.exams].sort((a, b) => String(a.date).localeCompare(String(b.date)));

  if (!sorted.length) {
    els.examList.innerHTML = `
      <li class="empty-state">
        <div class="empty-art">${ICONS.leaf}</div>
        <strong>No dates yet.</strong>
        <span>Add an exam or deadline to start a countdown.</span>
      </li>
    `;
    return;
  }

  els.examList.innerHTML = sorted.map(examTemplate).join('');
}

/* ---------- Focus chart & stats ---------- */

function renderChart() {
  const days = getLastSevenDays();
  const totals = new Map(days.map((day) => [day.iso, 0]));

  for (const log of state.studyLogs) {
    if (totals.has(log.date)) {
      totals.set(log.date, totals.get(log.date) + (Number(log.minutes) || 0));
    }
  }

  const dayMinutes = days.map((day) => totals.get(day.iso) || 0);
  const weekMinutes = dayMinutes.reduce((total, value) => total + value, 0);
  const scaleMax = Math.max(60, ...dayMinutes);

  els.focusChart.innerHTML = days
    .map((day, index) => {
      const minutes = dayMinutes[index];
      const height = minutes > 0 ? Math.max(7, Math.round((minutes / scaleMax) * 100)) : 4;
      return `
        <div class="chart-col ${day.isToday ? 'is-today' : ''}">
          <div class="chart-track">
            <div
              class="chart-bar ${minutes > 0 ? 'has-value' : ''}"
              style="height: ${height}%"
              title="${esc(day.label)}: ${minutes} min"
            >
              ${minutes > 0 ? `<span class="chart-value">${minutes}m</span>` : ''}
            </div>
          </div>
          <span class="chart-day">${esc(day.label)}</span>
        </div>
      `;
    })
    .join('');

  els.weekGoalPill.textContent = `${weekMinutes} / ${WEEK_GOAL} min`;
  els.focusChart.setAttribute(
    'aria-label',
    `Focus minutes in the last 7 days: ${days.map((day, index) => `${day.label} ${dayMinutes[index]} minutes`).join(', ')}.`,
  );
}

function renderFocusStats() {
  const weekMinutes = getWeekMinutes();
  const percent = Math.min(100, Math.round((weekMinutes / WEEK_GOAL) * 100));
  const todaySessions = state.studyLogs.filter((log) => log.date === todayISO()).length;

  els.sessionsToday.textContent = todaySessions === 1 ? '1 session' : `${todaySessions} sessions`;
  els.weeklyGoalText.textContent = `${weekMinutes} / ${WEEK_GOAL} min`;
  els.goalBar.style.width = `${percent}%`;
}

/* ---------- Timer ---------- */

const RING_RADIUS = 104;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const timer = {
  mode: 'focus',
  remaining: MODES.focus.minutes * 60,
  running: false,
  endAt: 0,
  handle: null,
};

function formatTime(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = String(Math.floor(safe / 60)).padStart(2, '0');
  const seconds = String(safe % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

function updateTimerUI() {
  const mode = MODES[timer.mode];
  const total = mode.minutes * 60;
  const ratio = Math.max(0, Math.min(1, timer.remaining / total));

  els.timerCard.dataset.mode = timer.mode;
  els.timerTime.textContent = formatTime(timer.remaining);
  els.timerModeLabel.textContent = mode.timerLabel;
  els.timerRingProgress.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - ratio));

  for (const button of els.modeBtns) {
    const active = button.dataset.mode === timer.mode;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', active ? 'true' : 'false');
  }

  const paused = !timer.running && timer.remaining < total;
  els.timerToggle.classList.toggle('is-running', timer.running);
  els.timerToggleText.textContent = timer.running ? 'Pause' : paused ? 'Resume' : mode.action;
  els.timerToggle.setAttribute('aria-label', timer.running ? 'Pause timer' : mode.action);

  els.timerStatus.classList.toggle('is-running', timer.running);
  els.timerStatusText.textContent = timer.running
    ? timer.mode === 'focus'
      ? 'Focusing'
      : 'On a break'
    : paused
      ? 'Paused'
      : 'Ready';

  document.title = timer.running ? `${formatTime(timer.remaining)} · ${mode.label} — StudyMate 2027` : DEFAULT_TITLE;
}

function stopTick() {
  if (timer.handle) {
    window.clearInterval(timer.handle);
    timer.handle = null;
  }
}

function setTimerMode(mode) {
  if (!MODES[mode]) return;
  stopTick();
  timer.mode = mode;
  timer.running = false;
  timer.endAt = 0;
  timer.remaining = MODES[mode].minutes * 60;
  updateTimerUI();
}

function pauseTimer() {
  if (!timer.running) return;
  timer.remaining = Math.max(0, Math.ceil((timer.endAt - Date.now()) / 1000));
  timer.running = false;
  stopTick();
  updateTimerUI();
}

function finishTimer() {
  stopTick();
  const finishedMode = timer.mode;
  timer.running = false;
  timer.endAt = 0;
  timer.remaining = MODES[finishedMode].minutes * 60;

  if (finishedMode === 'focus') {
    state.studyLogs.push({
      id: uid(),
      date: todayISO(),
      minutes: MODES.focus.minutes,
      finishedAt: new Date().toISOString(),
    });
    saveState();
    renderChart();
    renderFocusStats();
    renderSummary();
    showToast('Focus session complete. Take a short break.');
  } else {
    showToast('Break is over. Ready for the next session?');
  }

  updateTimerUI();
}

function tickTimer() {
  const remaining = Math.max(0, Math.ceil((timer.endAt - Date.now()) / 1000));
  timer.remaining = remaining;

  if (remaining === 0) {
    finishTimer();
    return;
  }

  updateTimerUI();
}

function toggleTimer() {
  if (timer.running) {
    pauseTimer();
    return;
  }

  const total = MODES[timer.mode].minutes * 60;
  if (timer.remaining <= 0) timer.remaining = total;

  timer.running = true;
  timer.endAt = Date.now() + timer.remaining * 1000;
  stopTick();
  timer.handle = window.setInterval(tickTimer, 200);
  updateTimerUI();
}

function resetTimer() {
  stopTick();
  timer.running = false;
  timer.endAt = 0;
  timer.remaining = MODES[timer.mode].minutes * 60;
  updateTimerUI();
}

/* ---------- Events ---------- */

els.taskForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = els.taskTitle.value.trim();

  if (!title) {
    setFormError(els.taskTitle, els.taskError, 'Please write a task first.');
    els.taskTitle.focus();
    return;
  }

  clearFormError(els.taskTitle, els.taskError);

  state.tasks.push({
    id: uid(),
    title,
    subject: els.taskSubject.value.trim(),
    due: els.taskDue.value || '',
    priority: els.taskPriority.value,
    done: false,
    createdAt: new Date().toISOString(),
    completedAt: null,
  });

  saveState();
  if (ui.filter === 'done') ui.filter = 'all';
  els.taskForm.reset();
  renderTasks();
  renderSummary();
  els.taskTitle.focus();
  showToast('Task added to your plan.');
});

els.taskTitle.addEventListener('input', () => clearFormError(els.taskTitle, els.taskError));

for (const button of els.filterBtns) {
  button.addEventListener('click', () => {
    ui.filter = button.dataset.filter;
    renderTasks();
  });
}

els.taskList.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const { action, id } = button.dataset;
  const task = state.tasks.find((item) => item.id === id);
  if (!task) return;

  if (action === 'toggle') {
    task.done = !task.done;
    task.completedAt = task.done ? new Date().toISOString() : null;
    saveState();
    renderTasks();
    renderSummary();
    showToast(task.done ? 'Nice work. One task done.' : 'Task moved back to your list.');
  }

  if (action === 'delete') {
    state.tasks = state.tasks.filter((item) => item.id !== id);
    saveState();
    renderTasks();
    renderSummary();
    showToast('Task removed.');
  }
});

els.clearDoneBtn.addEventListener('click', () => {
  const doneCount = state.tasks.filter((task) => task.done).length;
  if (!doneCount) return;

  state.tasks = state.tasks.filter((task) => !task.done);
  saveState();
  renderTasks();
  renderSummary();
  showToast(doneCount === 1 ? 'Cleared 1 finished task.' : `Cleared ${doneCount} finished tasks.`);
});

els.examForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = els.examName.value.trim();
  const date = els.examDate.value;

  if (!name) {
    setFormError(els.examName, els.examError, 'Please name the exam or deadline.');
    els.examName.focus();
    return;
  }

  if (!date) {
    setFormError(els.examDate, els.examError, 'Please choose a date.');
    els.examDate.focus();
    return;
  }

  if (date < todayISO()) {
    setFormError(els.examDate, els.examError, 'Please choose today or a future date.');
    els.examDate.focus();
    return;
  }

  clearFormError(els.examName, els.examError);
  clearFormError(els.examDate, els.examError);

  state.exams.push({ id: uid(), name, date });
  saveState();
  els.examForm.reset();
  els.examDate.min = todayISO();
  renderExams();
  renderSummary();
  showToast('Countdown added.');
});

els.examName.addEventListener('input', () => clearFormError(els.examName, els.examError));
els.examDate.addEventListener('input', () => clearFormError(els.examDate, els.examError));

els.examList.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-id]');
  if (!button) return;

  state.exams = state.exams.filter((exam) => exam.id !== button.dataset.id);
  saveState();
  renderExams();
  renderSummary();
  showToast('Countdown removed.');
});

els.timerToggle.addEventListener('click', toggleTimer);
els.timerReset.addEventListener('click', resetTimer);

for (const button of els.modeBtns) {
  button.addEventListener('click', () => setTimerMode(button.dataset.mode));
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden && timer.running) tickTimer();
});

/* ---------- Install and offline support ---------- */

let deferredInstallPrompt = null;
let installAccepted = false;
let appWasInstalled = false;
let lastFocusedBeforeHelp = null;

function isNativeApp() {
  return Capacitor.isNativePlatform();
}

function isStandalone() {
  return (
    isNativeApp() ||
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

function isIOSDevice() {
  return (
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

function updateInstallButton() {
  const installed = isStandalone() || installAccepted || appWasInstalled;
  els.installBtn.hidden = !import.meta.env.PROD || isNativeApp() || installed;
}

function getInstallInfo() {
  if (isIOSDevice()) {
    return {
      kicker: 'iPhone and iPad',
      title: 'Add StudyMate to your Home Screen',
      intro: 'Safari can keep StudyMate with your other apps.',
      steps: [
        { title: 'Tap the Share button', text: 'It is in the browser toolbar.' },
        { title: 'Tap Add to Home Screen', text: 'Scroll the share menu if you do not see it.' },
        { title: 'Tap Add', text: 'StudyMate will appear on your Home Screen.' },
      ],
    };
  }

  return {
    kicker: 'Phone and computer',
    title: 'Install StudyMate',
    intro: 'Your browser can keep StudyMate with your other apps.',
    steps: [
      { title: 'Open your browser menu', text: 'Look for the three-dot or share button.' },
      { title: 'Choose Install app', text: 'Some browsers call it Add to Home screen.' },
      { title: 'Confirm the install', text: 'StudyMate will appear with your other apps.' },
    ],
  };
}

function openInstallHelp() {
  const info = getInstallInfo();
  els.installHelpKicker.textContent = info.kicker;
  els.installHelpTitle.textContent = info.title;
  els.installHelpIntro.textContent = info.intro;
  els.installSteps.innerHTML = info.steps
    .map(
      (step, index) =>
        `<li><span class="step-num">${index + 1}</span><div class="step-copy"><strong>${step.title}</strong><span>${step.text}</span></div></li>`,
    )
    .join('');

  lastFocusedBeforeHelp = document.activeElement;
  els.installHelp.hidden = false;
  document.body.classList.add('has-modal');
  els.installHelp.querySelector('.install-help-close').focus();
}

function closeInstallHelp() {
  if (els.installHelp.hidden) return;
  els.installHelp.hidden = true;
  document.body.classList.remove('has-modal');
  if (lastFocusedBeforeHelp && typeof lastFocusedBeforeHelp.focus === 'function') {
    lastFocusedBeforeHelp.focus();
  }
}

async function handleInstallClick() {
  if (!deferredInstallPrompt) {
    openInstallHelp();
    return;
  }

  const promptEvent = deferredInstallPrompt;
  deferredInstallPrompt = null;
  promptEvent.prompt();

  let outcome = 'dismissed';
  try {
    const choice = await promptEvent.userChoice;
    outcome = choice && choice.outcome ? choice.outcome : outcome;
  } catch {
    // If the browser closes the prompt, keep the install button available.
  }

  if (outcome === 'accepted') {
    installAccepted = true;
    updateInstallButton();
    showToast('Installing StudyMate. Look for it with your apps.');
  } else {
    showToast('Install cancelled. You can try again.');
  }
}

function setupInstall() {
  els.installBtn.addEventListener('click', handleInstallClick);

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    updateInstallButton();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    appWasInstalled = true;
    updateInstallButton();
    closeInstallHelp();
    showToast('StudyMate is on your home screen.');
  });

  els.installHelp.addEventListener('click', (event) => {
    if (event.target.closest('[data-close-install]')) closeInstallHelp();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !els.installHelp.hidden) closeInstallHelp();
  });

  els.installHelp.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    const focusable = [...els.installHelp.querySelectorAll('button')];
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  const standaloneQuery = window.matchMedia('(display-mode: standalone)');
  if (typeof standaloneQuery.addEventListener === 'function') {
    standaloneQuery.addEventListener('change', updateInstallButton);
  }

  updateInstallButton();
}

function registerOfflineSupport() {
  if (!import.meta.env.PROD || isNativeApp() || !('serviceWorker' in navigator)) return;

  const register = () => {
    const base = import.meta.env.BASE_URL;
    navigator.serviceWorker.register(`${base}sw.js`, { scope: base }).catch((error) => {
      console.warn('Offline support did not start.', error);
    });
  };

  if (document.readyState === 'complete') {
    register();
  } else {
    window.addEventListener('load', register, { once: true });
  }
}

/* ---------- Start ---------- */

function init() {
  const now = new Date();
  els.todayDate.textContent = now.toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  els.taskDue.min = todayISO();
  els.examDate.min = todayISO();

  els.timerRingProgress.style.strokeDasharray = `${RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`;
  els.timerRingProgress.style.strokeDashoffset = '0';

  renderTasks();
  renderExams();
  renderChart();
  renderFocusStats();
  renderSummary();
  updateTimerUI();

  setupInstall();
  registerOfflineSupport();
}

init();
