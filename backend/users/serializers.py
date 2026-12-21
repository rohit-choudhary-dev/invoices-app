from rest_framework import serializers
from .models import Member

class MemberSerializer(serializers.ModelSerializer):
    class Meta:
        model = Member
        fields = ['id', 'name', 'email', 'role', 'company_email', 'unique_id', 'status', 'invite_token', 'created_at']
        read_only_fields = ['id', 'unique_id', 'invite_token', 'created_at']