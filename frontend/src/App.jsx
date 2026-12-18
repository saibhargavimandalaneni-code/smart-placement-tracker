
import { useState, useEffect } from "react";
import axios from "axios";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { Briefcase, CheckCircle, Clock, XCircle } from "lucide-react";
import "./App.css";

const API = "https://smart-placement-tracker-vtui.onrender.com/api/placements";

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
  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");

  const loadJobs = async () => {
    try {
      const res = await axios.get(API);
      setJobs(res.data);
      setError("");
    } catch {
      setError("Cannot connect to backend server.");
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const saveJob = async (e) => {
    e.preventDefault();

    const data = {
      ...form,
      deadline: form.deadline || null,
      requiredSkills: form.requiredSkills
        .split(",").map(s => s.trim()).filter(Boolean)
    };

    try {
      if (editId) {
        await axios.put(`${API}/${editId}`, data);
      } else {
        await axios.post(API, data);
      }

      setForm(emptyForm);
      setEditId(null);
      await loadJobs();
    } catch {
      setError("Unable to save application.");
    }
  };

  const deleteJob = async (id) => {
    if (!window.confirm("Delete this application?")) return;

    try {
      await axios.delete(`${API}/${id}`);
      await loadJobs();
    } catch {
      setError("Unable to delete application.");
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

  return (
    <div className="dashboard">
      <header>
        <h1>Smart Placement Tracker</h1>
        <p>Track applications. Prepare smarter. Build your career.</p>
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
            <input name="companyName"
              placeholder="Company Name"
              value={form.companyName}
              onChange={change} required />

            <input name="jobRole"
              placeholder="Job Role"
              value={form.jobRole}
              onChange={change} required />

            <select name="jobType"
              value={form.jobType} onChange={change}>
              <option>Internship</option>
              <option>Full-time</option>
            </select>

            <select name="status"
              value={form.status} onChange={change}>
              {statuses.map(s => <option key={s}>{s}</option>)}
            </select>

            <label>Application Deadline</label>
            <input type="date" name="deadline"
              value={form.deadline} onChange={change} />

            <input name="requiredSkills"
              placeholder="Skills: C, DSA, SQL"
              value={form.requiredSkills} onChange={change} />

            <input name="applicationLink"
              placeholder="Application Link"
              value={form.applicationLink} onChange={change} />

            <textarea name="notes" placeholder="Notes"
              value={form.notes} onChange={change} />

            <button type="submit">
              {editId ? "Update Application" : "Add Application"}
            </button>

            {editId && (
              <button type="button" onClick={() => {
                setEditId(null);
                setForm(emptyForm);
              }}>Cancel</button>
            )}
          </form>
        </section>

        <section className="panel">
          <h2>Application Analytics</h2>

          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={chartData} dataKey="value"
                nameKey="name" innerRadius={65}
                outerRadius={110}>
                {chartData.map((item, i) =>
                  <Cell key={item.name} fill={colors[i]} />
                )}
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
          <input placeholder="Search company or role..."
            value={search}
            onChange={e => setSearch(e.target.value)} />

          <select value={filter}
            onChange={e => setFilter(e.target.value)}>
            <option>All</option>
            {statuses.map(s => <option key={s}>{s}</option>)}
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
                    <button onClick={() => editJob(job)}>
                      Edit
                    </button>
                    <button className="delete"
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
