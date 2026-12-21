import random, os, requests
from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.decorators import action
from django.core.mail import send_mail
from django.conf import settings
from .models import Company, OTP
from .serializers import CompanySerializer
from django.contrib.auth.hashers import check_password

TEST_GST = "22AAAAA0000A1Z5"

def check_gst(gst_number):
    if gst_number == TEST_GST:
        return True, {"taxpayerInfo": {"tradeNam": "Test Company"}}
    try:
        res = requests.get(
            f"https://www.gstinapi.in/v1/gstin/{gst_number}",
            headers={"x-api-key": os.getenv("GST_API_KEY")},
            timeout=10
        )
        if res.status_code == 200:
            return True, res.json()
        return False, None
    except:
        return False, None

class CompanyViewSet(viewsets.ViewSet):

    def retrieve(self, request, pk=None):
        try:
            company = Company.objects.get(pk=pk)
        except Company.DoesNotExist:
            return Response({'error': 'Company not found'}, status=status.HTTP_404_NOT_FOUND)
        return Response(CompanySerializer(company).data)

    @action(detail=False, methods=['post'], url_path='gst-verification')
    def gst_verification(self, request):
        gst_number = request.data.get('gst_number')
        if not gst_number:
            return Response({'message': 'GST Number is required'}, status=status.HTTP_400_BAD_REQUEST)
        if Company.objects.filter(gst_number=gst_number).exists():
            return Response({'message': 'GST Number already registered'}, status=status.HTTP_400_BAD_REQUEST)
        is_valid, data = check_gst(gst_number)
        if not is_valid:
            return Response({'message': 'Invalid GST Number'}, status=status.HTTP_400_BAD_REQUEST)
        company_name = data["taxpayerInfo"].get("tradeNam", "Test Company") if data and "taxpayerInfo" in data else "Test Company"
        return Response({'message': 'GST Verified', 'company_name': company_name})

    @action(detail=False, methods=['post'], url_path='otps')
    def send_otp(self, request):
        email = request.data.get('email')
        if not email:
            return Response({'message': 'Email is required'}, status=status.HTTP_400_BAD_REQUEST)
        otp_code = str(random.randint(100000, 999999))
        OTP.objects.update_or_create(email=email, defaults={'otp': otp_code})
        # Test Email -> Terminal, Real Email -> Gmail
        if email == 'test@test.com' or email.endswith('@test.com'):
            print(f"TEST OTP for {email} is: {otp_code}")
            return Response({'message': 'OTP sent to Email', 'test_otp': otp_code})
        try:
            send_mail('Your OTP Code', f'Your OTP is {otp_code}', settings.DEFAULT_FROM_EMAIL, [email], fail_silently=False)
        except Exception as e:
            print(f"Email Failed: {e}, OTP: {otp_code}")
            return Response({'message': 'OTP sent to Email', 'test_otp': otp_code})
        return Response({'message': 'OTP sent to Email'})

    @action(detail=False, methods=['post'], url_path='verify-otp')
    def verify_otp(self, request):
        email = request.data.get('email')
        otp_code = request.data.get('otp')
        if not email or not otp_code:
            return Response({'message': 'Email and OTP are required'}, status=status.HTTP_400_BAD_REQUEST)
        if not OTP.objects.filter(email=email, otp=otp_code).exists():
            return Response({'message': 'OTP does not match'}, status=status.HTTP_400_BAD_REQUEST)
        return Response({'message': 'OTP Verified'})


    # @action(detail=False, methods=['post'], url_path='auth')
    # def auth(self, request):
    #     try:
    #         company = Company.objects.get(email=request.data.get('email'), password=request.data.get('password'))
    #     except Company.DoesNotExist:
    #         return Response({'error': 'Invalid Email or Password'}, status=status.HTTP_400_BAD_REQUEST)
    #     return Response({'message': 'Login Successful', 'company': CompanySerializer(company).data})
    @action(detail=False, methods=['post'], url_path='auth')
    def auth(self, request):
        try:
            company = Company.objects.filter(email=request.data.get('email')).first()

            if not company:
                return Response({'error': 'Invalid Email or Password'}, status=status.HTTP_400_BAD_REQUEST)

            if not check_password(request.data.get('password'), company.password):
                return Response({'error': 'Invalid Email or Password'}, status=status.HTTP_400_BAD_REQUEST)

            return Response({'message': 'Login Successful', 'company': CompanySerializer(company).data})
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    def create(self, request):
        email = request.data.get('email')
        otp_code = request.data.get('otp')
        gst_number = request.data.get('gst_number')
        if not OTP.objects.filter(email=email, otp=otp_code).exists():
            return Response({'error': 'Invalid OTP'}, status=status.HTTP_400_BAD_REQUEST)
        if Company.objects.filter(gst_number=gst_number).exists():
            return Response({'error': 'GST Number already exists'}, status=status.HTTP_400_BAD_REQUEST)
        if Company.objects.filter(email=email).exists():
            return Response({'error': 'Email already exists'}, status=status.HTTP_400_BAD_REQUEST)
        serializer = CompanySerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(is_verified=True)
            OTP.objects.filter(email=email).delete()
            return Response({'message': 'Registration Successful'}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)