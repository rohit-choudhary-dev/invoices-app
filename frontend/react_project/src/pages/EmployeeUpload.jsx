import { useState, useEffect } from "react";
import api from "../api/api";
import "./EmployeeUpload.css";

export default function EmployeeUpload() {
    const [form, setForm] = useState({ invoiceNumber: "", vendorName: "", amount: "", invoiceDate: "" });
    const [file, setFile] = useState(null);
    const [invoices, setInvoices] = useState([]);
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        api.get("/invoices/").then((res) => setInvoices(res.data.results || res.data)).catch(console.log);
    }, []);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleEdit = (inv) => {
        setEditingId(inv.id);
        setForm({ invoiceNumber: inv.invoice_number, vendorName: inv.vendor_name, amount: inv.amount, invoiceDate: inv.invoice_date });
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const clearForm = () => {
        setEditingId(null);
        setFile(null);
        setForm({ invoiceNumber: "", vendorName: "", amount: "", invoiceDate: "" });
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are ou sure to delete")) return;
        try {
            await api.delete(`/invoices/${id}/`);
            setInvoices(invoices.filter((inv) => inv.id !== id));
            alert("Invoice Deleted");
        } catch (err) { alert("Delete Failed"); }
    };

    const handleSend = async (id) => {
        try {
            const res = await api.post(`/invoices/${id}/send-to-manager/`);
            setInvoices(invoices.map((inv) => (inv.id === id ? res.data : inv)));
            // alert(res.data.status === "DUPLICATE_FLAGGED" ? " Duplicate!" : "Sent to Manager");
            alert("Sent to manager")
        } catch (err) { alert("Send Failed"); }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!editingId && !file) return alert("Please select Invoice PDF");
        const formData = new FormData();
        formData.append("invoice_number", form.invoiceNumber);
        formData.append("vendor_name", form.vendorName);
        formData.append("amount", form.amount);
        formData.append("invoice_date", form.invoiceDate);
        if (file) formData.append("pdf_file", file);
        try {
            if (editingId) {
                const res = await api.patch(`/invoices/${editingId}/`, formData);
                setInvoices(invoices.map((inv) => (inv.id === editingId ? res.data : inv)));
                alert("Invoice Updated Successfully");
            } else {
                const res = await api.post("/invoices/", formData);
                setInvoices([res.data, ...invoices]);
                alert("Invoice Saved Successfully");
            }
            clearForm();
            e.target.reset();
        } catch (err) { alert("Failed: " + JSON.stringify(err.response?.data)); }
    };

    return (
        <div className="employee-dashboard">
            <div className="dashboard-container">
                <h1 className="dashboard-title">Employee Dashboard</h1>
                <p className="dashboard-subtitle">Upload invoices for approval</p>
                <div className="upload-card">
                    <h2 className="card-title">{editingId ? "Edit Invoice" : "Upload New Invoice"}</h2>
                    <form onSubmit={handleUpload} className="upload-form">
                        <input className="form-input" name="invoiceNumber" value={form.invoiceNumber} onChange={handleChange} placeholder="Invoice Number (e.g. INV-1001)" required />
                        <input className="form-input" name="vendorName" value={form.vendorName} onChange={handleChange} placeholder="Vendor Name" required />
                        <input className="form-input" name="amount" type="number" value={form.amount} onChange={handleChange} placeholder="Amount (₹)" required />
                        <input className="form-input" name="invoiceDate" type="date" value={form.invoiceDate} onChange={handleChange} required />
                        <div className="file-group">
                            <label className="file-label">{editingId ? "Change Invoice PDF (optional)" : "Upload Invoice PDF"}</label>
                            <input className="form-input" type="file" accept=".pdf" onChange={(e) => setFile(e.target.files[0])} />
                        </div>
                        <button type="submit" className="upload-btn">{editingId ? "Update Invoice" : "Upload Invoice"}</button>
                        {editingId && <button type="button" className="cancel-btn" onClick={clearForm}>Cancel Edit</button>}
                    </form>
                </div>
                <div className="invoice-card">
                    <h2 className="card-title">My Uploaded Invoices</h2>
                    {invoices.length === 0 ? <p className="empty-text">No invoices uploaded yet</p> :
                        invoices.map((inv) => {
                            const isSent = inv.status !== "SAVED";
                            return (
                                <div key={inv.id} className="invoice-item">
                                    <div>
                                        <p className="invoice-name">{inv.invoice_number} - {inv.vendor_name}</p>
                                        <p className="invoice-detail">₹{inv.amount} | {inv.invoice_date} | {inv.status}</p>
                                    </div>
                                    <div className="invoice-actions">
                                        <button className={isSent ? "btn-sent" : "btn-send"} onClick={() => handleSend(inv.id)} disabled={isSent}>
                                            {isSent ? "Sent to Manager" : "Send to Manager"}
                                        </button>
                                        <button className="btn-edit" onClick={() => handleEdit(inv)} disabled={isSent}>Edit</button>
                                        <button className="btn-delete" onClick={() => handleDelete(inv.id)} disabled={isSent}>Delete</button>
                                    </div>
                                </div>
                            );
                        })}
                </div>
            </div>
        </div>
    );
}