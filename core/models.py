from django.db import models


class InternshipApplication(models.Model):
    PROGRAM_CHOICES = [
        ("python-full-stack", "Python Full Stack"),
        ("java-full-stack", "Java Full Stack"),
        ("data-engineering", "Data Engineering"),
        ("ai-ml", "AI / ML"),
    ]

    full_name = models.CharField(max_length=150)
    email = models.EmailField()
    mobile_number = models.CharField(max_length=30)
    program = models.CharField(max_length=50, choices=PROGRAM_CHOICES)
    education = models.CharField(max_length=200, blank=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.full_name} — {self.get_program_display()}"


class ContactMessage(models.Model):
    name = models.CharField(max_length=150)
    email = models.EmailField()
    mobile_number = models.CharField(max_length=30)
    company = models.CharField(max_length=150, blank=True)
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} ({self.email})"


class ConsultationRequest(models.Model):
    SERVICE_CHOICES = [
        ("cloud-infrastructure", "Cloud & Infrastructure"),
        ("security-compliance", "Security & Compliance"),
        ("data-ai", "Data & AI Solutions"),
        ("managed-it", "Managed IT Services"),
        ("business-consulting", "Business Consulting"),
        ("product-development", "Product Development & Engineering"),
        ("talent-as-a-service", "Talent-as-a-Service"),
        ("internship-programs", "Internship Programs"),
    ]

    full_name = models.CharField(max_length=150)
    work_email = models.EmailField()
    service = models.CharField(max_length=60, choices=SERVICE_CHOICES)
    preferred_datetime = models.CharField(max_length=150)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.full_name} — {self.get_service_display()}"


class NewsletterSubscriber(models.Model):
    email = models.EmailField(unique=True)
    subscribed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-subscribed_at"]

    def __str__(self):
        return self.email
