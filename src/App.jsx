import { useEffect, useState } from "react";

const API = "http://localhost:5000/api";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");

  function logout() {
    localStorage.removeItem("token");
    setToken(null);
    setTasks([]);
  }

  async function request(path, method = "GET", body) {
    setMessage("");
    try {
      const res = await fetch(API + path, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: body && JSON.stringify(body),
      });
      const data = await res.json();
      if (res.ok) return data;
      if (res.status === 401 && token) logout();
      setMessage(data.message);
    } catch {
      setMessage("Cannot reach the server");
    }
  }

  async function load() {
    const data = await request("/tasks");
    if (data) setTasks(data);
  }

  useEffect(() => {
    if (token) load();
  }, [token]);

  async function submit(e) {
    e.preventDefault();
    const path = isNew ? "/auth/register" : "/auth/login";
    const data = await request(path, "POST", form);
    if (!data) return;
    if (isNew) {
      setIsNew(false);
      setMessage("Registered! Now login.");
    } else {
      localStorage.setItem("token", data.token);
      setToken(data.token);
    }
  }

  async function addTask(e) {
    e.preventDefault();
    if (!title.trim()) return;
    if (await request("/tasks", "POST", { title })) {
      setTitle("");
      load();
    }
  }

  async function change(id, method, body) {
    if (await request(`/tasks/${id}`, method, body)) load();
  }

  const input = (key, type = "text") => (
    <p>
      <input
        type={type}
        placeholder={key}
        required
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
      />
    </p>
  );

  if (!token)
    return (
      <form onSubmit={submit}>
        <h1>TaskHub</h1>
        {isNew && input("name")}
        {input("email", "email")}
        {input("password", "password")}
        <button>{isNew ? "Register" : "Login"}</button>
        <p>{message}</p>
        <button type="button" onClick={() => setIsNew(!isNew)}>
          {isNew ? "I have an account" : "Create account"}
        </button>
      </form>
    );

  return (
    <div>
      <h1>My Tasks</h1>
      <button onClick={logout}>Logout</button>
      <form onSubmit={addTask}>
        <p>
          <input
            placeholder="New task"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <button>Add</button>
        </p>
      </form>
      <p>{message}</p>
      {tasks.map((t) => (
        <p key={t.id}>
          {t.status === "completed" ? <s>{t.title}</s> : t.title}{" "}
          <button onClick={() => change(t.id, "PUT", { status: "completed" })}>
            Done
          </button>{" "}
          <button onClick={() => change(t.id, "DELETE")}>Delete</button>
        </p>
      ))}
    </div>
  );
}
