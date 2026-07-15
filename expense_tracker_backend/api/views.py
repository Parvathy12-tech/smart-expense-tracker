from urllib import request

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.generics import ListCreateAPIView, RetrieveUpdateDestroyAPIView
from django.contrib.auth.models import User
from django.db.models import Sum
from django.db.models.functions import TruncMonth
from itertools import chain
from .serializers import (
    RegisterSerializer,
    CategorySerializer,
    IncomeSerializer,
    ExpenseSerializer,
    ProfileSerializer,
    ChangePasswordSerializer
)
from .models import Category, Income, Expense, UserProfile


@api_view(['POST'])
@permission_classes([AllowAny])
def register_user(request):
    serializer = RegisterSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save()
        return Response(
            {"message": "User registered successfully"},
            status=status.HTTP_201_CREATED
        )

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def current_user(request):
    role = "user"

    if request.user.is_superuser:
        role = "admin"
    elif hasattr(request.user, "userprofile"):
        role = request.user.userprofile.role

    return Response({
        "id": request.user.id,
        "username": request.user.username,
        "email": request.user.email,
        "role": role
    })


@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated])
def profile_view(request):
    profile, created = UserProfile.objects.get_or_create(user=request.user)

    if request.method == 'GET':
        serializer = ProfileSerializer(profile, context={"request": request})
        return Response(serializer.data)

    serializer = ProfileSerializer(
        profile,
        data=request.data,
        partial=True,
        context={"request": request}
    )

    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def admin_transactions(request):

    # Admin Check
    if request.user.is_superuser:
        pass
    elif hasattr(request.user, "userprofile"):
        if request.user.userprofile.role != "admin":
            return Response({"error": "Unauthorized"}, status=403)
    else:
        return Response({"error": "Unauthorized"}, status=403)

    income_list = []
    expense_list = []

    incomes = Income.objects.select_related("user", "category").all()

    for income in incomes:

        if income.user.is_superuser:
            continue

        full_name = income.user.username

        if hasattr(income.user, "userprofile"):
            if income.user.userprofile.full_name:
                full_name = income.user.userprofile.full_name

        income_list.append({
            "id": f"income-{income.id}",
            "user": full_name,
            "category": income.category.name,
            "type": "Income",
            "amount": income.amount,
            "date": income.date,
        })

    expenses = Expense.objects.select_related("user", "category").all()

    for expense in expenses:

        if expense.user.is_superuser:
            continue

        full_name = expense.user.username

        if hasattr(expense.user, "userprofile"):
            if expense.user.userprofile.full_name:
                full_name = expense.user.userprofile.full_name

        expense_list.append({
            "id": f"expense-{expense.id}",
            "user": full_name,
            "category": expense.category.name,
            "type": "Expense",
            "amount": expense.amount,
            "date": expense.date,
        })

    transactions = income_list + expense_list

    transactions.sort(
        key=lambda x: x["date"],
        reverse=True
    )

    return Response(transactions)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def change_password(request):
    serializer = ChangePasswordSerializer(data=request.data)

    if serializer.is_valid():
        current_password = serializer.validated_data["current_password"]
        new_password = serializer.validated_data["new_password"]

        user = request.user

        if not user.check_password(current_password):
            return Response(
                {"error": "Current password is incorrect"},
                status=status.HTTP_400_BAD_REQUEST
            )

        user.set_password(new_password)
        user.save()

        return Response(
            {"message": "Password updated successfully"},
            status=status.HTTP_200_OK
        )

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def admin_dashboard(request):

    if not request.user.is_superuser:
        return Response({"detail": "Permission denied"}, status=403)

    total_users = User.objects.count()

    total_income = sum(
        Income.objects.values_list("amount", flat=True)
    )

    total_expense = sum(
        Expense.objects.values_list("amount", flat=True)
    )

    return Response({
        "total_users": total_users,
        "total_income": total_income,
        "total_expense": total_expense,
        "net_profit": total_income - total_expense
    })

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def admin_users(request):

    if request.user.is_superuser:
        pass
    elif hasattr(request.user, "userprofile"):
        if request.user.userprofile.role != "admin":
            return Response({"error": "Unauthorized"}, status=403)
    else:
        return Response({"error": "Unauthorized"}, status=403)

    users = User.objects.filter(is_superuser=False)

    data = []

    for user in users:

        full_name = user.username

        if hasattr(user, "userprofile"):
            if user.userprofile.full_name:
                full_name = user.userprofile.full_name

        data.append({
            "id": user.id,
            "name": full_name,
            "email": user.email,
            "status": "Active" if user.is_active else "Blocked",
            "is_active": user.is_active,
        })

    return Response(data)

