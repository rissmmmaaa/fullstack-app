
import React, { useState, useEffect } from "react";
import "./App.css";

// FRONTEND-BACKEND CONNECTION
const API_URL = "http://3.107.24.128:5000/api/tasks";

function App() {
  const [tasks, setTasks] = useState([]);

  const [newTask, setNewTask] = useState("");
  const [newDate, setNewDate] = useState("2026-12-16");
  const [activePage, setActivePage] = useState("Dashboard");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // GET: Fetch tasks from MongoDB through backend
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Unable to fetch tasks");
        }

        const data = await response.json();
        setTasks(data);
        setError("");
      } catch (err) {
        setError("Cannot connect to backend. Please check your server.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  // Calculate task statistics
  const completed = tasks.filter(task => task.done).length;
  const pending = tasks.length - completed;

  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  // POST: Add task to MongoDB
  const addTask = async () => {
    if (!newTask.trim()) return;

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title: newTask.trim(),
          priority: "Medium",
          done: false,
          date: newDate
        })
      });

      if (!response.ok) {
        throw new Error("Failed to add task");
      }

      const savedTask = await response.json();

      setTasks(prev => [...prev, savedTask]);
      setNewTask("");
      setError("");

    } catch (err) {
      setError("Unable to add task. Check backend connection.");
      console.error(err);
    }
  };

  // PUT: Update task completion status in MongoDB
  const toggleTask = async (id) => {
    const task = tasks.find(task => task._id === id);

    if (!task) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          done: !task.done
        })
      });

      if (!response.ok) {
        throw new Error("Failed to update task");
      }

      const updatedTask = await response.json();

      setTasks(prev =>
        prev.map(task =>
          task._id === id ? updatedTask : task
        )
      );

      setError("");

    } catch (err) {
      setError("Unable to update task.");
      console.error(err);
    }
  };

  // DELETE: Remove task from MongoDB
  const deleteTask = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Failed to delete task");
      }

      setTasks(prev =>
        prev.filter(task => task._id !== id)
      );

      setError("");

    } catch (err) {
      setError("Unable to delete task.");
      console.error(err);
    }
  };

  // Display task list
  const renderTasks = (filteredTasks) => (
    <div className="task-list">

      {filteredTasks.map(task => (
        <div className="task-card" key={task._id}>

          <input
            type="checkbox"
            checked={task.done}
            onChange={() => toggleTask(task._id)}
          />

          <span className={task.done ? "task-done" : ""}>
            {task.title}
          </span>

          <span className={`priority ${(task.priority || "Medium").toLowerCase()}`}>
            {task.priority || "Medium"}
          </span>

          <button
            className="delete-btn"
            onClick={() => deleteTask(task._id)}
          >
            ✕
          </button>

        </div>
      ))}

      {filteredTasks.length === 0 && (
        <p className="empty">No tasks found! ✨</p>
      )}

    </div>
  );

  // Page navigation
  const renderPage = () => {
    switch (activePage) {

      // DASHBOARD
      case "Dashboard":
        return (
          <>
            <section className="welcome">
              <p className="date">YOUR PERSONAL WORKSPACE</p>
              <h1>Good afternoon! 👋</h1>
              <p>Let's make today productive.</p>
            </section>

            <section className="stats">

              <div className="stat-card">
                <p>Total Tasks</p>
                <h2>{tasks.length}</h2>
                <span>All your tasks</span>
              </div>

              <div className="stat-card">
                <p>Completed</p>
                <h2>{completed}</h2>
                <span>Great work!</span>
              </div>

              <div className="stat-card">
                <p>Pending</p>
                <h2>{pending}</h2>
                <span>Keep going!</span>
              </div>

            </section>

            <section className="progress-card">

              <div className="progress-heading">
                <h3>Today's Progress</h3>
                <strong>{progress}%</strong>
              </div>

              <div className="progress-bar">
                <div style={{ width: `${progress}%` }}></div>
              </div>

              <p>
                {completed} of {tasks.length} tasks completed
              </p>

            </section>

            <section className="tasks-section">

              <div className="section-heading">
                <div>
                  <h2>My Tasks</h2>
                  <p>Manage your daily activities</p>
                </div>
              </div>

              {renderTasks(tasks)}

            </section>
          </>
        );

      // MY TASKS
      case "My Tasks":
        return (
          <section className="tasks-section">

            <div className="section-heading">
              <div>
                <h2>My Tasks 📋</h2>
                <p>Manage your daily activities</p>
              </div>
            </div>

            <div className="add-task">

              <input
                type="text"
                placeholder="Enter a new task..."
                value={newTask}
                onChange={e => setNewTask(e.target.value)}
                onKeyDown={e =>
                  e.key === "Enter" && addTask()
                }
              />

              <button onClick={addTask}>
                + Add Task
              </button>

            </div>

            <div className="add-task">

              <label>Task date:</label>

              <input
                type="date"
                value={newDate}
                onChange={e => setNewDate(e.target.value)}
              />

            </div>

            {renderTasks(tasks)}

          </section>
        );

      // CALENDAR
      case "Calendar":
        return (
          <section className="tasks-section">

            <div className="section-heading">
              <div>
                <h2>Calendar 📅</h2>
                <p>Your scheduled tasks</p>
              </div>
            </div>

            <div className="add-task">

              <label>Select date:</label>

              <input
                type="date"
                value={newDate}
                onChange={e => setNewDate(e.target.value)}
              />

            </div>

            <h3>Tasks for {newDate}</h3>

            {renderTasks(
              tasks.filter(task => task.date === newDate)
            )}

            <h3 style={{ marginTop: "25px" }}>
              All scheduled tasks
            </h3>

            {renderTasks(
              tasks.filter(task => task.date)
            )}

          </section>
        );

      // SETTINGS
      case "Settings":
        return (
          <section className="tasks-section">

            <h2>Settings ⚙️</h2>
            <p>TaskFlow application settings</p>

            <div className="stat-card">
              <p>Total tasks saved</p>
              <h2>{tasks.length}</h2>
            </div>

            <button
              onClick={async () => {
                if (
                  window.confirm(
                    "Are you sure you want to delete all tasks?"
                  )
                ) {
                  try {
                    const results = await Promise.all(
                      tasks.map(task =>
                        fetch(`${API_URL}/${task._id}`, {
                          method: "DELETE"
                        })
                      )
                    );

                    if (results.some(response => !response.ok)) {
                      throw new Error("Some tasks could not be deleted");
                    }

                    setTasks([]);
                    setError("");

                  } catch (err) {
                    setError("Unable to clear all tasks.");
                    console.error(err);
                  }
                }
              }}
            >
              Clear all tasks
            </button>

          </section>
        );

      default:
        return null;
    }
  };

  // MAIN APPLICATION
  return (
    <div className="app">

      <aside className="sidebar">

        <h2>✦ TaskFlow</h2>

        <p className="menu-title">MENU</p>

        {["Dashboard", "My Tasks", "Calendar", "Settings"].map(page => (
          <div
            key={page}
            className={`menu ${activePage === page ? "active" : ""}`}
            onClick={() => setActivePage(page)}
          >
            {page === "Dashboard" && "🏠 "}
            {page === "My Tasks" && "📋 "}
            {page === "Calendar" && "📅 "}
            {page === "Settings" && "⚙️ "}
            {page}
          </div>
        ))}

        <div className="sidebar-bottom">
          Stay organized. Stay productive! 💜
        </div>

      </aside>

      <main className="main">

        <header className="topbar">
          <span>My Workspace / {activePage}</span>
          <div className="profile">R</div>
        </header>

        {error && (
          <p style={{ color: "red", padding: "10px" }}>
            {error}
          </p>
        )}

        {loading ? (
          <p style={{ padding: "20px" }}>
            Loading tasks...
          </p>
        ) : (
          renderPage()
        )}

      </main>

    </div>
  );
}

export default App;
