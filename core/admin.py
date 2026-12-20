from django.contrib import admin
from .models import (
    InternshipApplication,
    ContactMessage,
    ConsultationRequest,
    NewsletterSubscriber,
)


@admin.register(InternshipApplication)
class InternshipApplicationAdmin(admin.ModelAdmin):
    list_display = ("full_name", "email", "mobile_number", "program", "created_at")
    list_filter = ("program", "created_at")
    search_fields = ("full_name", "email", "mobile_number", "education")


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ("name", "email", "mobile_number", "company", "created_at")
    list_filter = ("created_at",)
    search_fields = ("name", "email", "company", "message")


@admin.register(ConsultationRequest)
class ConsultationRequestAdmin(admin.ModelAdmin):
    list_display = ("full_name", "work_email", "service", "preferred_datetime", "created_at")
    list_filter = ("service", "created_at")
    search_fields = ("full_name", "work_email", "preferred_datetime")


@admin.register(NewsletterSubscriber)
class NewsletterSubscriberAdmin(admin.ModelAdmin):
    list_display = ("email", "subscribed_at")
    search_fields = ("email",)
