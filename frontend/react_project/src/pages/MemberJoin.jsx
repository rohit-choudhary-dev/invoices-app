import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./MemberJoin.css";

function MemberJoin() {
    const { token } = useParams();
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: "", email: "", role: "", password: "", confirm_password: "" });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchInvite = async () => {
            try {
                const res = await fetch(`http://127.0.0.1:8000/api/members/join/${token}/`);
                const data = await res.json();
                if (res.ok) {
                    setForm((prev) => ({ ...prev, name: data.name || "", email: data.email || "", role: data.role || "" }));
                } else {
                    alert("Link galat hai ya expire ho gaya");
                }
            } catch (e) {
                alert("Backend does not connect");
            }
            setLoading(false);
        };
        if (token) fetchInvite();
    }, [token]);

    const handleJoin = async (e) => {
        e.preventDefault();
        if (form.password !== form.confirm_password) return alert("Password and Confirm Password do not match");

        const res = await fetch(`http://127.0.0.1:8000/api/members/join/${token}/confirm/`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ password: form.password, confirm_password: form.confirm_password }),
        });
        const data = await res.json();
        if (res.ok) {
            alert(`${form.role} Joined Successfully!`);
            if (form.role === "manager") {
                navigate("/manager");
            } else if (form.role === "employee") {
                navigate("/employee");
            } else if (form.role === "finance") {
                navigate("/finance");
            } else {
                navigate("/login");
            }
        } else {
            alert(data.error || "Join Failed");
        }
    };

    if (loading) return <p>Loading...</p>;

    return (
        <div className="member-join-page">
            <div className="member-join-left">
                <h2>InvoiceGuard</h2>
                <h1>Complete Your <span>Profile</span></h1>
                <p>You are invited to join the company</p>
                <p>Set your password to continue</p>
            </div>

            <div className="member-join-right">
                <h2>Join as {form.role || "Member"}</h2>
                <form onSubmit={handleJoin}>
                    <label>Your Name</label>
                    <input value={form.name} readOnly />

                    <label>Your Email</label>
                    <input value={form.email} readOnly />

                    <label>Your Role</label>
                    <input value={form.role} readOnly />

                    <label>Create Password</label>
                    <input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />

                    <label>Confirm Password</label>
                    <input type="password" placeholder="Confirm password" value={form.confirm_password} onChange={(e) => setForm({ ...form, confirm_password: e.target.value })} />

                    <button type="submit">Join Company & Open My Dashboard</button>
                </form>
            </div>
        </div>
    );
}

export default MemberJoin;