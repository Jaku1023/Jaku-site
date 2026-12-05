const STORAGE_KEY = "jaku-study-manager-v1";

const $ = (selector) => document.querySelector(selector);

const elements = {
  today: $("#study-today"),

  total: $("#stat-total"),
  completed: $("#stat-completed"),
  progress: $("#stat-progress"),
  time: $("#stat-time"),

  addToggle: $("#study-add-toggle"),
  form: $("#study-form"),
  formTitle: $("#study-form-title"),
  editId: $("#study-edit-id"),
  name: $("#study-name"),
  subject: $("#study-subject"),
  goal: $("#study-goal"),
  progressInput: $("#study-progress"),
  dueDate: $("#study-due-date"),
  priority: $("#study-priority"),
  memo: $("#study-memo"),
  cancel: $("#study-cancel"),

  list: $("#study-list"),

  timerDisplay: $("#timer-display"),
  timerSubject: $("#timer-subject"),
  timerStart: $("#timer-start"),
  timerStop: $("#timer-stop"),
  timerReset: $("#timer-reset"),
  timerStatus: $("#timer-status"),

  history: $("#study-history"),

  calendar: $("#study-calendar"),
  subjectChart: $("#subject-progress-chart"),
  timeChart: $("#study-time-chart"),
};

const defaultData = {
  subjects: [],
  sessions: [],
  timer: null,
};

let data = loadData();
let calendarDate = new Date();
let timerInterval = null;

// ========================================
// Storage
// ========================================

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      return structuredClone(defaultData);
    }

    const parsed = JSON.parse(saved);

    return {
      subjects: Array.isArray(parsed.subjects) ? parsed.subjects : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      timer: parsed.timer ?? null,
    };
  } catch (error) {
    console.error("Study Manager: データの読み込みに失敗しました。", error);
    return structuredClone(defaultData);
  }
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error("Study Manager: データの保存に失敗しました。", error);
    alert(
      "データを保存できませんでした。ブラウザの保存容量を確認してください。",
    );
    return false;
  }
}

// ========================================
// Utilities
// ========================================

function createId() {
  return crypto.randomUUID();
}

