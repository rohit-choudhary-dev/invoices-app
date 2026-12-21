from django.db import models

class Invoice(models.Model):
    invoice_number = models.CharField(max_length=100)
    vendor_name = models.CharField(max_length=255)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    invoice_date = models.DateField()
    company_email = models.EmailField()
    pdf_file = models.FileField(upload_to='invoices/')
    status = models.CharField(max_length=50, default='SAVED')
    pending_with = models.CharField(max_length=50, default='EMPLOYEE')
    ml_prediction = models.CharField(max_length=50, blank=True, null=True)
    ml_confidence = models.FloatField(blank=True, null=True)
    phonepe_transaction_id = models.CharField(max_length=100, blank=True, null=True)
    payment_status = models.CharField(max_length=50, default='UNPAID')
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.invoice_number} - {self.vendor_name}"