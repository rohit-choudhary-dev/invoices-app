from rest_framework import serializers
from .models import Invoice

class InvoiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Invoice
        fields = '__all__'
        read_only_fields = ['id','company_email','ml_prediction','ml_confidence','status','pending_with','phonepe_transaction_id','payment_status','uploaded_at']