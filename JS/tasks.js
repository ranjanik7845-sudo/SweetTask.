/* ==========================================================================
   SweetTask – Dashboard Task CRUD, Filtering, Sorting & Statistics
   ========================================================================== */

import { requireAuth, logoutUser, safeReadJSON, safeWriteJSON, STORAGE_KEYS } from './auth.js';
import { triggerHeartBurst, showRandomCompliment } from './animations.js';

const QUOTES = [
  '"Small steps every day blossom into beautiful results."',
  '"Progress, not perfection, is what makes today wonderful."',
  '"You do not have to finish everything at once—just begin kindly."',
  '"Calm focus turns big goals into gentle checkboxes."',
  '"Every completed task is a quiet kindness to your future self."',
  '"Consistency shines brightest on ordinary days."',
];

const PRIORITY_RANK = {
  high: 0,
  medium: 1,
  low: 2,
};

const PRIORITY_LABEL = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

const session = requireAuth();
if (!session) {
  // Redirect handled by requireAuth()
  throw new Error('Authentication required');
}

const TASKS_STORAGE_KEY = `${STORAGE_KEYS.TASKS_PREFIX}${session.userId}`;

const state = {
  tasks: [],
  filter: 'all',
  search: '',
  sort: 'newest',
  quoteIndex: Math.floor(Math.random() * QUOTES.length),
  confirmCallback: null,
};

/* ==========================================================================
   DOM References
   ========================================================================== */
const els = {
  userAvatar: document.getElementById('user-avatar'),
  userDisplayName: document.getElementById('user-display-name'),
  logoutBtn: document.getElementById('logout-btn'),
  currentDate: document.getElementById('current-date'),
  greetingHeading: document.getElementById('greeting-heading'),
  quoteText: document.getElementById('motivational-quote'),
  refreshQuoteBtn: document.getElementById('refresh-quote-btn'),

  progressPercent: document.getElementById('progress-percent'),
  progressFill: document.getElementById('progress-fill'),
  progressBarRole: document.getElementById('progress-bar-role'),
  progressCaption: document.getElementById('progress-caption'),

  statTotal: document.getElementById('stat-total'),
  statActive: document.getElementById('stat-active'),
  statCompleted: document.getElementById('stat-completed'),
  statHigh: document.getElementById('stat-high'),

  addTaskForm: document.getElementById('add-task-form'),
  taskTitleInput: document.getElementById('task-title'),
  taskTitleError: document.getElementById('task-title-error'),
  taskDescInput: document.getElementById('task-description'),
  taskDueInput: document.getElementById('task-due-date'),
  taskCategorySelect: document.getElementById('task-category'),

  searchInput: document.getElementById('task-search'),
  clearSearchBtn: document.getElementById('clear-search-btn'),
  sortSelect: document.getElementById('task-sort'),
  filterTabs: document.getElementById('filter-tabs'),
  visibleCounter: document.getElementById('visible-task-counter'),
  clearCompletedBtn: document.getElementById('clear-completed-btn'),
  taskList: document.getElementById('task-list'),

  emptyState: document.getElementById('empty-state'),
  emptyTitle: document.getElementById('empty-state-title'),
  emptyDesc: document.getElementById('empty-state-desc'),
  emptyActionBtn: document.getElementById('empty-action-btn'),

  editModalBackdrop: document.getElementById('edit-modal-backdrop'),
  editModalClose: document.getElementById('edit-modal-close'),
  editCancelBtn: document.getElementById('edit-cancel-btn'),
  editForm: document.getElementById('edit-task-form'),
  editIdInput: document.getElementById('edit-task-id'),
  editTitleInput: document.getElementById('edit-task-title'),
  editTitleError: document.getElementById('edit-title-error'),
  editDescInput: document.getElementById('edit-task-description'),
  editDueInput: document.getElementById('edit-task-due-date'),
  editCategorySelect: document.getElementById('edit-task-category'),
  editPrioritySelect: document.getElementById('edit-task-priority'),

  confirmModalBackdrop: document.getElementById('confirm-modal-backdrop'),
  confirmModalClose: document.getElementById('confirm-modal-close'),
  confirmModalTitle: document.getElementById('confirm-modal-title'),
  confirmModalMessage: document.getElementById('confirm-modal-message'),
  confirmCancelBtn: document.getElementById('confirm-cancel-btn'),
  confirmOkBtn: document.getElementById('confirm-ok-btn'),
};

