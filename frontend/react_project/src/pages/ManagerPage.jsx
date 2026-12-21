import React, { useState, useEffect } from "react";
import api from "../api/api";
import "./ManagerPage.css";

function ManagerPage() {
    const [invoices, setInvoices] = useState([]);

    useEffect(() => {
        api.get("/invoices/")
            .then((res) => setInvoices(res.data.results || res.data))
            .catch((err) => console.log(err));
    }, []);

    const handleAction = async (id, action) => {
        try {
            if (action === "Approved") {
                await api.post(`/invoices/${id}/approve/`);
            } else {
                await api.post(`/invoices/${id}/reject/`);
            }
            setInvoices(invoices.map((inv) =>
                inv.id === id
                    ? { ...inv, status: action === "Approved" ? "APPROVED" : "REJECTED" }
                    : inv
            ));
        } catch (err) {
            alert("Action failed");
            console.log(err.response?.data);
        }
    };

    return (
        <div className="manager-dashboard">
            <div className="manager-container">
                <h1 className="manager-title">Manager Dashboard</h1>
                <p className="manager-subtitle">Review invoices uploaded by employees</p>

                <div className="stats-row">
                    <div className="stat-card">
                        <p className="stat-label">Total Invoices</p>
                        <h3 className="stat-number">{invoices.length}</h3>
                    </div>
                    <div className="stat-card">
                        <p className="stat-label">Pending Review</p>
                        <h3 className="stat-number">{invoices.filter((i) => i.status === "SENT_TO_MANAGER").length}</h3>
                    </div>
                    <div className="stat-card">
                        <p className="stat-label">Approved</p>
                        <h3 className="stat-number">{invoices.filter((i) => i.status === "APPROVED").length}</h3>
                    </div>
                    <div className="stat-card">
                        <p className="stat-label">Rejected</p>
                        <h3 className="stat-number">{invoices.filter((i) => i.status === "REJECTED").length}</h3>
                    </div>
                </div>

                <div className="table-card">
                    <h2 className="table-title">All Invoices</h2>
                    {invoices.length === 0 ? (
                        <p className="empty-text">No invoices uploaded yet</p>
                    ) : (
                        <table className="invoice-table">
                            <thead>
                                <tr>
                                    <th>Invoice Number</th>
                                    <th>Vendor</th>
                                    <th>Amount</th>
                                    <th>Date</th>
                                    <th>Invoice PDF</th>
                                    <th>ML Check</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {invoices.map((inv) => (
                                    <tr key={inv.id}>
                                        <td>{inv.invoice_number}</td>
                                        <td>{inv.vendor_name}</td>
                                        <td>₹{inv.amount}</td>
                                        <td>{inv.invoice_date}</td>
                                        <td>
                                            <a href={inv.pdf_file} target="_blank" rel="noreferrer">
                                                <button className="btn-view">View PDF</button>
                                            </a>
                                        </td>
                                        <td>
                                            {Number(inv.ml_prediction) === 1 ? (
                                                <span className="badge-rejected">Duplicate ({Math.round(inv.ml_confidence * 100)}%)</span>
                                            ) : (
                                                <span className="badge-approved">Not Duplicate ({Math.round((1 - inv.ml_confidence) * 100)}%)</span>
                                            )}
                                        </td>
                                        <td>
                                            <span className={
                                                inv.status === "APPROVED" ? "badge-approved" :
                                                    inv.status === "REJECTED" || inv.status === "REJECTED_BY_ML" ? "badge-rejected" : "badge-pending"
                                            }>
                                                {inv.status}
                                            </span>
                                        </td>
                                        <td>
                                            {inv.status === "SENT_TO_MANAGER" ? (
                                                <div className="action-buttons">
                                                    <button className="btn-approve" onClick={() => handleAction(inv.id, "Approved")}>Approve</button>
                                                    <button className="btn-reject" onClick={() => handleAction(inv.id, "Rejected")}>Reject</button>
                                                </div>
                                            ) : "-"}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}

export default ManagerPage;