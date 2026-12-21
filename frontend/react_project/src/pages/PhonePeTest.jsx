import React, { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

function PhonePeTest() {
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const [paying, setPaying] = useState(false);

    const txn = params.get("txn") || "";
    const amount = params.get("amount") || "0";
    const invoiceId = txn.replace("INV", "").split("_")[0];

    const handlePay = async () => {
        setPaying(true);

        setTimeout(async () => {
            try {
                const res = await fetch(
                    `http://127.0.0.1:8000/api/invoices/${invoiceId}/verify/`,
                    { method: "POST" }
                );
                const data = await res.json();
                if (res.ok) {
                    alert("Payment Successful!");
                    navigate("/finance");
                } else {
                    alert(data.message || "Payment Failed");
                    setPaying(false);
                }
            } catch (e) {
                alert("Backend not connect");
                setPaying(false);
            }
        }, 2000);
    };

    return (
        <div style={{ minHeight: "100vh", background: "#f4f0fa", display: "flex", justifyContent: "center", alignItems: "center" }}>
            <div style={{ background: "white", padding: "40px", borderRadius: "16px", width: "380px", textAlign: "center", boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }}>
                <h1 style={{ color: "#5f259f", margin: "0 0 5px" }}>PhonePe</h1>
                <p style={{ color: "#888", marginTop: 0 }}>Test Payment</p>

                <div style={{ background: "#f4f0fa", borderRadius: "12px", padding: "20px", margin: "25px 0" }}>
                    <p style={{ margin: 0, color: "#666" }}>InvoiceGuard  pay</p>
                    <h2 style={{ margin: "10px 0 0", fontSize: "36px" }}>₹{amount}</h2>
                    <p style={{ margin: "8px 0 0", color: "#999", fontSize: "12px" }}>{txn}</p>
                </div>

                <button
                    onClick={handlePay}
                    disabled={paying}
                    style={{ width: "100%", padding: "15px", background: "#5f259f", color: "white", border: "none", borderRadius: "10px", fontSize: "17px", cursor: "pointer" }}
                >
                    {paying ? "Processing..." : `Pay ₹${amount}`}
                </button>

                <button
                    onClick={() => navigate("/finance")}
                    style={{ width: "100%", padding: "12px", background: "none", color: "#5f259f", border: "none", marginTop: "10px", cursor: "pointer" }}
                >
                    Cancel
                </button>
            </div>
        </div>
    );
}

export default PhonePeTest;