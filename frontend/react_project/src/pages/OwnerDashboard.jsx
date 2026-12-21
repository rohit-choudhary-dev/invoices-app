import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function OwnerDashboard() {
  const navigate = useNavigate();
  const [members, setMembers] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("manager");


  const company = JSON.parse(localStorage.getItem("company") || "{}");
  const company_email = company.company_email || company.email || "";

  const fetchMembers = async () => {
    if (!company_email) return;
    const res = await fetch(`http://127.0.0.1:8000/api/members/?company_email=${company_email}`);
    const data = await res.json();
    setMembers(Array.isArray(data) ? data : []);
  };

  useEffect(() => {
    if (!company_email) {
      navigate("/login");
      return;
    }
    fetchMembers();
  }, []);

  const handleInvite = async () => {
    if (!name || !email) {
      alert("Enter Name aur Email ");
      return;
    }
    const res = await fetch("http://127.0.0.1:8000/api/members/invite/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        company_email: company_email,
        name: name,
        email: email,
        role: role,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      alert("Invite Sent!");
      setName("");
      setEmail("");
      fetchMembers();
    } else {
      alert(data.error || "Invite Failed");
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "auto", fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>Owner Dashboard</h2>
        <button onClick={handleLogout} style={{ padding: "8px 16px", cursor: "pointer" }}>Logout</button>
      </div>

      <p>Logged in as: <b>{company_email}</b></p>

      <div style={{ border: "1px solid #ddd", padding: "20px", borderRadius: "10px", marginTop: "20px" }}>
        <h3>Add Manager</h3>
        <input
          placeholder="Manager Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{ display: "block", width: "100%", padding: "10px", marginBottom: "10px" }}
        />
        <input
          placeholder="Manager Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ display: "block", width: "100%", padding: "10px", marginBottom: "10px" }}
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          style={{ display: "block", width: "100%", padding: "10px", marginBottom: "10px" }}
        >
          <option value="manager">Manager</option>
          <option value="employee">Employee</option>
          <option value="finance">Finance</option>
        </select>
        <button onClick={handleInvite} style={{ width: "100%", padding: "12px", background: "black", color: "white", border: "none", borderRadius: "5px", cursor: "pointer" }}>
          Send Invite
        </button>
      </div>

      <div style={{ marginTop: "30px" }}>
        <h3>Team Members ({members.length})</h3>
        {members.length === 0 && <p>No members yet.</p>}
        {members.map((m, i) => (
          <div key={i} style={{ border: "1px solid #eee", padding: "12px", borderRadius: "8px", marginBottom: "10px", display: "flex", justifyContent: "space-between" }}>
            <span><b>{m.name}</b> - {m.email}</span>
            <span>{m.role} | {m.status || "invited"}</span>
          </div>
        ))}
      </div>
    </div>
  );
}