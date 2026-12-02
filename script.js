"use strict";

/* ---------- Storage ---------- */
const STORAGE_KEY = "workflow_data_v1";

function sampleData() {
  const d = (offset) => {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    return date.toISOString().slice(0, 10);
  };
  return {
    employees: [
      { id: 1, name: "Anita Sharma", role: "Frontend Developer" },
      { id: 2, name: "Ramesh Thapa", role: "Backend Developer" },
      { id: 3, name: "Sita Gurung", role: "QA Engineer" }
    ],
    tasks: [
      { id: 1, title: "Design login page", desc: "Create responsive login UI", employeeId: 1, priority: "High", deadline: d(3), status: "In Progress" },
      { id: 2, title: "Build REST API", desc: "Endpoints for users and tasks", employeeId: 2, priority: "High", deadline: d(7), status: "To Do" },
      { id: 3, title: "Write test cases", desc: "Cover main workflows", employeeId: 3, priority: "Medium", deadline: d(-2), status: "To Do" },
      { id: 4, title: "Fix navbar bug", desc: "Menu overlaps on mobile", employeeId: 1, priority: "Low", deadline: d(-5), status: "Completed" }
    ]
  };
}

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && saved.employees && saved.tasks) return saved;
  } catch (e) { /* ignore corrupted data */ }
  return sampleData();
}

let data = loadData();
function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }

/* ---------- Helpers ---------- */
const $ = (id) => document.getElementById(id);
const STATUSES = ["To Do", "In Progress", "Completed"];

function esc(text) {
  const div = document.createElement("div");
  div.textContent = text == null ? "" : String(text);
  return div.innerHTML;
}
function today() { return new Date().toISOString().slice(0, 10); }
function isOverdue(task) { return task.status !== "Completed" && task.deadline < today(); }
function empName(id) {
  const e = data.employees.find((x) => x.id === id);
  return e ? e.name : "Unassigned";
}
function nextId(list) { return list.length ? Math.max(...list.map((x) => x.id)) + 1 : 1; }
function pct(done, total) { return total ? Math.round((done / total) * 100) : 0; }

/* ---------- Navigation ---------- */
document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    btn.classList.add("active");
    $(btn.dataset.view).classList.add("active");
    renderAll();
  });
});

/* ---------- Dashboard ---------- */
function renderDashboard() {
  const t = data.tasks;
  const done = t.filter((x) => x.status === "Completed").length;
  $("statTotal").textContent = t.length;
  $("statTodo").textContent = t.filter((x) => x.status === "To Do").length;
  $("statProgress").textContent = t.filter((x) => x.status === "In Progress").length;
  $("statDone").textContent = done;
  $("statOverdue").textContent = t.filter(isOverdue).length;

  const p = pct(done, t.length);
  $("overallBar").style.width = p + "%";
  $("overallText").textContent = `${p}% of tasks completed (${done} of ${t.length})`;

  const upcoming = t
    .filter((x) => x.status !== "Completed")
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .slice(0, 5);
  $("upcomingList").innerHTML = upcoming.length
    ? upcoming.map((x) => `
        <li>
          <span>${esc(x.title)} <small class="muted">– ${esc(empName(x.employeeId))}</small></span>
          <span class="${isOverdue(x) ? "late" : ""}">${esc(x.deadline)}${isOverdue(x) ? " (overdue)" : ""}</span>
        </li>`).join("")
    : '<li class="muted">No pending tasks.</li>';
}

/* ---------- Employee dropdowns ---------- */
function renderEmployeeSelects() {
  const options = data.employees.map((e) => `<option value="${e.id}">${esc(e.name)}</option>`).join("");
  const current = $("taskEmployee").value;
  $("taskEmployee").innerHTML = options || '<option value="">Add an employee first</option>';
  if (current) $("taskEmployee").value = current;

  const filterCurrent = $("filterEmployee").value;
  $("filterEmployee").innerHTML = '<option value="">All employees</option>' + options;
  $("filterEmployee").value = filterCurrent;
}

/* ---------- Tasks ---------- */
function renderTasks() {
  const q = $("searchBox").value.trim().toLowerCase();
  const status = $("filterStatus").value;
  const emp = $("filterEmployee").value;

  const list = data.tasks
    .filter((t) => !q || t.title.toLowerCase().includes(q) || (t.desc || "").toLowerCase().includes(q))
    .filter((t) => !status || t.status === status)
    .filter((t) => !emp || String(t.employeeId) === emp)
    .sort((a, b) => a.deadline.localeCompare(b.deadline));

  $("taskTable").innerHTML = list.length
    ? list.map((t) => `
      <tr class="${isOverdue(t) ? "overdue" : ""}">
        <td><strong>${esc(t.title)}</strong><small>${esc(t.desc)}</small></td>
        <td>${esc(empName(t.employeeId))}</td>
        <td><span class="badge ${esc(t.priority)}">${esc(t.priority)}</span></td>
        <td class="${isOverdue(t) ? "late" : ""}">${esc(t.deadline)}</td>
        <td>
          <select onchange="changeStatus(${t.id}, this.value)">
            ${STATUSES.map((s) => `<option ${s === t.status ? "selected" : ""}>${s}</option>`).join("")}
          </select>
        </td>
        <td>
          <button class="btn small" onclick="editTask(${t.id})">Edit</button>
          <button class="btn small delete" onclick="deleteTask(${t.id})">Delete</button>
        </td>
      </tr>`).join("")
    : '<tr><td colspan="6" class="empty">No tasks found.</td></tr>';
}