function formatDate(dateString) {
  if (!dateString) return "期日なし";

  const date = new Date(`${dateString}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return "日付不明";
  }

  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

function getTodayString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDuration(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  return [
    String(hours).padStart(2, "0"),
    String(minutes).padStart(2, "0"),
    String(remainingSeconds).padStart(2, "0"),
  ].join(":");
}

function formatTotalTime(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (hours === 0) {
    return `${minutes}分`;
  }

  return `${hours}時間${minutes}分`;
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);

  if (className) {
    element.className = className;
  }

  if (text !== undefined) {
    element.textContent = text;
  }

  return element;
}

function getSubjectName(subjectId) {
  return (
    data.subjects.find((item) => item.id === subjectId)?.name ??
    "削除済みの学習項目"
  );
}

// ========================================
// Dashboard
// ========================================

function renderDashboard() {
  const total = data.subjects.length;

  const completed = data.subjects.filter(
    (item) => item.progress === 100,
  ).length;

  const average = total
    ? Math.round(
        data.subjects.reduce((sum, item) => sum + item.progress, 0) / total,
      )
    : 0;

  const totalSeconds = data.sessions.reduce(
    (sum, session) => sum + session.duration,
    0,
  );

  elements.total.textContent = total;
  elements.completed.textContent = completed;
  elements.progress.textContent = `${average}%`;
  elements.time.textContent = `${Math.floor(totalSeconds / 3600)}h`;

  elements.today.textContent = new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short",
  }).format(new Date());
}

// ========================================
// Subject form
// ========================================

function openForm(subject = null) {
  elements.form.hidden = false;

  if (subject) {
    elements.formTitle.textContent = "学習項目を編集";
    elements.editId.value = subject.id;
    elements.name.value = subject.name;
    elements.subject.value = subject.subject;
    elements.goal.value = subject.goal;
    elements.progressInput.value = subject.progress;
    elements.dueDate.value = subject.dueDate ?? "";
    elements.priority.value = subject.priority;
    elements.memo.value = subject.memo ?? "";
  } else {
    elements.form.reset();
    elements.formTitle.textContent = "新しい学習項目";
    elements.editId.value = "";
    elements.progressInput.value = "0";
    elements.priority.value = "normal";
  }

  elements.name.focus();
  elements.form.scrollIntoView({
    behavior: "smooth",
    block: "nearest",
  });
}

function closeForm() {
  elements.form.reset();
  elements.form.hidden = true;
  elements.editId.value = "";
}

function handleFormSubmit(event) {
  event.preventDefault();

  const name = elements.name.value.trim();
  const subject = elements.subject.value;
  const goal = elements.goal.value.trim();
  const progress = Number(elements.progressInput.value);
  const dueDate = elements.dueDate.value;
  const priority = elements.priority.value;
  const memo = elements.memo.value.trim();

  if (!name || !subject || !goal) {
    alert("学習項目名・教科・目標を入力してください。");
    return;
  }

  if (!Number.isInteger(progress) || progress < 0 || progress > 100) {
    alert("進捗率は0〜100の整数で入力してください。");
    return;
  }

  const editingId = elements.editId.value;

  if (editingId) {
    const target = data.subjects.find((item) => item.id === editingId);

    if (!target) {
      alert("編集対象が見つかりませんでした。");
      return;
    }

    Object.assign(target, {
      name,
      subject,
      goal,
      progress,
      dueDate,
      priority,
      memo,
      updatedAt: Date.now(),
    });
  } else {
    data.subjects.push({
      id: createId(),
      name,
      subject,
      goal,
      progress,
      dueDate,
      priority,
      memo,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  }

  if (!saveData()) return;

  closeForm();
  renderAll();
}

// ========================================
// Subject list
// ========================================

function renderSubjects() {
  elements.list.replaceChildren();

  const priorityOrder = {
    high: 0,
    normal: 1,
    low: 2,
  };

  const subjects = [...data.subjects].sort((a, b) => {
    const priorityDifference =
      priorityOrder[a.priority] - priorityOrder[b.priority];

    if (priorityDifference !== 0) {
      return priorityDifference;
    }

    if (a.dueDate && b.dueDate) {
      return a.dueDate.localeCompare(b.dueDate);
    }

    if (a.dueDate) return -1;
    if (b.dueDate) return 1;

    return b.createdAt - a.createdAt;
  });

  if (subjects.length === 0) {
    elements.list.append(
      createElement("p", "study-empty", "まだ学習項目がありません。"),
    );
    return;
  }

  subjects.forEach((subject) => {
    const card = createElement("article", "study-item");

    const header = createElement("div", "study-item-header");
    const titleArea = createElement("div", "study-item-title");

    titleArea.append(createElement("h3", "", subject.name));

    const meta = createElement("div", "study-item-meta");

    meta.append(createElement("span", "study-tag", subject.subject));

    const priorityLabels = {
      high: "優先度：高",
      normal: "優先度：普通",
      low: "優先度：低",
    };

    const priority = createElement(
      "span",
      `study-tag study-priority-${subject.priority}`,
      priorityLabels[subject.priority] ?? "優先度：普通",
    );

    meta.append(priority);

    titleArea.append(meta);

    header.append(titleArea);
    card.append(header);

    const progressInfo = createElement("div", "study-progress-info");

    progressInfo.append(
      createElement("span", "", "進捗"),
      createElement("strong", "", `${subject.progress}%`),
    );

    const progressTrack = createElement("div", "study-progress-track");
    const progressFill = createElement("div", "study-progress-fill");

    progressFill.style.width = `${subject.progress}%`;

    progressTrack.append(progressFill);

    card.append(progressInfo, progressTrack);

    card.append(
      createElement("p", "study-item-goal", `目標：${subject.goal}`),
      createElement(
        "p",
        "study-item-goal",
        `期日：${formatDate(subject.dueDate)}`,
      ),
    );

    if (subject.memo) {
      card.append(
        createElement("p", "study-item-memo", `メモ：${subject.memo}`),
      );
    }

    const actions = createElement("div", "study-item-actions");

    const editButton = createElement("button", "", "編集");
    editButton.type = "button";
    editButton.addEventListener("click", () => openForm(subject));

    const deleteButton = createElement("button", "", "削除");
    deleteButton.type = "button";
    deleteButton.addEventListener("click", () => {
      deleteSubject(subject.id);
    });

    actions.append(editButton, deleteButton);
    card.append(actions);

    elements.list.append(card);
  });
}

function deleteSubject(id) {
  const subject = data.subjects.find((item) => item.id === id);

  if (!subject) return;

  const confirmed = confirm(
    `「${subject.name}」を削除しますか？\n学習履歴は削除されません。`,
  );

  if (!confirmed) return;

  data.subjects = data.subjects.filter((item) => item.id !== id);

  if (data.timer?.subjectId === id) {
    data.timer = null;
    stopTimerInterval();
  }

  if (!saveData()) return;

  closeForm();
  renderAll();
}

// ========================================
// Timer
// ========================================

function getElapsedSeconds() {
  if (!data.timer) return 0;

  return Math.max(0, Math.floor((Date.now() - data.timer.startedAt) / 1000));
}

function updateTimerDisplay() {
  const elapsed = getElapsedSeconds();

  elements.timerDisplay.textContent = formatDuration(elapsed);
}

function startTimerInterval() {
  stopTimerInterval();

  timerInterval = window.setInterval(() => {
    updateTimerDisplay();
  }, 1000);
}

function stopTimerInterval() {
  if (timerInterval !== null) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function renderTimerState() {
  const running = Boolean(data.timer);

  elements.timerStart.disabled = running;
  elements.timerStop.disabled = !running;
  elements.timerReset.disabled = !running;

  elements.timerSubject.disabled = running;

  if (running) {
    const name = getSubjectName(data.timer.subjectId);

    elements.timerStatus.textContent = `学習中：${name}`;
    updateTimerDisplay();
    startTimerInterval();
  } else {
    elements.timerStatus.textContent = "待機中";
    elements.timerDisplay.textContent = "00:00:00";
    stopTimerInterval();
  }
}

function handleTimerStart() {
  const subjectId = elements.timerSubject.value;

  if (!subjectId) {
    alert("学習する項目を選択してください。");
    return;
  }

  const exists = data.subjects.some((item) => item.id === subjectId);

  if (!exists) {
    alert("選択した学習項目が見つかりません。");
    return;
  }

  data.timer = {
    subjectId,
    startedAt: Date.now(),
  };

  if (!saveData()) {
    data.timer = null;
    return;
  }

  renderTimerState();
}

function handleTimerStop() {
  if (!data.timer) return;

  const elapsed = getElapsedSeconds();

  if (elapsed < 1) {
    alert("1秒以上学習してから終了してください。");
    return;
  }

  const session = {
    id: createId(),
    subjectId: data.timer.subjectId,
    subjectName: getSubjectName(data.timer.subjectId),
    duration: elapsed,
    date: getTodayString(),
    createdAt: Date.now(),
  };

  data.sessions.unshift(session);
  data.timer = null;

  if (!saveData()) {
    data.sessions.shift();
    data.timer = {
      subjectId: session.subjectId,
      startedAt: Date.now() - elapsed * 1000,
    };
    return;
  }

  renderAll();
}

function handleTimerReset() {
  if (!data.timer) return;

  const confirmed = confirm(
    "現在のタイマーを破棄してリセットしますか？\n学習時間としては保存されません。",
  );

  if (!confirmed) return;

  data.timer = null;

  if (!saveData()) return;

  renderTimerState();
}

// ========================================
// Timer subject options
// ========================================

function renderTimerOptions() {
  const selectedId = elements.timerSubject.value;

  elements.timerSubject.replaceChildren();

  const placeholder = createElement("option", "", "学習項目を選択してください");

  placeholder.value = "";
  elements.timerSubject.append(placeholder);

  data.subjects.forEach((subject) => {
    const option = createElement("option", "", subject.name);
    option.value = subject.id;

    elements.timerSubject.append(option);
  });

  if (data.subjects.some((item) => item.id === selectedId)) {
    elements.timerSubject.value = selectedId;
  }
}

// ========================================
// Study history
// ========================================

function renderHistory() {
  elements.history.replaceChildren();

  const sessions = [...data.sessions]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 10);

  if (sessions.length === 0) {
    elements.history.append(
      createElement("p", "study-empty", "学習記録はまだありません。"),
    );
    return;
  }

  sessions.forEach((session) => {
    const item = createElement("div", "study-history-item");

    const name = createElement(
      "span",
      "",
      `${session.subjectName} · ${formatDate(session.date)}`,
    );

    const duration = createElement(
      "strong",
      "",
      formatTotalTime(session.duration),
    );

    item.append(name, duration);
    elements.history.append(item);
  });
}

// ========================================
// Calendar
// ========================================

function renderCalendar() {
  elements.calendar.replaceChildren();

  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();

  const firstDay = new Date(year, month, 1);
  const lastDate = new Date(year, month + 1, 0).getDate();

  const startOffset = (firstDay.getDay() + 6) % 7;

  const header = createElement("div", "study-calendar-header");

  const previousButton = createElement("button", "", "←");
  previousButton.type = "button";
  previousButton.setAttribute("aria-label", "前の月");

  previousButton.addEventListener("click", () => {
    calendarDate = new Date(year, month - 1, 1);
    renderCalendar();
  });

  const title = createElement("h3", "", `${year}年 ${month + 1}月`);

  const nextButton = createElement("button", "", "→");
  nextButton.type = "button";
  nextButton.setAttribute("aria-label", "次の月");

  nextButton.addEventListener("click", () => {
    calendarDate = new Date(year, month + 1, 1);
    renderCalendar();
  });

  header.append(previousButton, title, nextButton);

  const grid = createElement("div", "study-calendar-grid");

  ["月", "火", "水", "木", "金", "土", "日"].forEach((day) => {
    grid.append(createElement("div", "study-calendar-weekday", day));
  });

  for (let i = 0; i < startOffset; i++) {
    grid.append(createElement("div", "study-calendar-day is-empty"));
  }

  for (let day = 1; day <= lastDate; day++) {
    const dateString = [
      year,
      String(month + 1).padStart(2, "0"),
      String(day).padStart(2, "0"),
    ].join("-");

    const dueSubjects = data.subjects.filter(
      (subject) => subject.dueDate === dateString,
    );

    const cell = createElement("div", "study-calendar-day");

    if (dateString === getTodayString()) {
      cell.classList.add("is-today");
    }

    if (dueSubjects.length > 0) {
      cell.classList.add("has-due");
    }

    cell.append(createElement("span", "", day));

    if (dueSubjects.length > 0) {
      cell.append(createElement("small", "", `${dueSubjects.length}件`));

      cell.title = dueSubjects.map((subject) => subject.name).join("、");
    }

    grid.append(cell);
  }

  elements.calendar.append(header, grid);
}

// ========================================
// Analytics
// ========================================

function renderSubjectChart() {
  elements.subjectChart.replaceChildren();

  const groups = {};

  data.subjects.forEach((subject) => {
    if (!groups[subject.subject]) {
      groups[subject.subject] = {
        total: 0,
        count: 0,
      };
    }

    groups[subject.subject].total += subject.progress;
    groups[subject.subject].count += 1;
  });

  const entries = Object.entries(groups);

  if (entries.length === 0) {
    elements.subjectChart.append(
      createElement("p", "study-empty", "学習項目を登録すると表示されます。"),
    );
    return;
  }

  entries.forEach(([name, group]) => {
    const average = Math.round(group.total / group.count);

    const row = createElement("div", "study-chart-row");
    const label = createElement("span", "", name);
    const value = createElement("strong", "", `${average}%`);

    const track = createElement("div", "study-chart-track");
    const bar = createElement("div", "study-chart-bar");

    bar.style.width = `${average}%`;

    track.append(bar);
    row.append(label, track, value);

    elements.subjectChart.append(row);
  });
}

function renderTimeChart() {
  elements.timeChart.replaceChildren();

  const days = [];

  for (let offset = 6; offset >= 0; offset--) {
    const date = new Date();

    date.setDate(date.getDate() - offset);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    const dateString = `${year}-${month}-${day}`;

    const seconds = data.sessions
      .filter((session) => session.date === dateString)
      .reduce((sum, session) => sum + session.duration, 0);

    days.push({
      label: `${date.getMonth() + 1}/${date.getDate()}`,
      seconds,
    });
  }

  const maxSeconds = Math.max(...days.map((day) => day.seconds), 1);

  const chart = createElement("div", "study-time-bars");

  days.forEach((day) => {
    const column = createElement("div", "study-time-column");

    const area = createElement("div", "study-time-bar-area");
    const bar = createElement("div", "study-time-bar");

    const height =
      day.seconds > 0 ? Math.max((day.seconds / maxSeconds) * 100, 4) : 0;

    bar.style.height = `${height}%`;

    area.append(bar);

    const label = createElement("small", "", day.label);

    column.append(area, label);

    column.title = `${day.label}：${formatTotalTime(day.seconds)}`;

    chart.append(column);
  });

  elements.timeChart.append(chart);
}

// ========================================
// Render all
// ========================================

function renderAll() {
  renderDashboard();
  renderSubjects();
  renderTimerOptions();
  renderTimerState();
  renderHistory();
  renderCalendar();
  renderSubjectChart();
  renderTimeChart();
}

// ========================================
// Event listeners
// ========================================

elements.addToggle.addEventListener("click", () => {
  if (elements.form.hidden) {
    openForm();
  } else {
    closeForm();
  }
});

elements.form.addEventListener("submit", handleFormSubmit);

elements.cancel.addEventListener("click", closeForm);

elements.timerStart.addEventListener("click", handleTimerStart);
elements.timerStop.addEventListener("click", handleTimerStop);
elements.timerReset.addEventListener("click", handleTimerReset);

// ========================================
// Initialize
// ========================================

renderAll();

if (data.timer) {
  updateTimerDisplay();
  startTimerInterval();
}
