import { useEffect, useState } from "react";
import axios from "axios";
import "./FinancePage.css";

const api = axios.create({
    baseURL: "http://127.0.0.1:8000/api",
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("access");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

function FinancePage() {
    const [invoices, setInvoices] = useState([]);
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const fetchInvoices = async () => {
        try {
            const res = await api.get("/invoices/");
            const data = Array.isArray(res.data) ? res.data : res.data.results || [];

            const financeInvoices = data.filter((inv) => {
                const status = (inv.status || "").toLowerCase();
                return (
                    !status.includes("draft") &&
                    !status.includes("uploaded") &&
                    !status.includes("sent to manager") &&
                    !status.includes("pending manager") &&
                    !status.includes("rejected")
                );
            });

            setInvoices(financeInvoices);
        } catch (err) {
            console.log(err);
            alert("Failed to load invoices");
        }
    };

    useEffect(() => {
        fetchInvoices();
    }, []);

    const handlePaid = async (id) => {
        try {
            const res = await api.post(`/invoices/${id}/pay/`);
            window.location.href = res.data.redirect_url;
        } catch (err) {
            console.log(err);
            alert("Failed to Paid");
        }
    };
    const handleReject = async (id) => {
        try {
            await api.post(`/invoices/${id}/reject/`);
            alert("Rejected");
            fetchInvoices();
        } catch (err) {
            console.log(err);
            alert("Failed to reject");
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        window.location.href = "/";
    };

    return (
        <div className="finance-container">
            <div className="finance-header">
                <div>
                    <h2>Finance Dashboard</h2>
                    <p>Welcome, {user.username || "Finance"}</p>
                </div>
                <button className="logout-btn" onClick={handleLogout}>
                    Logout
                </button>
            </div>

            <h3>Approved Invoices</h3>

            {invoices.length === 0 ? (
                <p>No approved invoices yet.</p>
            ) : (
                <table>
                    <thead>
                        <tr>
                            <th>Vendor</th>
                            <th>Invoice No</th>
                            <th>Amount</th>
                            <th>Date</th>
                            <th>Status</th>
                            <th>File</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoices.map((inv) => (
                            <tr key={inv.id}>
                                <td>{inv.vendor_name}</td>
                                <td>{inv.invoice_number}</td>
                                <td>₹{inv.amount}</td>
                                <td>{inv.invoice_date}</td>
                                <td>{inv.status}</td>
                                <td>
                                    {inv.file ? (
                                        <a href={inv.file} target="_blank" rel="noreferrer">
                                            View
                                        </a>
                                    ) : (
                                        "-"
                                    )}
                                </td>
                                <td>
                                    {inv.status === "Paid" ? (
                                        <span>Paid ✓</span>
                                    ) : (
                                        <>
                                            <button onClick={() => handlePaid(inv.id)}>
                                                Mark as Paid
                                            </button>
                                            <button onClick={() => handleReject(inv.id)}>
                                                Reject
                                            </button>
                                        </>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default FinancePage;