function resetTaskForm() {
  $("taskForm").reset();
  $("taskId").value = "";
  $("taskSubmit").textContent = "Add Task";
  $("taskCancel").classList.add("hidden");
  $("taskDeadline").min = "";
}

$("taskForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!data.employees.length) { alert("Please add an employee first."); return; }

  const id = $("taskId").value;
  const task = {
    title: $("taskTitle").value.trim(),
    desc: $("taskDesc").value.trim(),
    employeeId: Number($("taskEmployee").value),
    priority: $("taskPriority").value,
    deadline: $("taskDeadline").value
  };
  if (!task.title) return;

  if (id) {
    const existing = data.tasks.find((t) => t.id === Number(id));
    Object.assign(existing, task);
  } else {
    data.tasks.push({ id: nextId(data.tasks), status: "To Do", ...task });
  }
  save();
  resetTaskForm();
  renderAll();
});

$("taskCancel").addEventListener("click", resetTaskForm);

function editTask(id) {
  const t = data.tasks.find((x) => x.id === id);
  if (!t) return;
  $("taskId").value = t.id;
  $("taskTitle").value = t.title;
  $("taskDesc").value = t.desc || "";
  $("taskEmployee").value = t.employeeId;
  $("taskPriority").value = t.priority;
  $("taskDeadline").value = t.deadline;
  $("taskSubmit").textContent = "Update Task";
  $("taskCancel").classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function changeStatus(id, status) {
  const t = data.tasks.find((x) => x.id === id);
  if (t) { t.status = status; save(); renderAll(); }
}

function deleteTask(id) {
  if (!confirm("Delete this task?")) return;
  data.tasks = data.tasks.filter((t) => t.id !== id);
  save();
  renderAll();
}

["searchBox", "filterStatus", "filterEmployee"].forEach((id) =>
  $(id).addEventListener("input", renderTasks)
);

/* ---------- Employees ---------- */
function renderEmployees() {
  $("empTable").innerHTML = data.employees.length
    ? data.employees.map((e) => {
        const count = data.tasks.filter((t) => t.employeeId === e.id).length;
        return `
        <tr>
          <td>${esc(e.name)}</td>
          <td>${esc(e.role)}</td>
          <td>${count}</td>
          <td><button class="btn small delete" onclick="deleteEmployee(${e.id})">Remove</button></td>
        </tr>`;
      }).join("")
    : '<tr><td colspan="4" class="empty">No employees yet.</td></tr>';
}

$("empForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("empName").value.trim();
  const role = $("empRole").value.trim();
  if (!name || !role) return;
  data.employees.push({ id: nextId(data.employees), name, role });
  save();
  $("empForm").reset();
  renderAll();
});

function deleteEmployee(id) {
  const count = data.tasks.filter((t) => t.employeeId === id).length;
  const msg = count
    ? `This employee has ${count} task(s). Removing them will also delete those tasks. Continue?`
    : "Remove this employee?";
  if (!confirm(msg)) return;
  data.employees = data.employees.filter((e) => e.id !== id);
  data.tasks = data.tasks.filter((t) => t.employeeId !== id);
  save();
  renderAll();
}

/* ---------- Reports ---------- */
function reportRows() {
  return data.employees.map((e) => {
    const t = data.tasks.filter((x) => x.employeeId === e.id);
    const done = t.filter((x) => x.status === "Completed").length;
    return {
      name: e.name,
      total: t.length,
      todo: t.filter((x) => x.status === "To Do").length,
      progress: t.filter((x) => x.status === "In Progress").length,
      done,
      overdue: t.filter(isOverdue).length,
      percent: pct(done, t.length)
    };
  });
}

function renderReports() {
  $("reportDate").textContent = "Generated on " + new Date().toLocaleString();
  const rows = reportRows();
  $("reportTable").innerHTML = rows.length
    ? rows.map((r) => `
      <tr>
        <td>${esc(r.name)}</td>
        <td>${r.total}</td>
        <td>${r.todo}</td>
        <td>${r.progress}</td>
        <td>${r.done}</td>
        <td class="${r.overdue ? "late" : ""}">${r.overdue}</td>
        <td>
          <div class="bar small"><div class="bar-fill" style="width:${r.percent}%"></div></div>
          <small>${r.percent}%</small>
        </td>
      </tr>`).join("")
    : '<tr><td colspan="7" class="empty">No data to report.</td></tr>';
}

function csvCell(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }

$("exportCsv").addEventListener("click", () => {
  const header = ["Task", "Description", "Assigned To", "Priority", "Deadline", "Status", "Overdue"];
  const lines = data.tasks.map((t) =>
    [t.title, t.desc, empName(t.employeeId), t.priority, t.deadline, t.status, isOverdue(t) ? "Yes" : "No"]
      .map(csvCell).join(",")
  );
  const csv = [header.map(csvCell).join(","), ...lines].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "task-report.csv";
  a.click();
  URL.revokeObjectURL(a.href);
});

$("printReport").addEventListener("click", () => window.print());

/* ---------- Reset ---------- */
$("resetBtn").addEventListener("click", () => {
  if (!confirm("Reset everything to the demo data?")) return;
  data = sampleData();
  save();
  resetTaskForm();
  renderAll();
});

/* ---------- Init ---------- */
function renderAll() {
  renderEmployeeSelects();
  renderDashboard();
  renderTasks();
  renderEmployees();
  renderReports();
}
renderAll();
