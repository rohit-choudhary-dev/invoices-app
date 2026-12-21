from django.contrib import admin
from .models import Member

@admin.register(Member)
class MemberAdmin(admin.ModelAdmin):
    list_display = ('name', 'email', 'role', 'company_email', 'unique_id', 'status')
    search_fields = ('name', 'email', 'company_email', 'unique_id')
    list_filter = ('role', 'status')