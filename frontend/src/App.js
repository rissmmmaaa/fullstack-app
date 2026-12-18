
import React, { useState, useEffect } from "react";
import "./App.css";

// FRONTEND-BACKEND CONNECTION
const API_URL = "http://3.107.24.128:5000/api/tasks";

// Get today's date in YYYY-MM-DD format
const getTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// Convert task dates into YYYY-MM-DD format
const formatTaskDate = (date) => {
  if (!date) return "";

  return String(date).slice(0, 10);
};

function App() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [newDate, setNewDate] = useState(getTodayDate());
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

        setTasks(Array.isArray(data) ? data : []);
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

  // Task statistics
  const completed = tasks.filter((task) => task.done).length;
  const pending = tasks.length - completed;

  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  // Today's task statistics
  const todayTasks = tasks.filter(
    (task) => formatTaskDate(task.date) === getTodayDate()
  );

  const todayCompleted = todayTasks.filter(
    (task) => task.done
  ).length;

  const todayProgress = todayTasks.length
    ? Math.round((todayCompleted / todayTasks.length) * 100)
    : 0;

  // POST: Add task to MongoDB
  const addTask = async () => {
    if (!newTask.trim()) {
      setError("Please enter a task name.");
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: newTask.trim(),
          priority: "Medium",
          done: false,
          date: newDate,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to add task");
      }

      const savedTask = await response.json();

      setTasks((previousTasks) => [...previousTasks, savedTask]);
      setNewTask("");
      setError("");
    } catch (err) {
      setError("Unable to add task. Check backend connection.");
      console.error(err);
    }
  };

  // PUT: Update task completion status in MongoDB
  const toggleTask = async (id) => {
    const task = tasks.find((item) => item._id === id);

    if (!task) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          done: !task.done,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update task");
      }

      const updatedTask = await response.json();

      setTasks((previousTasks) =>
        previousTasks.map((item) =>
          item._id === id ? updatedTask : item
        )
      );

      setError("");
    } catch (err) {
      setError("Unable to update task.");
      console.error(err);
    }
  };

  // DELETE: Remove one task from MongoDB
  const deleteTask = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete task");
      }

      setTasks((previousTasks) =>
        previousTasks.filter((task) => task._id !== id)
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
      {filteredTasks.map((task) => (
        <div className="task-card" key={task._id}>
          <input
            type="checkbox"
            checked={Boolean(task.done)}
            onChange={() => toggleTask(task._id)}
            aria-label={`Mark ${task.title} as ${
              task.done ? "pending" : "completed"
            }`}
          />

          <span className={task.done ? "task-done" : ""}>
            {task.title}
          </span>

          <span
            className={`priority ${(
              task.priority || "Medium"
            ).toLowerCase()}`}
          >
            {task.priority || "Medium"}
          </span>

          <button
            className="delete-btn"
            onClick={() => deleteTask(task._id)}
            aria-label={`Delete ${task.title}`}
            title="Delete task"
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

  // Page navigation and content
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
                <h3>Overall Progress</h3>
                <strong>{progress}%</strong>
              </div>

              <div className="progress-bar">
                <div style={{ width: `${progress}%` }}></div>
              </div>

              <p>
                {completed} of {tasks.length} tasks completed
              </p>
            </section>

            <section className="progress-card">
              <div className="progress-heading">
                <h3>Today's Progress</h3>
                <strong>{todayProgress}%</strong>
              </div>

              <div className="progress-bar">
                <div style={{ width: `${todayProgress}%` }}></div>
              </div>

              <p>
                {todayCompleted} of {todayTasks.length} tasks scheduled
                for today completed
              </p>
            </section>

            <section className="tasks-section">
              <div className="section-heading">
                <h2>My Tasks</h2>
                <p>Manage your daily activities</p>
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
              <h2>My Tasks 📋</h2>
              <p>Manage your daily activities</p>
            </div>

            <div className="add-task">
              <input
                type="text"
                placeholder="Enter a new task..."
                value={newTask}
                onChange={(event) => setNewTask(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    addTask();
                  }
                }}
              />

              <button onClick={addTask}>+ Add Task</button>
            </div>

            <div className="add-task date-input">
              <label htmlFor="task-date">Task date:</label>

              <input
                id="task-date"
                type="date"
                value={newDate}
                onChange={(event) => setNewDate(event.target.value)}
              />
            </div>

            {renderTasks(tasks)}
          </section>
        );

      // CALENDAR
      case "Calendar": {
        const selectedDateTasks = tasks.filter(
          (task) => formatTaskDate(task.date) === newDate
        );

        const scheduledTasks = tasks.filter(
          (task) => Boolean(task.date)
        );

        return (
          <section className="tasks-section">
            <div className="section-heading">
              <h2>Calendar 📅</h2>
              <p>Your scheduled tasks</p>
            </div>

            <div className="add-task date-input">
              <label htmlFor="calendar-date">Select date:</label>

              <input
                id="calendar-date"
                type="date"
                value={newDate}
                onChange={(event) => setNewDate(event.target.value)}
              />
            </div>

            <h3 className="calendar-heading">
              Tasks for {newDate}
            </h3>

            {renderTasks(selectedDateTasks)}

            <h3 className="calendar-heading">
              All scheduled tasks
            </h3>

            {renderTasks(scheduledTasks)}
          </section>
        );
      }

      // SETTINGS
      case "Settings":
        return (
          <section className="tasks-section">
            <div className="section-heading">
              <h2>Settings ⚙️</h2>
              <p>TaskFlow application settings</p>
            </div>

            <div className="stat-card settings-card">
              <p>Total tasks saved</p>
              <h2>{tasks.length}</h2>
            </div>

            <p className="settings-description">
              Your tasks are saved through the backend in the database.
            </p>

            <button
              className="clear-btn"
              onClick={async () => {
                if (
                  !window.confirm(
                    "Are you sure you want to delete all tasks? This cannot be undone."
                  )
                ) {
                  return;
                }

                try {
                  const results = await Promise.all(
                    tasks.map((task) =>
                      fetch(`${API_URL}/${task._id}`, {
                        method: "DELETE",
                      })
                    )
                  );

                  if (results.some((response) => !response.ok)) {
                    throw new Error("Some tasks could not be deleted");
                  }

                  setTasks([]);
                  setError("");
                } catch (err) {
                  setError("Unable to clear all tasks.");
                  console.error(err);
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

        {["Dashboard", "My Tasks", "Calendar", "Settings"].map(
          (page) => (
            <button
              key={page}
              type="button"
              className={`menu ${
                activePage === page ? "active" : ""
              }`}
              onClick={() => {
                setActivePage(page);
                setError("");
              }}
            >
              {page === "Dashboard" && "🏠 "}
              {page === "My Tasks" && "📋 "}
              {page === "Calendar" && "📅 "}
              {page === "Settings" && "⚙️ "}
              {page}
            </button>
          )
        )}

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
          <p className="error-message" role="alert">
            {error}
          </p>
        )}

        {loading ? (
          <p className="loading-message">Loading tasks...</p>
        ) : (
          renderPage()
        )}
      </main>
    </div>
  );
}

export default App;