from django.contrib import admin
from .models import UserProfile, Category, Income, Expense

admin.site.register(UserProfile)
admin.site.register(Category)
admin.site.register(Income)
admin.site.register(Expense)