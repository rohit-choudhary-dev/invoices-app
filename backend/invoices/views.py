import time
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Invoice
from .serializers import InvoiceSerializer
from .ml_model import check_duplicate
from .phonepe import initiate_phonepe_payment, check_phonepe_status

class InvoiceViewSet(viewsets.ModelViewSet):
    queryset = Invoice.objects.all().order_by('-uploaded_at')
    serializer_class = InvoiceSerializer

    def perform_create(self, serializer):
        serializer.save(status='SAVED', pending_with='EMPLOYEE')

    @action(detail=True, methods=['post'])
    @action(detail=True, methods=['post'])
    
    @action(detail=True, methods=['post'])
    def send_to_manager(self, request, pk=None):
        invoice = self.get_object()
        invoice.status = 'PENDING'
        invoice.pending_with = 'ML'
        invoice.save()

        old_invoices = Invoice.objects.exclude(id=invoice.id)
        prediction, confidence = check_duplicate(invoice, old_invoices)

        invoice.ml_prediction = prediction
        invoice.ml_confidence = confidence

        if prediction == 1:
            invoice.status = 'DUPLICATE_FLAGGED'
        else:
            invoice.status = 'SENT_TO_MANAGER'

        invoice.pending_with = 'MANAGER'
        invoice.save()
        return Response(InvoiceSerializer(invoice).data)
    @action(detail=True, methods=['post'])
    def approve_by_manager(self, request, pk=None):
        invoice = self.get_object()
        invoice.status = 'APPROVED'; invoice.pending_with = 'FINANCE'; invoice.save()
        return Response({"message": "Manager approve"})

    @action(detail=True, methods=['post'])
    def reject_by_manager(self, request, pk=None):
        invoice = self.get_object()
        invoice.status = 'REJECTED'; invoice.pending_with = 'DONE'; invoice.save()
        return Response({"message": "Manager Reject"})

    @action(detail=True, methods=['post'])
    def create_phonepe_payment(self, request, pk=None):
        invoice = self.get_object()
        if invoice.status != 'APPROVED':
            return Response({"error": "Invoice not approved "}, status=400)
        if invoice.payment_status == 'SUCCESS':
            return Response({"error": "Already paid "}, status=400)
        merchant_txn_id = f"INV{invoice.id}_{int(time.time())}"
        result = initiate_phonepe_payment(merchant_txn_id, int(invoice.amount * 100))
        print("PHONEPE RESULT:",result)
        if result.get('success'):
            invoice.phonepe_transaction_id = merchant_txn_id; invoice.save()
            return Response({"redirect_url": result['data']['instrumentResponse']['redirectInfo']['url']})
        return Response({"error": "PhonePe payment initiate fail", "details": result}, status=400)

    @action(detail=True, methods=['post'])
    def verify_phonepe_payment(self, request, pk=None):
        invoice = self.get_object()
        if not invoice.phonepe_transaction_id:
            return Response({"error": "Transaction ID nahi hai"}, status=400)
        result = check_phonepe_status(invoice.phonepe_transaction_id)
        if result.get('code') == 'PAYMENT_SUCCESS':
            invoice.payment_status = 'SUCCESS'; invoice.status = 'PAID'; invoice.pending_with = 'DONE'; invoice.save()
            return Response({"message": "Payment Successful", "status": "PAID"})
        invoice.payment_status = 'FAILED'; invoice.save()
        return Response({"message": "Payment Failed", "details": result})