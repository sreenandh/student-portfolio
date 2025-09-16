import React, { useState } from "react";

const API = "http://localhost:5000";

export default function PortfolioForm({ onSuccess }) {
  const [form, setForm] = useState({
    name: "",
    rollNo: "",
    email: "",
    dob: "",
  });
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleFiles = (e) =>
    setFiles(e.target.files ? Array.from(e.target.files) : []);

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");
    if (!form.name || !form.rollNo) {
      setMsg("Name and roll no required");
      return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("name", form.name);
      fd.append("rollNo", form.rollNo);
      fd.append("email", form.email);
      fd.append("dob", form.dob);
      files.forEach((f) => fd.append("photos", f));

      const res = await fetch(`${API}/api/profile`, {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (data.ok) {
        setForm({ name: "", rollNo: "", email: "", dob: "" });
        setFiles([]);
        document.getElementById("photos-input").value = "";
        setMsg("Saved!");
        onSuccess && onSuccess();
      } else {
        setMsg(data.error || "Failed");
      }
    } catch (err) {
      console.error(err);
      setMsg("Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="form" onSubmit={submit}>
      <div className="row">
        <label>Name*</label>
        <input name="name" value={form.name} onChange={handleChange} />
      </div>

      <div className="row">
        <label>Roll No*</label>
        <input name="rollNo" value={form.rollNo} onChange={handleChange} />
      </div>

      <div className="row">
        <label>Email</label>
        <input
          name="email"
          value={form.email}
          onChange={handleChange}
          onBlur={() => {
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailPattern.test(form.email)) {
              alert("Please enter a valid email address");
            }
          }}
        />
      </div>

      <div className="row">
        <label>DOB</label>
        <input
          name="dob"
          type="date"
          value={form.dob}
          onChange={handleChange}
        />
      </div>

      <div className="row">
        <label>Photos (multiple allowed)</label>
        <input
          id="photos-input"
          type="file"
          multiple
          accept="image/*"
          onChange={handleFiles}
        />
      </div>

      <div className="actions">
        <button className="btn" type="submit" disabled={loading}>
          {loading ? "Saving..." : "Save"}
        </button>
        <div className="status">{msg}</div>
      </div>
    </form>
  );
}
