from rest_framework import viewsets
from rest_framework.response import Response
from rest_framework.decorators import action
from .models import Member
from django.core.mail import send_mail
from django.conf import settings

class MemberViewSet(viewsets.ViewSet):
    # Dashboard owner
    def list(self, request):
        company_email = request.query_params.get("company_email")
        if not company_email:
            return Response({"error": "company_email missing"}, status=400)
        members = Member.objects.filter(company_email=company_email).values("id","name","email","role","status","unique_id")
        return Response(list(members))

    # owner add manager
    @action(detail=False, methods=["post"])
    def invite(self, request):
        d = request.data
        name, email, role, company_email = d.get("name"), d.get("email"), d.get("role"), d.get("company_email")
        if not name or not email or not role or not company_email:
            return Response({"error": "All fields required"}, status=400)
        if Member.objects.filter(email=email, company_email=company_email).exists():
            return Response({"error": "Already invited"}, status=400)
        m = Member.objects.create(name=name, email=email, role=role, company_email=company_email, status="Invited")
        link = f"http://localhost:5173/join/{m.invite_token}"
        send_mail("InvoiceGuard Invite", f"Hi {name}, Join as {role}. Click: {link}", settings.EMAIL_HOST_USER, [email], fail_silently=True)
        return Response({"message": "Invite Sent", "invite_link": link}, status=201)

    # Link-open and join
    @action(detail=False, methods=["get"], url_path="join/(?P<token>[^/.]+)")
    def get_invite(self, request, token=None):
        try:
            m = Member.objects.get(invite_token=token)
            return Response({"name": m.name, "email": m.email, "role": m.role, "company_email": m.company_email})
        except: return Response({"error": "Invalid Link"}, status=404)

    # Password 
    @action(detail=False, methods=["post"], url_path="join/(?P<token>[^/.]+)/confirm")
    def join(self, request, token=None):
        try:
            m = Member.objects.get(invite_token=token)
            pwd, cpwd = request.data.get("password"), request.data.get("confirm_password")
            if not pwd or pwd != cpwd:
                return Response({"error": "Password match nahi ho raha"}, status=400)
            m.set_password(pwd); m.status = "Joined"; m.save()
            return Response({"message": "Joined", "role": m.role, "email": m.email, "name": m.name, "unique_id": m.unique_id})
        except: return Response({"error": "Invalid Link"}, status=404)