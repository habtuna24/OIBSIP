const form = document.getElementById("form");
const input = document.getElementById("input");
const KEY = "oib-todo-tasks";

let tasks = load();
let editingId = null;

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(tasks));
  } catch {
    // Storage can be blocked; the app still works until the page closes.
  }
}

const formatTime = (ms) => new Date(ms).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });

function makeButton(label, className, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.className = className;
  button.addEventListener("click", onClick);
  return button;
}

function commit() {
  save();
  render();
}

function saveEdit(task, value) {
  if (value.trim()) task.text = value.trim();
  editingId = null;
  commit();
}

function createItem(task) {
  const item = document.createElement("li");
  const body = document.createElement("div");
  body.className = "body";
  const actions = document.createElement("div");
  actions.className = "actions";

  if (task.id === editingId) {
    const field = document.createElement("input");
    field.className = "edit-field";
    field.value = task.text;
    field.maxLength = 120;
    field.setAttribute("aria-label", "Edit task");
    field.addEventListener("keydown", (event) => {
      if (event.key === "Enter") saveEdit(task, field.value);
      if (event.key === "Escape") { editingId = null; render(); }
    });
    body.append(field);
    actions.append(
      makeButton("Save", "primary", () => saveEdit(task, field.value)),
      makeButton("Cancel", "", () => { editingId = null; render(); })
    );
  } else {
    const text = document.createElement("p");
    text.textContent = task.text; // textContent prevents HTML injection
    const time = document.createElement("small");
    time.textContent = "Added " + formatTime(task.added) +
      (task.completed ? " · Done " + formatTime(task.completed) : "");
    body.append(text, time);
    actions.append(
      makeButton(task.completed ? "Undo" : "Complete", "primary", () => {
        task.completed = task.completed ? null : Date.now();
        commit();
      }),
      makeButton("Edit", "", () => { editingId = task.id; render(); }),
      makeButton("Delete", "danger", () => {
        tasks = tasks.filter((t) => t.id !== task.id);
        commit();
      })
    );
  }
  item.append(body, actions);
  return item;
}

function renderList(listId, list, emptyText) {
  const element = document.getElementById(listId);
  element.replaceChildren(...list.map(createItem));
  if (!list.length) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = emptyText;
    element.append(empty);
  }
}

function render() {
  const pending = tasks.filter((t) => !t.completed);
  const done = tasks.filter((t) => t.completed);
  renderList("pending", pending, "Nothing pending. Add a task above.");
  renderList("done", done, "No completed tasks yet.");
  document.getElementById("pendingCount").textContent = pending.length + " pending";
  document.getElementById("doneCount").textContent = done.length + " completed";
  const field = document.querySelector(".edit-field");
  if (field) field.focus();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  tasks.push({ id: Date.now() + "-" + Math.random().toString(36).slice(2), text, added: Date.now(), completed: null });
  input.value = "";
  commit();
});

render();
