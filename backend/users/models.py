from django.db import models
import random, string, uuid
from django.contrib.auth.hashers import make_password, check_password

class Member(models.Model):
    ROLE_CHOICES = [
        ('Manager', 'Manager'),
        ('Finance', 'Finance'),
        ('Employee', 'Employee'),
    ]

    name = models.CharField(max_length=100)
    email = models.EmailField()
    role = models.CharField(max_length=20, choices=ROLE_CHOICES)
    company_email = models.EmailField(help_text="Owner / Company ka email")
    password = models.CharField(max_length=200, blank=True, null=True)
    unique_id = models.CharField(max_length=20, unique=True, blank=True)
    status = models.CharField(max_length=20, default="Active")
    invite_token = models.CharField(max_length=100, blank=True, null=True, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        if not self.unique_id:
            prefix = self.role[:3].upper() if self.role else "MEM"
            code = ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))
            self.unique_id = f"{prefix}-{code}"
        if not self.invite_token:
            self.invite_token = str(uuid.uuid4())[:8]
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.name} - {self.role} - {self.company_email}"

    def set_password(self, raw):
        self.password = make_password(raw)
    def check_password(self, raw):
        return check_password(raw, self.password)

    class Meta:
        unique_together = ('email', 'company_email')