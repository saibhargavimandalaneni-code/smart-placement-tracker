import { useState, useEffect } from "react";
import axios from "axios";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer
} from "recharts";
import {
  Briefcase, CheckCircle, Clock, XCircle
} from "lucide-react";
import "./App.css";

const BASE = import.meta.env.DEV
  ? "http://localhost:5000/api"
  : "https://smart-placement-tracker-vtui.onrender.com/api";

const API = `${BASE}/placements`;

const statuses = [
  "Applied", "Shortlisted", "Assessment",
  "Interview", "Selected", "Rejected"
];

const colors = [
  "#6366f1", "#06b6d4", "#f59e0b",
  "#8b5cf6", "#22c55e", "#ef4444"
];

const emptyForm = {
  companyName: "",
  jobRole: "",
  jobType: "Internship",
  status: "Applied",
  deadline: "",
  requiredSkills: "",
  applicationLink: "",
  notes: ""
};

function App() {
  const [token, setToken] = useState("");
  const [userName, setUserName] = useState("");
  const [register, setRegister] = useState(false);
  const [authForm, setAuthForm] = useState({
    name: "", email: "", password: ""
  });

  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const config = {
    headers: { Authorization: `Bearer ${token}` }
  };

  const logout = () => {
    setToken("");
    setUserName("");
    setJobs([]);
    setForm(emptyForm);
    setEditId(null);
    setSearch("");
    setFilter("All");
    setError("");
    setMessage("");
    setAuthForm({ name: "", email: "", password: "" });
  };

  const handleError = (err, fallback) => {
    if (err.response?.status === 401 && token) {
      logout();
      setError("Session expired. Please log in again.");
    } else {
      setError(err.response?.data?.message || fallback);
    }
  };

  const authenticate = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);

    try {
      if (register) {
        await axios.post(`${BASE}/auth/register`, authForm);

        setRegister(false);
        setMessage("Registration successful. Please log in.");
        setAuthForm({ ...authForm, password: "" });
      } else {
        const res = await axios.post(
          `${BASE}/auth/login`,
          {
            email: authForm.email,
            password: authForm.password
          }
        );

        setToken(res.data.token);
        setUserName(res.data.name);
        setAuthForm({ name: "", email: "", password: "" });
      }
    } catch (err) {
      handleError(err, "Authentication failed.");
    } finally {
      setBusy(false);
    }
  };

  const loadJobs = async () => {
    if (!token) return;

    try {
      const res = await axios.get(API, config);
      setJobs(res.data);
      setError("");
    } catch (err) {
      handleError(err, "Cannot connect to backend server.");
    }
  };

  useEffect(() => {
    if (token) loadJobs();
  }, [token]);

  const saveJob = async (e) => {
    e.preventDefault();
    setBusy(true);

    const data = {
      ...form,
      companyName: form.companyName.trim(),
      jobRole: form.jobRole.trim(),
      deadline: form.deadline || null,
      requiredSkills: [
        ...new Set(
          form.requiredSkills
            .split(",")
            .map(s => s.trim())
            .filter(Boolean)
        )
      ]
    };

    try {
      if (editId) {
        await axios.put(`${API}/${editId}`, data, config);
      } else {
        await axios.post(API, data, config);
      }

      setForm(emptyForm);
      setEditId(null);
      await loadJobs();
    } catch (err) {
      handleError(err, "Unable to save application.");
    } finally {
      setBusy(false);
    }
  };

  const deleteJob = async (id) => {
    if (!window.confirm("Delete this application?")) return;

    setBusy(true);

    try {
      await axios.delete(`${API}/${id}`, config);
      await loadJobs();
    } catch (err) {
      handleError(err, "Unable to delete application.");
    } finally {
      setBusy(false);
    }
  };

  const editJob = (job) => {
    setEditId(job._id);

    setForm({
      companyName: job.companyName,
      jobRole: job.jobRole,
      jobType: job.jobType,
      status: job.status,
      deadline: job.deadline?.slice(0, 10) || "",
      requiredSkills: (job.requiredSkills || []).join(", "),
      applicationLink: job.applicationLink || "",
      notes: job.notes || ""
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const count = (status) =>
    jobs.filter(j => j.status === status).length;

  const chartData = statuses.map(name => ({
    name,
    value: count(name)
  }));

  const filtered = jobs.filter(j =>
    `${j.companyName} ${j.jobRole}`
      .toLowerCase().includes(search.toLowerCase()) &&
    (filter === "All" || j.status === filter)
  );

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const authChange = (e) => {
    setAuthForm({
      ...authForm,
      [e.target.name]: e.target.value
    });
  };

  // LOGIN AND REGISTRATION

  if (!token) {
    return (
      <div className="dashboard">
        <header>
          <h1>Smart Placement Tracker</h1>
          <p>Track applications. Prepare smarter. Build your career.</p>
        </header>

        <section className="panel"
          style={{
            maxWidth: "420px",
            margin: "40px auto"
          }}>

          <h2>{register ? "Create Account" : "Welcome Back"}</h2>

          {error && <p className="error">{error}</p>}

          {message && (
            <p style={{ color: "green" }}>{message}</p>
          )}

          <form onSubmit={authenticate}>

            {register && (
              <input
                name="name"
                placeholder="Full Name"
                value={authForm.name}
                onChange={authChange}
                required
              />
            )}

            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={authForm.email}
              onChange={authChange}
              autoComplete="email"
              required
            />

            <input
              type="password"
              name="password"
              placeholder="Password"
              value={authForm.password}
              onChange={authChange}
              minLength={8}
              autoComplete={
                register ? "new-password" : "current-password"
              }
              required
            />

            <button type="submit" disabled={busy}>
              {busy ? "Please wait..." :
                register ? "Register" : "Login"}
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setRegister(!register);
                setError("");
                setMessage("");
              }}>
              {register
                ? "Already have an account? Login"
                : "New user? Create Account"}
            </button>
          </form>
        </section>
      </div>
    );
  }

  // MAIN DASHBOARD

  return (
    <div className="dashboard">

      <header>
        <h1>Smart Placement Tracker</h1>
        <p>Track applications. Prepare smarter. Build your career.</p>

        <p>Welcome, {userName}</p>

        <button onClick={logout} disabled={busy}>
          Logout
        </button>
      </header>

      {error && <p className="error">{error}</p>}

      <div className="stats">

        <div className="stat">
          <Briefcase />
          <h2>{jobs.length}</h2>
          <p>Total Applications</p>
        </div>

        <div className="stat">
          <Clock />
          <h2>{count("Interview") + count("Assessment")}</h2>
          <p>Assessments & Interviews</p>
        </div>

        <div className="stat">
          <CheckCircle />
          <h2>{count("Selected")}</h2>
          <p>Selected</p>
        </div>

        <div className="stat">
          <XCircle />
          <h2>{count("Rejected")}</h2>
          <p>Rejected</p>
        </div>

      </div>

      <div className="main-grid">

        <section className="panel">
          <h2>{editId ? "Edit Application" : "Add Application"}</h2>

          <form onSubmit={saveJob}>

            <input
              name="companyName"
              placeholder="Company Name"
              value={form.companyName}
              onChange={change}
              required
            />

            <input
              name="jobRole"
              placeholder="Job Role"
              value={form.jobRole}
              onChange={change}
              required
            />

            <select
              name="jobType"
              value={form.jobType}
              onChange={change}>
              <option>Internship</option>
              <option>Full-time</option>
            </select>

            <select
              name="status"
              value={form.status}
              onChange={change}>
              {statuses.map(s => (
                <option key={s}>{s}</option>
              ))}
            </select>

            <label>Application Deadline</label>

            <input
              type="date"
              name="deadline"
              value={form.deadline}
              onChange={change}
            />

            <input
              name="requiredSkills"
              placeholder="Skills: C, DSA, SQL"
              value={form.requiredSkills}
              onChange={change}
            />

            <input
              type="url"
              name="applicationLink"
              placeholder="Application Link"
              value={form.applicationLink}
              onChange={change}
            />

            <textarea
              name="notes"
              placeholder="Notes"
              value={form.notes}
              onChange={change}
            />

            <button type="submit" disabled={busy}>
              {editId ? "Update Application" : "Add Application"}
            </button>

            {editId && (
              <button type="button" onClick={() => {
                setEditId(null);
                setForm(emptyForm);
              }}>
                Cancel
              </button>
            )}

          </form>
        </section>

        <section className="panel">
          <h2>Application Analytics</h2>

          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                innerRadius={65}
                outerRadius={110}>
                {chartData.map((item, i) => (
                  <Cell key={item.name} fill={colors[i]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>

          {chartData.map((item, i) => (
            <div className="legend" key={item.name}>
              <span style={{ background: colors[i] }} />
              {item.name}: {item.value}
            </div>
          ))}

        </section>
      </div>

      <section className="panel">
        <h2>My Applications</h2>

        <div className="filters">

          <input
            placeholder="Search company or role..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          <select
            value={filter}
            onChange={e => setFilter(e.target.value)}>
            <option>All</option>

            {statuses.map(s => (
              <option key={s}>{s}</option>
            ))}
          </select>

        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Company</th>
                <th>Role</th>
                <th>Type</th>
                <th>Status</th>
                <th>Skills</th>
                <th>Deadline</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map(job => (
                <tr key={job._id}>
                  <td>{job.companyName}</td>
                  <td>{job.jobRole}</td>
                  <td>{job.jobType}</td>
                  <td>{job.status}</td>
                  <td>{job.requiredSkills?.join(", ")}</td>
                  <td>{job.deadline?.slice(0, 10) || "-"}</td>
                  <td>
                    <button
                      disabled={busy}
                      onClick={() => editJob(job)}>
                      Edit
                    </button>

                    <button
                      className="delete"
                      disabled={busy}
                      onClick={() => deleteJob(job._id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!filtered.length && <p>No applications found.</p>}

        </div>
      </section>
    </div>
  );
}

export default App;