@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def toggle_user_status(request, pk):

    # Admin check
    if request.user.is_superuser:
        pass
    elif hasattr(request.user, "userprofile"):
        if request.user.userprofile.role != "admin":
            return Response({"error": "Unauthorized"}, status=403)
    else:
        return Response({"error": "Unauthorized"}, status=403)

    try:
        user = User.objects.get(pk=pk, is_superuser=False)
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=404)

    user.is_active = not user.is_active
    user.save()

    return Response({
        "message": "Status updated successfully",
        "is_active": user.is_active
    })

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def admin_user_detail(request, pk):

    # Admin check
    if request.user.is_superuser:
        pass
    elif hasattr(request.user, "userprofile"):
        if request.user.userprofile.role != "admin":
            return Response({"error": "Unauthorized"}, status=403)
    else:
        return Response({"error": "Unauthorized"}, status=403)

    try:
        user = User.objects.get(pk=pk)
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=404)

    income = Income.objects.filter(user=user)
    expense = Expense.objects.filter(user=user)

    total_income = sum(i.amount for i in income)
    total_expense = sum(e.amount for e in expense)

    full_name = user.username

    if hasattr(user, "userprofile") and user.userprofile.full_name:
        full_name = user.userprofile.full_name

    return Response({
    "id": user.id,
    "name": full_name,
    "email": user.email,

    # Status
    "status": "Active" if user.is_active else "Blocked",

    # Joined Date
    "joined_date": user.date_joined,

    # Statistics
    "total_income": total_income,
    "total_expense": total_expense,
    "income_count": income.count(),
    "expense_count": expense.count(),
    "net_balance": total_income - total_expense,
})

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def admin_reports(request):

    # Admin check
    if request.user.is_superuser:
        pass
    elif hasattr(request.user, "userprofile"):
        if request.user.userprofile.role != "admin":
            return Response({"error": "Unauthorized"}, status=403)
    else:
        return Response({"error": "Unauthorized"}, status=403)

    total_users = User.objects.filter(is_superuser=False).count()

    total_income = (
        Income.objects.aggregate(total=Sum("amount"))["total"] or 0
    )

    total_expense = (
        Expense.objects.aggregate(total=Sum("amount"))["total"] or 0
    )

    net_profit = total_income - total_expense

    # Monthly Income
    income_month = (
        Income.objects
        .annotate(month=TruncMonth("date"))
        .values("month")
        .annotate(total_income=Sum("amount"))
        .order_by("month")
    )

    # Monthly Expense
    expense_month = (
        Expense.objects
        .annotate(month=TruncMonth("date"))
        .values("month")
        .annotate(total_expense=Sum("amount"))
        .order_by("month")
    )

    monthly = {}

    for item in income_month:
        key = item["month"].strftime("%B")
        monthly[key] = {
            "month": key,
            "income": item["total_income"],
            "expense": 0
        }

    for item in expense_month:
        key = item["month"].strftime("%B")

        if key not in monthly:
            monthly[key] = {
                "month": key,
                "income": 0,
                "expense": item["total_expense"]
            }
        else:
            monthly[key]["expense"] = item["total_expense"]

    monthly_list = []

    for item in monthly.values():
        item["profit"] = item["income"] - item["expense"]
        monthly_list.append(item)

    # Expense Category Report
    categories = (
        Expense.objects
        .values("category__name")
        .annotate(total=Sum("amount"))
        .order_by("-total")
    )

    grand_total = total_expense if total_expense else 1

    category_data = []

    for item in categories:

        percent = round((item["total"] / grand_total) * 100, 2)

        category_data.append({
            "category": item["category__name"],
            "amount": item["total"],
            "percentage": percent
        })

    return Response({

        "summary": {
            "total_users": total_users,
            "total_income": total_income,
            "total_expense": total_expense,
            "net_profit": net_profit
        },

        "monthly": monthly_list,

        "categories": category_data

    })

class CategoryListCreateView(ListCreateAPIView):
    serializer_class = CategorySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Category.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class IncomeListCreateView(ListCreateAPIView):
    serializer_class = IncomeSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Income.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class ExpenseListCreateView(ListCreateAPIView):
    serializer_class = ExpenseSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def get_queryset(self):
        return Expense.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class ExpenseDetailView(RetrieveUpdateDestroyAPIView):
    serializer_class = ExpenseSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def get_queryset(self):
        return Expense.objects.filter(user=self.request.user)


class IncomeDetailView(RetrieveUpdateDestroyAPIView):
    serializer_class = IncomeSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Income.objects.filter(user=self.request.user)
    
