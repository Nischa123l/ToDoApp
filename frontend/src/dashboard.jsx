
import { useCallback, useEffect, useMemo, useState } from "react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api/tasks";

const emptyForm = {
  title: "",
  description: "",
  dueDate: "",
};

function formatDate(value) {
  if (!value) return "No due date";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "No due date";
  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function toDateInput(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

export default function Dashboard({ token = null, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Common request function for the existing REST API.
  const request = useCallback(
    async (url, options = {}) => {
      const headers = {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      };

      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        let message = `Request failed (${response.status})`;

        try {
          const data = await response.json();
          message = data.error || data.message || message;
        } catch {
          // Keep the default HTTP error message.
        }

        throw new Error(message);
      }

      if (response.status === 204) return null;

      const contentType = response.headers.get("content-type");
      if (contentType?.includes("application/json")) {
        return response.json();
      }

      return null;
    },
    [token]
  );

  // READ: Retrieve tasks from MongoDB through the backend.
  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const query =
        filter === "all" ? "" : `?completed=${filter === "completed"}`;

      const data = await request(`${API_URL}${query}`);

      if (!Array.isArray(data)) {
        throw new Error("The server returned an unexpected task response.");
      }

      setTasks(data);
    } catch (err) {
      setError(err.message || "Unable to load tasks. Check the server connection.");
    } finally {
      setLoading(false);
    }
  }, [filter, request]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const completedCount = useMemo(
    () => tasks.filter((task) => task.isCompleted).length,
    [tasks]
  );

  const pendingCount = tasks.length - completedCount;

  function showNotice(message) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3000);
  }

  function handleFormChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  // CREATE and UPDATE.
  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const title = form.title.trim();

    if (!title) {
      setError("Please enter a task title.");
      return;
    }

    if (title.length > 100) {
      setError("The task title cannot exceed 100 characters.");
      return;
    }

    const payload = {
      title,
      description: form.description.trim(),
      ...(form.dueDate ? { dueDate: form.dueDate } : {}),
    };

    setSaving(true);

    try {
      if (editingId) {
        const updatedTask = await request(`${API_URL}/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });

        setTasks((current) =>
          current.map((task) =>
            task._id === editingId ? updatedTask : task
          )
        );

        showNotice("Task updated successfully.");
      } else {
        const newTask = await request(API_URL, {
          method: "POST",
          body: JSON.stringify(payload),
        });

        setTasks((current) => [newTask, ...current]);
        showNotice("Task created successfully.");
      }

      resetForm();
    } catch (err) {
      setError(err.message || "Unable to save the task.");
    } finally {
      setSaving(false);
    }
  }

  // Load an existing task into the editing form.
  function startEditing(task) {
    setEditingId(task._id);
    setForm({
      title: task.title || "",
      description: task.description || "",
      dueDate: toDateInput(task.dueDate),
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // UPDATE: Change the completion status on the server.
  async function toggleComplete(task) {
    setError("");

    try {
      const updatedTask = await request(`${API_URL}/${task._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          isCompleted: !task.isCompleted,
        }),
      });

      setTasks((current) =>
        current.map((item) =>
          item._id === task._id ? updatedTask : item
        )
      );

      showNotice(
        updatedTask.isCompleted
          ? "Task marked as completed."
          : "Task marked as pending."
      );
    } catch (err) {
      setError(err.message || "Unable to update task status.");
    }
  }

  // DELETE: Remove from UI only after the server confirms success.
  async function deleteTask(task) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${task.title}"?`
    );

    if (!confirmed) return;

    setError("");

    try {
      await request(`${API_URL}/${task._id}`, {
        method: "DELETE",
      });

      setTasks((current) =>
        current.filter((item) => item._id !== task._id)
      );

      if (editingId === task._id) resetForm();

      showNotice("Task deleted successfully.");
    } catch (err) {
      setError(err.message || "Unable to delete task.");
    }
  }

  function handleLogout() {
    if (typeof onLogout === "function") {
      onLogout();
    } else {
      // Fallback navigation when no parent logout handler is provided.
      window.location.assign("/login");
    }
  }

  return (
    <div className="app-shell">
      <style>{`
        * { box-sizing: border-box; }
        body {
          margin: 0;
          background: #f4f6fb;
          font-family: Inter, Arial, sans-serif;
          color: #172033;
        }
        button, input, textarea { font: inherit; }
        button { cursor: pointer; }
        .app-shell { min-height: 100vh; }
        .topbar {
          background: #fff;
          border-bottom: 1px solid #e6e9f0;
          padding: 16px 5%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
        }
        .brand { display: flex; align-items: center; gap: 12px; }
        .brand-mark {
          width: 40px; height: 40px; border-radius: 12px;
          background: #4f46e5; color: white;
          display: grid; place-items: center;
          font-size: 21px; font-weight: 800;
        }
        .brand h2 { margin: 0; font-size: 19px; }
        .brand small { color: #7a8498; }
        .logout {
          background: #fff; border: 1px solid #dce1ea;
          border-radius: 9px; padding: 10px 16px;
          color: #344054; font-weight: 600;
        }
        .logout:hover { background: #f5f6fa; }
        .container { max-width: 1120px; margin: 38px auto; padding: 0 22px; }
        .heading {
          display: flex; justify-content: space-between;
          align-items: flex-end; flex-wrap: wrap; gap: 14px;
          margin-bottom: 25px;
        }
        .heading h1 { margin: 0 0 7px; font-size: 30px; }
        .heading p { margin: 0; color: #7a8498; }
        .stats {
          display: grid; grid-template-columns: repeat(3, 1fr);
          gap: 16px; margin-bottom: 24px;
        }
        .stat, .panel, .task-card {
          background: #fff; border: 1px solid #e8ebf2;
          border-radius: 14px;
        }
        .stat { padding: 19px; }
        .stat span { color: #778196; font-size: 13px; }
        .stat strong { display: block; font-size: 27px; margin-top: 7px; }
        .panel { padding: 23px; margin-bottom: 25px; }
        .panel h2 { font-size: 18px; margin: 0 0 18px; }
        .form-grid {
          display: grid; grid-template-columns: 1fr 1fr;
          gap: 15px;
        }
        .field { display: flex; flex-direction: column; gap: 7px; }
        .field.full { grid-column: 1 / -1; }
        .field label { font-size: 13px; font-weight: 650; color: #465168; }
        .field input, .field textarea {
          width: 100%; border: 1px solid #dce1ea;
          border-radius: 9px; padding: 12px;
          outline: none; background: #fff;
        }
        .field input:focus, .field textarea:focus {
          border-color: #6962e9;
          box-shadow: 0 0 0 3px #6962e91a;
        }
        .field textarea { resize: vertical; min-height: 85px; }
        .form-actions { display: flex; gap: 10px; margin-top: 17px; }
        .primary, .secondary, .edit, .delete {
          border: 0; border-radius: 8px; padding: 10px 15px;
          font-weight: 650;
        }
        .primary { background: #4f46e5; color: white; }
        .primary:hover { background: #4338ca; }
        .primary:disabled { opacity: .6; cursor: wait; }
        .secondary { background: #eef0f6; color: #475467; }
        .toolbar {
          display: flex; justify-content: space-between;
          align-items: center; gap: 12px; margin-bottom: 16px;
          flex-wrap: wrap;
        }
        .toolbar h2 { margin: 0; font-size: 20px; }
        .filter {
          padding: 9px 12px; border: 1px solid #dce1ea;
          background: white; border-radius: 8px;
        }
        .task-list {
          display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 15px;
        }
        .task-card { padding: 19px; min-width: 0; }
        .task-top {
          display: flex; justify-content: space-between;
          align-items: flex-start; gap: 12px;
        }
        .task-title {
          margin: 0; font-size: 17px; overflow-wrap: anywhere;
        }
        .task-title.done { color: #8b94a5; text-decoration: line-through; }
        .status {
          flex-shrink: 0; border-radius: 30px; padding: 5px 9px;
          font-size: 11px; font-weight: 700;
          background: #fff4db; color: #9a6500;
        }
        .status.done { background: #e4f8ed; color: #18804a; }
        .description {
          color: #69758b; font-size: 14px;
          line-height: 1.55; margin: 12px 0;
          overflow-wrap: anywhere; min-height: 22px;
        }
        .due { color: #788397; font-size: 12px; }
        .task-actions {
          display: flex; gap: 8px; flex-wrap: wrap;
          border-top: 1px solid #eef0f4; padding-top: 14px;
          margin-top: 15px;
        }
        .task-actions button {
          border-radius: 7px; padding: 8px 10px;
          font-size: 12px; font-weight: 650; border: 0;
        }
        .complete { background: #e8f7ee; color: #187747; }
        .edit { background: #eef0ff; color: #4f46b5; }
        .delete { background: #fff0f0; color: #c03939; }
        .alert {
          padding: 12px 15px; border-radius: 9px;
          margin-bottom: 16px; font-size: 14px;
        }
        .alert.error { background: #fff0f0; color: #a72b2b; }
        .alert.success { background: #e9f8ef; color: #187747; }
        .empty {
          background: white; border: 1px dashed #ccd2df;
          border-radius: 14px; text-align: center;
          padding: 48px 20px; color: #7a8498;
          grid-column: 1 / -1;
        }
        .empty strong { display: block; color: #344054; margin-bottom: 7px; }
        .skeleton {
          height: 185px; border-radius: 14px;
          background: linear-gradient(90deg, #eceff4 25%, #f7f8fa 50%, #eceff4 75%);
          background-size: 200% 100%;
          animation: shimmer 1.3s infinite;
        }
        @keyframes shimmer {
          from { background-position: 200% 0; }
          to { background-position: -200% 0; }
        }
        .footer {
          text-align: center; color: #9aa2b1;
          padding: 28px 12px; font-size: 12px;
        }
        @media (max-width: 700px) {
          .stats { grid-template-columns: 1fr; }
          .task-list { grid-template-columns: 1fr; }
          .form-grid { grid-template-columns: 1fr; }
          .field.full { grid-column: auto; }
          .heading h1 { font-size: 25px; }
          .container { margin-top: 25px; }
        }
      `}</style>

      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">✓</div>
          <div>
            <h2>ToDoApp</h2>
            <small>Task Management</small>
          </div>
        </div>
        <button className="logout" onClick={handleLogout}>
          ↪ Logout
        </button>
      </header>

      <main className="container">
        <div className="heading">
          <div>
            <h1>My Dashboard</h1>
            <p>Organize your work and keep track of your tasks.</p>
          </div>
        </div>

        <section className="stats">
          <div className="stat">
            <span>Total tasks</span>
            <strong>{tasks.length}</strong>
          </div>
          <div className="stat">
            <span>Pending tasks</span>
            <strong>{pendingCount}</strong>
          </div>
          <div className="stat">
            <span>Completed tasks</span>
            <strong>{completedCount}</strong>
          </div>
        </section>

        {error && (
          <div className="alert error" role="alert">
            {error}
          </div>
        )}

        {notice && (
          <div className="alert success" role="status">
            {notice}
          </div>
        )}

        <section className="panel">
          <h2>{editingId ? "Edit Task" : "Add a New Task"}</h2>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="field full">
                <label htmlFor="title">Task title *</label>
                <input
                  id="title"
                  name="title"
                  type="text"
                  maxLength="100"
                  placeholder="e.g. Complete assignment"
                  value={form.title}
                  onChange={handleFormChange}
                  required
                />
              </div>

              <div className="field full">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  placeholder="Add details about this task..."
                  value={form.description}
                  onChange={handleFormChange}
                />
              </div>

              <div className="field">
                <label htmlFor="dueDate">Due date</label>
                <input
                  id="dueDate"
                  name="dueDate"
                  type="date"
                  value={form.dueDate}
                  onChange={handleFormChange}
                />
              </div>
            </div>

            <div className="form-actions">
              <button className="primary" type="submit" disabled={saving}>
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Save Changes"
                  : "+ Add Task"}
              </button>

              {editingId && (
                <button
                  className="secondary"
                  type="button"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section>
          <div className="toolbar">
            <h2>My Tasks</h2>
            <select
              className="filter"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              aria-label="Filter tasks"
            >
              <option value="all">All tasks</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div className="task-list">
            {loading ? (
              <>
                <div className="skeleton" />
                <div className="skeleton" />
                <div className="skeleton" />
                <div className="skeleton" />
              </>
            ) : tasks.length === 0 ? (
              <div className="empty">
                <strong>No tasks found</strong>
                Add a task above to get started.
              </div>
            ) : (
              tasks.map((task) => (
                <article className="task-card" key={task._id}>
                  <div className="task-top">
                    <h3 className={`task-title ${task.isCompleted ? "done" : ""}`}>
                      {task.title}
                    </h3>

                    <span className={`status ${task.isCompleted ? "done" : ""}`}>
                      {task.isCompleted ? "Completed" : "Pending"}
                    </span>
                  </div>

                  <p className="description">
                    {task.description || "No description provided."}
                  </p>

                  <div className="due">
                    📅 Due: {formatDate(task.dueDate)}
                  </div>

                  <div className="task-actions">
                    <button
                      className="complete"
                      onClick={() => toggleComplete(task)}
                      type="button"
                    >
                      {task.isCompleted ? "↩ Mark Pending" : "✓ Complete"}
                    </button>

                    <button
                      className="edit"
                      onClick={() => startEditing(task)}
                      type="button"
                    >
                      ✎ Edit
                    </button>

                    <button
                      className="delete"
                      onClick={() => deleteTask(task)}
                      type="button"
                    >
                      🗑 Delete
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      </main>

      <footer className="footer">
        ToDoApp · Full-Stack Task Management
      </footer>
    </div>
  );
}
