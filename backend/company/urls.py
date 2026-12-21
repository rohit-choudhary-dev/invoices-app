from django.urls import path
from .views import CompanyViewSet

company_create = CompanyViewSet.as_view({'post': 'create'})
company_detail = CompanyViewSet.as_view({'get': 'retrieve'})
gst_verification = CompanyViewSet.as_view({'post': 'gst_verification'})
otp_create = CompanyViewSet.as_view({'post': 'send_otp'})
otp_verify = CompanyViewSet.as_view({'post': 'verify_otp'})
company_auth = CompanyViewSet.as_view({'post': 'auth'})

urlpatterns = [
    path('', company_create),
    path('<int:pk>/', company_detail),
    path('gst-verification/', gst_verification),
    path('otps/', otp_create),
    path('verify-otp/', otp_verify),
    path('auth/', company_auth),
]