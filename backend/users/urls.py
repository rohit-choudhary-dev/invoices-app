from django.urls import path
from .views import MemberViewSet
urlpatterns = [
    path('', MemberViewSet.as_view({'get': 'list'})),
    path('invite/', MemberViewSet.as_view({'post': 'invite'})),
    path('join/<str:token>/', MemberViewSet.as_view({'get': 'get_invite'})),
    path('join/<str:token>/confirm/', MemberViewSet.as_view({'post': 'join'})),
]