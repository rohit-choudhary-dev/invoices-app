from django.urls import path
from .views import InvoiceViewSet

invoice_list = InvoiceViewSet.as_view({'get':'list','post':'create'})
invoice_detail = InvoiceViewSet.as_view({'get':'retrieve','put':'update','patch':'partial_update','delete':'destroy'})

urlpatterns = [
    path('invoices/', invoice_list, name='invoice-list'),
    path('invoices/<int:pk>/', invoice_detail, name='invoice-detail'),
    path('invoices/<int:pk>/send-to-manager/', InvoiceViewSet.as_view({'post':'send_to_manager'}), name='invoice-send'),
    path('invoices/<int:pk>/approve/', InvoiceViewSet.as_view({'post':'approve_by_manager'}), name='invoice-approve'),
    path('invoices/<int:pk>/reject/', InvoiceViewSet.as_view({'post':'reject_by_manager'}), name='invoice-reject'),
    path('invoices/<int:pk>/pay/', InvoiceViewSet.as_view({'post':'create_phonepe_payment'}), name='invoice-pay'),
    path('invoices/<int:pk>/verify/', InvoiceViewSet.as_view({'post':'verify_phonepe_payment'}), name='invoice-verify'),
]