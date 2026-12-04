"use strict";

const STORAGE_KEY = "focusboard.tasks.v2";
const THEME_KEY = "focusboard.theme";

const form = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const emptyMsg = document.getElementById("empty");
const clearBtn = document.getElementById("clearBtn");
const themeBtn = document.getElementById("themeBtn");
const counter = document.getElementById("counter");
const barFill = document.getElementById("barFill");
const bar = document.querySelector(".bar");
const chips = document.querySelectorAll(".chip");

let tasks = loadTasks();
let filter = "all";

/* ---------- [STORAGE] localStorage (Issue A) ---------- */
function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const data = raw ? JSON.parse(raw) : [];
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.warn("Could not read saved tasks:", err);
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (err) {
    console.warn("Could not save tasks:", err);
  }
}

/* ---------- [COUNTER] live remaining tasks (Issue B) ---------- */
function updateCounter() {
  const total = tasks.length;
  const left = tasks.filter((t) => !t.done).length;
  const percent = total ? Math.round(((total - left) / total) * 100) : 0;

  if (total === 0) counter.textContent = "No tasks yet";
  else if (left === 0) counter.textContent = "All done. Nice work!";
  else counter.textContent = `${left} ${left === 1 ? "task" : "tasks"} left`;

  barFill.style.width = percent + "%";
  bar.setAttribute("aria-valuenow", String(percent));
  clearBtn.disabled = total - left === 0;
}

/* ---------- Rendering ---------- */
function render() {
  const visible = tasks.filter((t) =>
    filter === "all" ? true : filter === "done" ? t.done : !t.done
  );

  taskList.replaceChildren(...visible.map(createItem));
  emptyMsg.hidden = visible.length > 0;
  updateCounter();
}

function createItem(task) {
  const li = document.createElement("li");
  li.classList.toggle("done", task.done);

  const check = document.createElement("input");
  check.type = "checkbox";
  check.checked = task.done;
  check.setAttribute("aria-label", `Mark "${task.text}" as done`);
  check.addEventListener("change", () => toggleTask(task.id));

  const text = document.createElement("span");
  text.className = "text";
  text.textContent = task.text;
  text.addEventListener("click", () => toggleTask(task.id));

  const del = document.createElement("button");
  del.type = "button";
  del.className = "del";
  del.textContent = "×";
  del.setAttribute("aria-label", `Delete "${task.text}"`);
  del.addEventListener("click", () => deleteTask(task.id));

  li.append(check, text, del);
  return li;
}

/* ---------- Actions ---------- */
function commit() {
  saveTasks();
  render();
}

function addTask(text) {
  tasks.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), text, done: false });
  commit();
}

function toggleTask(id) {
  const t = tasks.find((x) => x.id === id);
  if (t) t.done = !t.done;
  commit();
}

function deleteTask(id) {
  tasks = tasks.filter((x) => x.id !== id);
  commit();
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;
  addTask(text);
  taskInput.value = "";
  taskInput.focus();
});

clearBtn.addEventListener("click", () => {
  tasks = tasks.filter((t) => !t.done);
  commit();
});

chips.forEach((chip) =>
  chip.addEventListener("click", () => {
    filter = chip.dataset.filter;
    chips.forEach((c) => c.classList.toggle("is-active", c === chip));
    render();
  })
);

/* ---------- Theme (remembered too) ---------- */
function applyTheme(dark) {
  document.body.classList.toggle("dark", dark);
  themeBtn.textContent = dark ? "Light mode" : "Dark mode";
  themeBtn.setAttribute("aria-pressed", String(dark));
}

let savedTheme = null;
try { savedTheme = localStorage.getItem(THEME_KEY); } catch (e) { /* storage unavailable */ }
applyTheme(savedTheme ? savedTheme === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches);

themeBtn.addEventListener("click", () => {
  const dark = !document.body.classList.contains("dark");
  applyTheme(dark);
  try { localStorage.setItem(THEME_KEY, dark ? "dark" : "light"); } catch (e) { /* ignore */ }
});

render();
