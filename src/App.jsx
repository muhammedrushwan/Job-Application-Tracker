import { useState, useEffect } from "react";
import "./App.css";

const STATUSES = ["Applied", "Interview", "Offer", "Rejected"];

export default function App() {
  const [jobs, setJobs] = useState(
    () => JSON.parse(localStorage.getItem("jobs")) || []
  );
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    localStorage.setItem("jobs", JSON.stringify(jobs));
  }, [jobs]);

  function resetForm() {
    setCompany("");
    setRole("");
    setEditId(null);
  }

  function saveJob(e) {
    e.preventDefault();
    if (!company.trim() || !role.trim()) return;

    if (editId) {
      setJobs(jobs.map((j) => (j.id === editId ? { ...j, company, role } : j)));
    } else {
      setJobs([...jobs, { id: Date.now(), company, role, status: "Applied" }]);
    }
    resetForm();
  }

  function startEdit(job) {
    setEditId(job.id);
    setCompany(job.company);
    setRole(job.role);
  }

  function changeStatus(id, status) {
    setJobs(jobs.map((j) => (j.id === id ? { ...j, status } : j)));
  }

  function deleteJob(id) {
    setJobs(jobs.filter((j) => j.id !== id));
    if (id === editId) resetForm();
  }

  const visibleJobs = jobs.filter((j) => {
    const text = `${j.company} ${j.role}`.toLowerCase();
    const matchesSearch = text.includes(search.toLowerCase());
    const matchesStatus = filter === "All" || j.status === filter;
    return matchesSearch && matchesStatus;
  });

  return (
    <main>
      <h1>Job Application Tracker</h1>

      <div className="stats">
        <span>Total: {jobs.length}</span>
        {STATUSES.map((s) => (
          <span key={s}>{s}: {jobs.filter((j) => j.status === s).length}</span>
        ))}
      </div>

      <form onSubmit={saveJob}>
        <input placeholder="Company" value={company}
          onChange={(e) => setCompany(e.target.value)} />
        <input placeholder="Role" value={role}
          onChange={(e) => setRole(e.target.value)} />
        <button>{editId ? "Save" : "Add"}</button>
        {editId && <button type="button" onClick={resetForm}>Cancel</button>}
      </form>

      <div className="toolbar">
        <input placeholder="Search..." value={search}
          onChange={(e) => setSearch(e.target.value)} />
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option>All</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      {visibleJobs.length === 0 && <p>No applications found.</p>}

      <ul>
        {visibleJobs.map((job) => (
          <li key={job.id}>
            <span><strong>{job.company}</strong> - {job.role}</span>
            <select value={job.status}
              onChange={(e) => changeStatus(job.id, e.target.value)}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
            <button onClick={() => startEdit(job)}>Edit</button>
            <button onClick={() => deleteJob(job.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </main>
  );
}