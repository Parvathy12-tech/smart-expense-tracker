from django.urls import path
from .views import (
    ExpenseDetailView,
    IncomeDetailView,
    admin_reports,
    admin_user_detail,
    current_user,
    register_user,
    profile_view,
    CategoryListCreateView,
    IncomeListCreateView,
    ExpenseListCreateView,
    change_password,
    admin_dashboard,
    admin_users,
    toggle_user_status,
    admin_transactions
)
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

urlpatterns = [
    path('register/', register_user, name='register'),
    path('token/', TokenObtainPairView.as_view()),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('me/', current_user, name='current-user'),
    path('profile/', profile_view, name='profile'),
    path('change-password/', change_password, name='change-password'),

    path('categories/', CategoryListCreateView.as_view(), name='categories'),
    path('income/', IncomeListCreateView.as_view(), name='income'),
    path('expenses/', ExpenseListCreateView.as_view(), name='expenses'),
    path('expenses/<int:pk>/', ExpenseDetailView.as_view(), name='expense-detail'),
    path('income/<int:pk>/', IncomeDetailView.as_view(), name='income-detail'),
    path('admin-dashboard/', admin_dashboard, name='admin-dashboard'),
    path("admin/users/", admin_users, name='admin-users'),
    path(
    "admin/users/<int:pk>/toggle/",
    toggle_user_status
),
path(
    "admin/users/<int:pk>/",
    admin_user_detail
),
path(
    "admin/transactions/",
    admin_transactions,
    name="admin-transactions"
),
path(
    "admin/reports/",
    admin_reports,
    name="admin_reports"
),
]   