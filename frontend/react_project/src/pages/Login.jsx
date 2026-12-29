import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";

const API = "https://invoices-backend-6gxc.onrender.com/api/companies/auth/";

export default function Login() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        email: "",
        password: "",
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleLogin = async () => {
        if (!form.email || !form.password) {
            alert("Please enter Email and Password");
            return;
        }
        setLoading(true);
        try {
            const res = await fetch(API, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });
            const data = await res.json();
            if (res.ok) {
                localStorage.setItem("company", JSON.stringify(data.company));
                alert("Login Successful");
                navigate("/dashboard");
            } else {
                alert(data.error || "Invalid Email or Password");
            }
        } catch (err) {
            alert("Cannot connect to server");
        }
        setLoading(false);
    };

    return (
        <div className="login-page">
            <div className="login-left">
                <div className="logo">InvoiceGuard</div>
                <h1>Welcome Back to InvoiceGuard</h1>
                <p>Manage Invoices Securely</p>
                <p>Real-time Invoice Tracking</p>
            </div>

            <div className="login-right">
                <h2>Login to InvoiceGuard</h2>

                <label>Company Email</label>
                <input
                    name="email"
                    placeholder="company@gmail.com"
                    value={form.email}
                    onChange={handleChange}
                />

                <label>Password</label>
                <input
                    name="password"
                    type="password"
                    placeholder="Enter Password"
                    value={form.password}
                    onChange={handleChange}
                />

                <button type="button" className="btn-login" onClick={handleLogin} disabled={loading}>
                    {loading ? "Please Wait..." : "Login"}
                </button>

                <p className="signup-link">
                    Don't have an account? <a href="/signup">Sign Up</a>
                </p>
            </div>
        </div>
    );
}