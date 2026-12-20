from django import forms
from .models import (
    InternshipApplication,
    ContactMessage,
    ConsultationRequest,
    NewsletterSubscriber,
)


INPUT_CLASS = (
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm "
    "text-slate-950 placeholder:text-slate-400 transition "
    "focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/15"
)


class InternshipApplicationForm(forms.ModelForm):
    class Meta:
        model = InternshipApplication
        fields = ["full_name", "email", "mobile_number", "program", "education", "notes"]
        widgets = {
            "full_name": forms.TextInput(attrs={"class": INPUT_CLASS, "placeholder": "Your name"}),
            "email": forms.EmailInput(attrs={"class": INPUT_CLASS, "placeholder": "you@example.com"}),
            "mobile_number": forms.TextInput(attrs={"class": INPUT_CLASS, "placeholder": "+91 98765 43210"}),
            "program": forms.Select(attrs={"class": INPUT_CLASS}),
            "education": forms.TextInput(
                attrs={"class": INPUT_CLASS, "placeholder": "Degree, specialization or current study"}
            ),
            "notes": forms.Textarea(
                attrs={
                    "class": INPUT_CLASS,
                    "rows": 4,
                    "placeholder": "Share a little about your interests or experience.",
                }
            ),
        }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields["program"].empty_label = "Select a program"


class ContactMessageForm(forms.ModelForm):
    class Meta:
        model = ContactMessage
        fields = ["name", "email", "mobile_number", "company", "message"]
        widgets = {
            "name": forms.TextInput(attrs={"class": INPUT_CLASS, "placeholder": "John Doe"}),
            "email": forms.EmailInput(attrs={"class": INPUT_CLASS, "placeholder": "john@company.com"}),
            "mobile_number": forms.TextInput(attrs={"class": INPUT_CLASS, "placeholder": "+91 98765 43210"}),
            "company": forms.TextInput(attrs={"class": INPUT_CLASS, "placeholder": "Acme Corp"}),
            "message": forms.Textarea(
                attrs={"class": INPUT_CLASS, "rows": 5, "placeholder": "How can we help?"}
            ),
        }


class ConsultationRequestForm(forms.ModelForm):
    class Meta:
        model = ConsultationRequest
        fields = ["full_name", "work_email", "service", "preferred_datetime"]
        widgets = {
            "full_name": forms.TextInput(attrs={"class": INPUT_CLASS, "placeholder": "Jane Smith"}),
            "work_email": forms.EmailInput(attrs={"class": INPUT_CLASS, "placeholder": "jane@company.com"}),
            "service": forms.Select(attrs={"class": INPUT_CLASS}),
            "preferred_datetime": forms.TextInput(
                attrs={"class": INPUT_CLASS, "placeholder": "e.g. Next Tuesday morning"}
            ),
        }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields["service"].empty_label = "Select a service..."


class NewsletterForm(forms.ModelForm):
    class Meta:
        model = NewsletterSubscriber
        fields = ["email"]
        widgets = {
            "email": forms.EmailInput(
                attrs={
                    "class": (
                        "w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm "
                        "text-white placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
                    ),
                    "placeholder": "Enter your email",
                }
            )
        }
