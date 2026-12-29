import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Signup.css";

const API = "https://invoices-backend-6gxc.onrender.com/api/companies";

export default function Signup() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        company_name: "",
        email: "",
        gst_number: "",
        password: "",
    });

    const [otp, setOtp] = useState(["", "", "", "", "", ""]);
    const [gstVerified, setGstVerified] = useState(false);
    const [otpSent, setOtpSent] = useState(false);
    const [otpVerified, setOtpVerified] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const verifyGST = async () => {
        if (!form.gst_number) {
            alert("Please enter GST Number");
            return;
        }
        setLoading(true);
        try {
            const res = await fetch(`${API}/gst-verification/`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ gst_number: form.gst_number }),
            });
            const data = await res.json();
            if (res.ok) {
                setGstVerified(true);
                if (data.company_name) {
                    setForm((f) => ({ ...f, company_name: data.company_name }));
                }
                alert("GST Verified");
            } else {
                alert(data.message || "GST Verification Failed");
            }
        } catch (err) {
            alert("Cannot connect to server");
        }
        setLoading(false);
    };

    const sendOTP = async () => {
        if (!form.email) {
            alert("Please enter Email");
            return;
        }
        setLoading(true);
        try {
            const res = await fetch(`${API}/otps/`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: form.email }),
            });
            const data = await res.json();
            if (res.ok) {
                setOtpSent(true);
                setOtpVerified(false);
                setOtp(["", "", "", "", "", ""]);
                alert("OTP sent to Email. Please check your Gmail");
            } else {
                alert(data.message || "OTP Failed");
            }
        } catch (err) {
            alert("Cannot connect to server");
        }
        setLoading(false);
    };

    const handleOtpChange = (index, value) => {
        if (!/^[0-9]?$/.test(value)) return;
        const next = [...otp];
        next[index] = value;
        setOtp(next);
        if (value && index < 5) {
            document.getElementById(`otp-${index + 1}`)?.focus();
        }
        if (!value && index > 0) {
            document.getElementById(`otp-${index - 1}`)?.focus();
        }
    };

    const verifyOTP = async () => {
        const otpCode = otp.join("");
        if (otpCode.length !== 6) {
            alert("Please enter 6 Digit OTP");
            return;
        }
        setLoading(true);
        try {
            const res = await fetch(`${API}/verify-otp/`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: form.email, otp: otpCode }),
            });
            const data = await res.json();
            if (res.ok) {
                setOtpVerified(true);
                alert("OTP Verified");
            } else {
                setOtpVerified(false);
                alert(data.message || data.error || "OTP does not match");
            }
        } catch (err) {
            alert("Cannot connect to server");
        }
        setLoading(false);
    };

    const handleSignup = async () => {
        if (!form.company_name || !form.email || !form.gst_number || !form.password) {
            alert("Please fill all fields");
            return;
        }
        if (!gstVerified) {
            alert("Please verify GST first");
            return;
        }
        if (!otpVerified) {
            alert("Please verify OTP first");
            return;
        }
        setLoading(true);
        try {
            const res = await fetch(`${API}/`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...form, otp: otp.join("") }),
            });
            const data = await res.json();
            if (res.ok) {
                alert("Registration Successful. Please Login");
                navigate("/login");
            } else {
                alert(data.error || data.message || "Registration Failed");
            }
        } catch (err) {
            alert("Cannot connect to server");
        }
        setLoading(false);
    };

    return (
        <div className="signup-page">
            <div className="signup-left">
                <div className="logo">
                    Invoice<span>Guard</span>
                </div>
                <h1>Secure Invoice Management for Indian Companies</h1>
                <p>Manage GST invoices, track payments and stay compliant - all in one place.</p>
            </div>

            <div className="signup-right">
                <h2>Sign Up to InvoiceGuard</h2>
                <p className="subtitle">Create your company account</p>

                <label>Company Name</label>
                <input
                    name="company_name"
                    placeholder="Test Company"
                    value={form.company_name}
                    onChange={handleChange}
                />

                <label>Company Email</label>
                <div className="input-row">
                    <input
                        name="email"
                        placeholder="company@gmail.com"
                        value={form.email}
                        onChange={handleChange}
                    />
                    <button type="button" className="btn-blue" onClick={sendOTP} disabled={loading}>
                        Send OTP
                    </button>
                </div>

                <label>Enter OTP</label>
                <div className="otp-row">
                    {otp.map((d, i) => (
                        <input
                            key={i}
                            id={`otp-${i}`}
                            value={d}
                            onChange={(e) => handleOtpChange(i, e.target.value)}
                            maxLength={1}
                            inputMode="numeric"
                        />
                    ))}
                </div>
                <button type="button" className="btn-verify-otp" onClick={verifyOTP} disabled={loading || !otpSent}>
                    {loading ? "Checking..." : "Verify OTP"}
                </button>
                {otpVerified && <p className="success-text">OTP Verified</p>}
                {otpSent && (
                    <button type="button" className="btn-resend" onClick={sendOTP}>
                        Resend OTP
                    </button>
                )}

                <label>GST Number</label>
                <div className="input-row">
                    <input
                        name="gst_number"
                        placeholder="22AAAAA0000A1Z5"
                        value={form.gst_number}
                        onChange={handleChange}
                    />
                    <button type="button" className="btn-blue" onClick={verifyGST} disabled={loading}>
                        Verify GST
                    </button>
                </div>
                {gstVerified && <p className="success-text">GST Verified</p>}

                <label>Password</label>
                <input
                    name="password"
                    type="password"
                    placeholder="Enter Password"
                    value={form.password}
                    onChange={handleChange}
                />

                <button type="button" className="btn-create" onClick={handleSignup} disabled={loading}>
                    {loading ? "Please Wait..." : "Create Account"}
                </button>

                <p className="login-link">
                    Already have an account? <a href="/login">Login</a>
                </p>
            </div>
        </div>
    );
}