/* ==========================================================================
   Persistence & Helpers
   ========================================================================== */
function loadTasks() {
  const stored = safeReadJSON(TASKS_STORAGE_KEY, []);
  if (!Array.isArray(stored)) return [];
  return stored.filter((item) => item && typeof item === 'object' && item.id && item.title);
}

function saveTasks() {
  safeWriteJSON(TASKS_STORAGE_KEY, state.tasks);
}

function getInitials(name) {
  const parts = String(name || 'ST')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getGreetingByHour(hour) {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatDateReadable(dateStr) {
  if (!dateStr) return 'No due date';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(dt.getTime())) return dateStr;
  return dt.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getTodayYYYYMMDD() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isTaskOverdue(task) {
  if (!task.dueDate || task.completed) return false;
  return task.dueDate < getTodayYYYYMMDD();
}

/* ==========================================================================
   Profile, Greeting & Quote Rendering
   ========================================================================== */
function initHeaderAndGreeting() {
  const fullName = session.fullName || 'Friend';
  const firstName = fullName.trim().split(/\s+/)[0] || fullName;

  if (els.userAvatar) els.userAvatar.textContent = getInitials(fullName);
  if (els.userDisplayName) els.userDisplayName.textContent = fullName;

  const now = new Date();
  if (els.currentDate) {
    els.currentDate.textContent = now.toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }

  if (els.greetingHeading) {
    els.greetingHeading.textContent = `${getGreetingByHour(now.getHours())}, ${firstName}!`;
  }

  if (els.quoteText) {
    els.quoteText.textContent = QUOTES[state.quoteIndex];
  }
}

/* ==========================================================================
   Filtering, Searching & Sorting
   ========================================================================== */
function getFilteredAndSortedTasks() {
  const query = state.search.trim().toLowerCase();

  const filtered = state.tasks.filter((task) => {
    if (query && !task.title.toLowerCase().includes(query)) {
      return false;
    }
    switch (state.filter) {
      case 'active':
        return !task.completed;
      case 'completed':
        return Boolean(task.completed);
      case 'high':
        return task.priority === 'high';
      case 'medium':
        return task.priority === 'medium';
      case 'low':
        return task.priority === 'low';
      case 'all':
      default:
        return true;
    }
  });

  filtered.sort((a, b) => {
    switch (state.sort) {
      case 'oldest':
        return (a.createdAt || 0) - (b.createdAt || 0);
      case 'dueDate': {
        if (a.dueDate && b.dueDate) {
          const cmp = a.dueDate.localeCompare(b.dueDate);
          if (cmp !== 0) return cmp;
        } else if (a.dueDate) {
          return -1;
        } else if (b.dueDate) {
          return 1;
        }
        return (b.createdAt || 0) - (a.createdAt || 0);
      }
      case 'priority': {
        const rankA = PRIORITY_RANK[a.priority] ?? 9;
        const rankB = PRIORITY_RANK[b.priority] ?? 9;
        if (rankA !== rankB) return rankA - rankB;
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return (b.createdAt || 0) - (a.createdAt || 0);
      }
      case 'newest':
      default:
        return (b.createdAt || 0) - (a.createdAt || 0);
    }
  });

  return filtered;
}

/* ==========================================================================
   Stats & Progress Bar Rendering
   ========================================================================== */
function updateStatsAndProgress() {
  const total = state.tasks.length;
  const completed = state.tasks.filter((t) => t.completed).length;
  const active = total - completed;
  const high = state.tasks.filter((t) => t.priority === 'high').length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  els.statTotal.textContent = String(total);
  els.statActive.textContent = String(active);
  els.statCompleted.textContent = String(completed);
  els.statHigh.textContent = String(high);

  els.progressPercent.textContent = `${percent}%`;
  els.progressFill.style.width = `${percent}%`;
  els.progressBarRole.setAttribute('aria-valuenow', String(percent));

  if (total === 0) {
    els.progressCaption.textContent = 'Add a task to start building momentum.';
  } else if (completed === total) {
    els.progressCaption.textContent = `All ${total} tasks completed! Amazing work today!`;
  } else if (percent >= 50) {
    els.progressCaption.textContent = `${completed} of ${total} tasks done—more than halfway there!`;
  } else {
    els.progressCaption.textContent = `${completed} of ${total} tasks completed so far.`;
  }

  els.clearCompletedBtn.disabled = completed === 0;
}

/* ==========================================================================
   Task List DOM Rendering
   ========================================================================== */
function createTaskCardElement(task) {
  const card = document.createElement('article');
  card.className = `task-card${task.completed ? ' is-completed' : ''}`;
  card.dataset.taskId = task.id;

  // Completion toggle button
  const checkBtn = document.createElement('button');
  checkBtn.type = 'button';
  checkBtn.className = `task-complete-btn${task.completed ? ' is-completed' : ''}`;
  checkBtn.dataset.action = 'toggle-complete';
  checkBtn.setAttribute('aria-pressed', String(Boolean(task.completed)));
  checkBtn.setAttribute(
    'aria-label',
    task.completed ? `Mark "${task.title}" as active` : `Mark "${task.title}" as completed`
  );
  checkBtn.innerHTML =
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';

  // Body
  const body = document.createElement('div');
  body.className = 'task-card-body';

  const head = document.createElement('div');
  head.className = 'task-card-head';

  const title = document.createElement('h3');
  title.className = 'task-card-title';
  title.textContent = task.title;

  const priorityBadge = document.createElement('span');
  const priorityKey = PRIORITY_LABEL[task.priority] ? task.priority : 'medium';
  priorityBadge.className = `st-priority-badge st-priority-${priorityKey}`;
  priorityBadge.textContent = PRIORITY_LABEL[priorityKey];

  head.appendChild(title);
  head.appendChild(priorityBadge);
  body.appendChild(head);

  if (task.description && task.description.trim()) {
    const desc = document.createElement('p');
    desc.className = 'task-card-desc';
    desc.textContent = task.description.trim();
    body.appendChild(desc);
  }

  // Unboxed typographic metadata row
  const meta = document.createElement('div');
  meta.className = 'task-card-meta tabular-nums';

  const categorySpan = document.createElement('span');
  categorySpan.textContent = task.category || 'Personal';
  meta.appendChild(categorySpan);

  const sep1 = document.createElement('span');
  sep1.className = 'task-meta-sep';
  sep1.setAttribute('aria-hidden', 'true');
  sep1.textContent = '·';
  meta.appendChild(sep1);

  const dueSpan = document.createElement('span');
  if (task.dueDate) {
    const overdue = isTaskOverdue(task);
    dueSpan.textContent = overdue
      ? `Overdue (${formatDateReadable(task.dueDate)})`
      : `Due ${formatDateReadable(task.dueDate)}`;
    if (overdue) dueSpan.className = 'task-due-overdue';
  } else {
    dueSpan.textContent = 'No due date';
  }
  meta.appendChild(dueSpan);

  const sep2 = document.createElement('span');
  sep2.className = 'task-meta-sep';
  sep2.setAttribute('aria-hidden', 'true');
  sep2.textContent = '·';
  meta.appendChild(sep2);

  const statusSpan = document.createElement('span');
  statusSpan.textContent = task.completed ? 'Completed' : 'Active';
  meta.appendChild(statusSpan);

  body.appendChild(meta);

  // Actions
  const actions = document.createElement('div');
  actions.className = 'task-card-actions';

  const editBtn = document.createElement('button');
  editBtn.type = 'button';
  editBtn.className = 'task-icon-btn';
  editBtn.dataset.action = 'edit-task';
  editBtn.setAttribute('aria-label', `Edit "${task.title}"`);
  editBtn.title = 'Edit task';
  editBtn.innerHTML =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>';

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'task-icon-btn task-icon-btn--delete';
  deleteBtn.dataset.action = 'delete-task';
  deleteBtn.setAttribute('aria-label', `Delete "${task.title}"`);
  deleteBtn.title = 'Delete task';
  deleteBtn.innerHTML =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>';

  actions.appendChild(editBtn);
  actions.appendChild(deleteBtn);

  card.appendChild(checkBtn);
  card.appendChild(body);
  card.appendChild(actions);

  return card;
}

function renderDashboard() {
  updateStatsAndProgress();

  const visibleTasks = getFilteredAndSortedTasks();
  els.visibleCounter.textContent = `Showing ${visibleTasks.length} of ${state.tasks.length} ${
    state.tasks.length === 1 ? 'task' : 'tasks'
  }`;

  els.taskList.innerHTML = '';

  if (visibleTasks.length === 0) {
    els.emptyState.classList.add('is-visible');
    if (state.tasks.length === 0) {
      els.emptyTitle.textContent = 'Your planner is fresh and ready!';
      els.emptyDesc.textContent =
        'Add your first task using the form on the left, or load a few sample tasks to explore SweetTask right away.';
      els.emptyActionBtn.textContent = 'Load Sample Tasks';
      els.emptyActionBtn.dataset.emptyMode = 'seed';
    } else {
      els.emptyTitle.textContent = 'No tasks match your current filters';
      els.emptyDesc.textContent =
        'Try clearing your search or switching back to "All Tasks" to see your saved items.';
      els.emptyActionBtn.textContent = 'Reset Filters';
      els.emptyActionBtn.dataset.emptyMode = 'reset';
    }
    return;
  }

  els.emptyState.classList.remove('is-visible');
  const fragment = document.createDocumentFragment();
  visibleTasks.forEach((task) => {
    fragment.appendChild(createTaskCardElement(task));
  });
  els.taskList.appendChild(fragment);
}

/* ==========================================================================
   Modals (Edit & Confirm)
   ========================================================================== */
function openEditModal(task) {
  els.editIdInput.value = task.id;
  els.editTitleInput.value = task.title;
  els.editDescInput.value = task.description || '';
  els.editDueInput.value = task.dueDate || '';
  els.editCategorySelect.value = task.category || 'Personal';
  els.editPrioritySelect.value = task.priority || 'medium';
  els.editTitleError.textContent = '';
  els.editTitleError.classList.remove('is-visible');
  els.editTitleInput.classList.remove('is-invalid');

  els.editModalBackdrop.classList.add('is-open');
  els.editTitleInput.focus();
}

function closeEditModal() {
  els.editModalBackdrop.classList.remove('is-open');
}

function openConfirmModal(title, message, okLabel, onConfirm) {
  els.confirmModalTitle.textContent = title;
  els.confirmModalMessage.textContent = message;
  els.confirmOkBtn.textContent = okLabel;
  state.confirmCallback = onConfirm;
  els.confirmModalBackdrop.classList.add('is-open');
  els.confirmOkBtn.focus();
}

function closeConfirmModal() {
  els.confirmModalBackdrop.classList.remove('is-open');
  state.confirmCallback = null;
}

/* ==========================================================================
   Sample Tasks Loader (for fresh accounts)
   ========================================================================== */
function loadSampleTasks() {
  const today = getTodayYYYYMMDD();
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const now = Date.now();

  const samples = [
    {
      id: `task_${now}_1`,
      title: 'Plan top 3 goals for today',
      description: 'Focus on the one task that will make the biggest difference before noon.',
      dueDate: today,
      priority: 'high',
      category: 'Work',
      completed: false,
      createdAt: now - 3000,
      updatedAt: now - 3000,
    },
    {
      id: `task_${now}_2`,
      title: 'Drink a tall glass of water & stretch',
      description: 'Quick 5-minute wellness reset between sessions.',
      dueDate: today,
      priority: 'low',
      category: 'Wellness',
      completed: false,
      createdAt: now - 2000,
      updatedAt: now - 2000,
    },
    {
      id: `task_${now}_3`,
      title: 'Organize study notes and highlights',
      description: 'Summarize key concepts into crisp bullet points.',
      dueDate: tomorrow,
      priority: 'medium',
      category: 'Study',
      completed: false,
      createdAt: now - 1000,
      updatedAt: now - 1000,
    },
  ];

  state.tasks = [...samples, ...state.tasks];
  saveTasks();
  renderDashboard();
}

/* ==========================================================================
   Event Wiring
   ========================================================================== */
function initEvents() {
  // Logout
  if (els.logoutBtn) {
    els.logoutBtn.addEventListener('click', () => {
      logoutUser();
    });
  }

  // Refresh Quote
  if (els.refreshQuoteBtn) {
    els.refreshQuoteBtn.addEventListener('click', () => {
      state.quoteIndex = (state.quoteIndex + 1) % QUOTES.length;
      els.quoteText.textContent = QUOTES[state.quoteIndex];
    });
  }

  // Add Task Form
  els.taskTitleInput.addEventListener('input', () => {
    els.taskTitleInput.classList.remove('is-invalid');
    els.taskTitleError.textContent = '';
    els.taskTitleError.classList.remove('is-visible');
  });

  els.addTaskForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const title = els.taskTitleInput.value.trim();
    if (!title) {
      els.taskTitleInput.classList.add('is-invalid');
      els.taskTitleError.textContent = 'Please enter a task title.';
      els.taskTitleError.classList.add('is-visible');
      els.taskTitleInput.focus();
      return;
    }

    const selectedPriority =
      els.addTaskForm.querySelector('input[name="priority"]:checked')?.value || 'medium';

    const now = Date.now();
    const newTask = {
      id: `task_${now}_${Math.random().toString(36).slice(2, 7)}`,
      title,
      description: els.taskDescInput.value.trim(),
      dueDate: els.taskDueInput.value,
      priority: selectedPriority,
      category: els.taskCategorySelect.value || 'Personal',
      completed: false,
      createdAt: now,
      updatedAt: now,
    };

    state.tasks.unshift(newTask);
    saveTasks();
    els.addTaskForm.reset();
    // Restore default medium priority radio
    const mediumRadio = els.addTaskForm.querySelector('input[name="priority"][value="medium"]');
    if (mediumRadio) mediumRadio.checked = true;

    renderDashboard();
    els.taskTitleInput.focus();
  });

  // Search
  els.searchInput.addEventListener('input', () => {
    state.search = els.searchInput.value;
    els.clearSearchBtn.classList.toggle('is-visible', Boolean(state.search));
    renderDashboard();
  });

  els.clearSearchBtn.addEventListener('click', () => {
    state.search = '';
    els.searchInput.value = '';
    els.clearSearchBtn.classList.remove('is-visible');
    renderDashboard();
    els.searchInput.focus();
  });

  // Sort
  els.sortSelect.addEventListener('change', () => {
    state.sort = els.sortSelect.value;
    renderDashboard();
  });

  // Filter Tabs (Event Delegation)
  els.filterTabs.addEventListener('click', (event) => {
    const btn = event.target.closest('.dash-filter-btn');
    if (!btn) return;

    state.filter = btn.dataset.filter || 'all';
    els.filterTabs.querySelectorAll('.dash-filter-btn').forEach((tab) => {
      const active = tab === btn;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    renderDashboard();
  });

  // Clear Completed Tasks
  els.clearCompletedBtn.addEventListener('click', () => {
    const completedCount = state.tasks.filter((t) => t.completed).length;
    if (completedCount === 0) return;

    openConfirmModal(
      'Clear Completed Tasks',
      `Remove ${completedCount} completed ${completedCount === 1 ? 'task' : 'tasks'} from your list?`,
      'Clear Completed',
      () => {
        state.tasks = state.tasks.filter((t) => !t.completed);
        saveTasks();
        renderDashboard();
      }
    );
  });

  // Empty State Action
  els.emptyActionBtn.addEventListener('click', () => {
    if (els.emptyActionBtn.dataset.emptyMode === 'seed') {
      loadSampleTasks();
    } else {
      state.filter = 'all';
      state.search = '';
      els.searchInput.value = '';
      els.clearSearchBtn.classList.remove('is-visible');
      els.filterTabs.querySelectorAll('.dash-filter-btn').forEach((tab) => {
        const isAll = tab.dataset.filter === 'all';
        tab.classList.toggle('is-active', isAll);
        tab.setAttribute('aria-selected', String(isAll));
      });
      renderDashboard();
    }
  });

  // Task Card Event Delegation (Complete, Edit, Delete)
  els.taskList.addEventListener('click', (event) => {
    const actionBtn = event.target.closest('[data-action]');
    if (!actionBtn) return;

    const card = actionBtn.closest('.task-card');
    if (!card) return;
    const taskId = card.dataset.taskId;
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;

    const action = actionBtn.dataset.action;

    if (action === 'toggle-complete') {
      const becomingCompleted = !task.completed;
      task.completed = becomingCompleted;
      task.updatedAt = Date.now();
      saveTasks();

      if (becomingCompleted) {
        triggerHeartBurst(actionBtn);
        showRandomCompliment();
      }
      renderDashboard();
    } else if (action === 'edit-task') {
      openEditModal(task);
    } else if (action === 'delete-task') {
      openConfirmModal(
        'Delete Task',
        `Are you sure you want to delete "${task.title}"? This action cannot be undone.`,
        'Delete Task',
        () => {
          state.tasks = state.tasks.filter((t) => t.id !== taskId);
          saveTasks();
          renderDashboard();
        }
      );
    }
  });

  // Edit Modal Handlers
  els.editTitleInput.addEventListener('input', () => {
    els.editTitleInput.classList.remove('is-invalid');
    els.editTitleError.textContent = '';
    els.editTitleError.classList.remove('is-visible');
  });

  els.editForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const title = els.editTitleInput.value.trim();
    if (!title) {
      els.editTitleInput.classList.add('is-invalid');
      els.editTitleError.textContent = 'Task title cannot be empty.';
      els.editTitleError.classList.add('is-visible');
      els.editTitleInput.focus();
      return;
    }

    const id = els.editIdInput.value;
    const target = state.tasks.find((t) => t.id === id);
    if (target) {
      target.title = title;
      target.description = els.editDescInput.value.trim();
      target.dueDate = els.editDueInput.value;
      target.category = els.editCategorySelect.value || 'Personal';
      target.priority = els.editPrioritySelect.value || 'medium';
      target.updatedAt = Date.now();
      saveTasks();
    }

    closeEditModal();
    renderDashboard();
  });

  els.editModalClose.addEventListener('click', closeEditModal);
  els.editCancelBtn.addEventListener('click', closeEditModal);
  els.editModalBackdrop.addEventListener('click', (event) => {
    if (event.target === els.editModalBackdrop) closeEditModal();
  });

  // Confirm Modal Handlers
  els.confirmOkBtn.addEventListener('click', () => {
    if (typeof state.confirmCallback === 'function') {
      state.confirmCallback();
    }
    closeConfirmModal();
  });

  els.confirmModalClose.addEventListener('click', closeConfirmModal);
  els.confirmCancelBtn.addEventListener('click', closeConfirmModal);
  els.confirmModalBackdrop.addEventListener('click', (event) => {
    if (event.target === els.confirmModalBackdrop) closeConfirmModal();
  });

  // Escape key closes open modals
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (els.editModalBackdrop.classList.contains('is-open')) {
        closeEditModal();
      }
      if (els.confirmModalBackdrop.classList.contains('is-open')) {
        closeConfirmModal();
      }
    }
  });
}

/* ==========================================================================
   Bootstrap Dashboard
   ========================================================================== */
state.tasks = loadTasks();
initHeaderAndGreeting();
initEvents();
renderDashboard();
