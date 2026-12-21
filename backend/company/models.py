from django.db import models

class Company(models.Model):
    company_name = models.CharField(max_length=255)
    email = models.EmailField(unique=True)
    gst_number = models.CharField(max_length=15, unique=True)
    password = models.CharField(max_length=255)
    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

class OTP(models.Model):
    email = models.EmailField()
    otp = models.CharField(max_length=6)
    created_at = models.DateTimeField(auto_now_add=True)