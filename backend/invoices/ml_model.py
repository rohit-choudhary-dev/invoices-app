import pandas as pd
from sklearn.linear_model import LogisticRegression

X = pd.DataFrame([
    [1, 1, 0, 1, 0],
    [1, 1, 0, 1, 1],
    [1, 0, 0, 1, 0],
    [0, 1, 500, 0, 10],
    [0, 0, 2000, 0, 30],
    [0, 1, 100, 0, 5],
    [1, 1, 10, 1, 0],
], columns=[
    'same_invoice_number',
    'same_vendor',
    'amount_difference',
    'same_amount',
    'date_difference_days',
])

y = [1, 1, 1, 0, 0, 0, 1]

model = LogisticRegression()
model.fit(X, y)

def check_duplicate(new_invoice, old_invoices):
    if not old_invoices.exists():
        return 0, 0

    best_confidence = 0

    for old in old_invoices:
        same_number = 1 if new_invoice.invoice_number == old.invoice_number else 0
        same_vendor = 1 if (new_invoice.vendor_name or "").lower() == (old.vendor_name or "").lower() else 0
        amount_diff = abs(float(new_invoice.amount or 0) - float(old.amount or 0))
        same_amount = 1 if amount_diff < 1 else 0

        if new_invoice.invoice_date and old.invoice_date:
            date_diff = abs((new_invoice.invoice_date - old.invoice_date).days)
        else:
            date_diff = 999

        features = pd.DataFrame([{
            'same_invoice_number': same_number,
            'same_vendor': same_vendor,
            'amount_difference': amount_diff,
            'same_amount': same_amount,
            'date_difference_days': date_diff,
        }])

        prediction = model.predict(features)[0]
        confidence = float(model.predict_proba(features)[0][1])
        best_confidence = max(best_confidence, confidence)

        if prediction == 1:
            return 1, confidence

    return 0, best_confidence