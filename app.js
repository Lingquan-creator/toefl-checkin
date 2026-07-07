const TASKS = [
  {
    id: "listening",
    title: "听力结构训练",
    desc: "完成 1 段 lecture：正常做题 → 补笔记 → 标转折例子 → 1 分钟复述结构。",
    minutes: 30,
  },
  {
    id: "speaking",
    title: "口语录音复盘",
    desc: "完成 4 题：录音 → 转写 → 标停顿/语法/内容空 → 修改 → 复录。",
    minutes: 45,
  },
  {
    id: "writing",
    title: "写作段落或整篇",
    desc: "练 1 个主体段或 1 篇限时写作，重点查主谓一致、句子过长、例子是否具体。",
    minutes: 45,
  },
  {
    id: "reading",
    title: "阅读保温/词汇",
    desc: "完成 1 篇阅读复盘或整理 20 个托福核心词，找原文证据和干扰项。",
    minutes: 30,
  },
  {
    id: "review",
    title: "每日错因复盘",
    desc: "写下今天最影响分数的 1 个问题，以及明天准备怎么修正。",
    minutes: 20,
  },
];

const STORAGE_KEY = "toefl-checkin-v1";
const PLAN_START = "2026-07-07";
const PLAN_END = "2026-08-22";

const $ = (selector) => document.querySelector(selector);

const todayKey = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60 * 1000);
  return local.toISOString().slice(0, 10);
};

const formatDate = (dateKey) => {
  const date = new Date(`${dateKey}T00:00:00`);
  return date.toLocaleDateString("zh-CN", {
    month: "short",
    day: "numeric",
    weekday: "short",
  });
};

const loadData = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
};

const saveData = (data) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

const ensureToday = (data) => {
  const key = todayKey();
  if (!data[key]) {
    data[key] = {
      done: [],
      note: "",
      updatedAt: new Date().toISOString(),
    };
  }
  return data[key];
};

const getPercent = (entry) => Math.round((entry.done.length / TASKS.length) * 100);

const getMinutes = (entry) =>
  TASKS.filter((task) => entry.done.includes(task.id)).reduce((sum, task) => sum + task.minutes, 0);

const calculateStreak = (data) => {
  let streak = 0;
  const cursor = new Date(`${todayKey()}T00:00:00`);

  while (true) {
    const key = cursor.toISOString().slice(0, 10);
    if (!data[key] || getPercent(data[key]) < 100) break;
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
};

const renderTasks = () => {
  const data = loadData();
  const entry = ensureToday(data);
  saveData(data);

  const list = $("#taskList");
  const template = $("#taskTemplate");
  list.innerHTML = "";

  TASKS.forEach((task) => {
    const item = template.content.cloneNode(true);
    const article = item.querySelector(".task");
    const button = item.querySelector(".check");

    article.classList.toggle("done", entry.done.includes(task.id));
    item.querySelector("h3").textContent = task.title;
    item.querySelector("p").textContent = task.desc;
    item.querySelector(".minutes").textContent = `${task.minutes} min`;

    button.addEventListener("click", () => {
      const fresh = loadData();
      const today = ensureToday(fresh);
      today.done = today.done.includes(task.id)
        ? today.done.filter((id) => id !== task.id)
        : [...today.done, task.id];
      today.updatedAt = new Date().toISOString();
      saveData(fresh);
      render();
    });

    list.appendChild(item);
  });

  $("#dailyNote").value = entry.note || "";
};

const renderStats = () => {
  const data = loadData();
  const entry = ensureToday(data);
  const percent = getPercent(entry);

  $("#todayLabel").textContent = formatDate(todayKey());
  $("#progressText").textContent = `${percent}%`;
  $("#progressBar").style.width = `${percent}%`;

  $("#streakDays").textContent = calculateStreak(data);

  const currentMonth = todayKey().slice(0, 7);
  const monthDone = Object.entries(data).filter(
    ([key, value]) => key.startsWith(currentMonth) && getPercent(value) === 100
  ).length;
  $("#monthDone").textContent = monthDone;

  const totalMinutes = Object.values(data).reduce((sum, entry) => sum + getMinutes(entry), 0);
  $("#totalMinutes").textContent = totalMinutes;
};

const renderCalendar = () => {
  const data = loadData();
  const grid = $("#calendarGrid");
  grid.innerHTML = "";

  const start = new Date(`${PLAN_START}T00:00:00`);
  const end = new Date(`${PLAN_END}T00:00:00`);
  const current = todayKey();

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const key = d.toISOString().slice(0, 10);
    const entry = data[key] || { done: [], note: "" };
    const percent = getPercent(entry);
    const level = percent === 0 ? 0 : percent < 40 ? 1 : percent < 80 ? 2 : percent < 100 ? 3 : 4;

    const cell = document.createElement("div");
    cell.className = "day-cell";
    cell.dataset.level = level;
    cell.title = `${key}：${percent}%`;
    cell.innerHTML = `<strong>${d.getMonth() + 1}/${d.getDate()}</strong><span>${percent}%</span>`;

    if (key === current) {
      cell.setAttribute("aria-current", "date");
    }

    grid.appendChild(cell);
  }
};

const bindEvents = () => {
  $("#noteForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = loadData();
    const entry = ensureToday(data);
    entry.note = $("#dailyNote").value.trim();
    entry.updatedAt = new Date().toISOString();
    saveData(data);
    render();
  });

  $("#resetToday").addEventListener("click", () => {
    const data = loadData();
    data[todayKey()] = {
      done: [],
      note: "",
      updatedAt: new Date().toISOString(),
    };
    saveData(data);
    render();
  });

  $("#exportData").addEventListener("click", () => {
    const data = loadData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `toefl-checkin-${todayKey()}.json`;
    link.click();

    URL.revokeObjectURL(url);
  });
};

const render = () => {
  renderTasks();
  renderStats();
  renderCalendar();
};

bindEvents();
render();
