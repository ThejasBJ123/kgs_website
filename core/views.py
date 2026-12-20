from django.contrib import messages
from django.http import Http404
from django.shortcuts import redirect, render

from . import content
from .forms import (
    ConsultationRequestForm,
    ContactMessageForm,
    InternshipApplicationForm,
    NewsletterForm,
)
from .models import NewsletterSubscriber


def home(request):
    return render(
        request,
        "pages/home.html",
        {
            "active_page": "home",
            "stats": content.HOME_STATS,
            "home_services": content.HOME_SERVICES,
            "principles": content.KAIZEN_PRINCIPLES,
            "projects": content.PROJECTS,
        },
    )


def services(request):
    return render(
        request,
        "pages/services.html",
        {
            "active_page": "services",
            "services": content.SERVICES,
            "talent_roles": content.TALENT_ROLES,
            "talent_steps": content.TALENT_STEPS,
        },
    )


def products(request):
    return render(
        request,
        "pages/products.html",
        {
            "active_page": "products",
            "products": content.PRODUCTS,
        },
    )


def projects(request):
    return render(
        request,
        "pages/projects.html",
        {
            "active_page": "projects",
            "projects": content.PROJECTS,
        },
    )


def internships(request):
    initial_program = request.GET.get("program", "")
    if request.method == "POST":
        form = InternshipApplicationForm(request.POST)
        if form.is_valid():
            form.save()
            messages.success(
                request,
                "Thank you for applying! Our team will review your internship application and contact you soon.",
            )
            return redirect("internships")
    else:
        form = InternshipApplicationForm(initial={"program": initial_program} if initial_program else None)

    return render(
        request,
        "pages/internships.html",
        {
            "active_page": "internships",
            "approach": content.INTERNSHIP_APPROACH,
            "programs": content.INTERNSHIP_PROGRAMS,
            "experience": content.INTERNSHIP_EXPERIENCE,
            "progression": content.INTERNSHIP_PROGRESSION,
            "who_can_apply": content.WHO_CAN_APPLY,
            "what_you_get": content.WHAT_YOU_GET,
            "form": form,
        },
    )


def about(request):
    return render(
        request,
        "pages/about.html",
        {
            "active_page": "about",
            "stats": content.ABOUT_STATS,
            "values": content.ABOUT_VALUES,
        },
    )


def blog(request):
    return render(
        request,
        "pages/blog.html",
        {
            "active_page": "blog",
            "articles": content.BLOG_ARTICLES,
        },
    )


def blog_detail(request, slug):
    article = next((a for a in content.BLOG_ARTICLES if a["slug"] == slug), None)
    if not article:
        raise Http404("Article not found")
    related = [a for a in content.BLOG_ARTICLES if a["slug"] != slug][:3]
    return render(
        request,
        "pages/blog_detail.html",
        {
            "active_page": "blog",
            "article": article,
            "related": related,
        },
    )


def contact(request):
    if request.method == "POST":
        form = ContactMessageForm(request.POST)
        if form.is_valid():
            form.save()
            messages.success(
                request,
                "Your message has been sent! Our team will reply to you shortly.",
            )
            return redirect("contact")
    else:
        form = ContactMessageForm()

    return render(
        request,
        "pages/contact.html",
        {
            "active_page": "contact",
            "form": form,
        },
    )


def consultation(request):
    if request.method == "POST":
        form = ConsultationRequestForm(request.POST)
        if form.is_valid():
            form.save()
            messages.success(
                request,
                "Consultation requested! Our solutions architects will reach out to confirm your 30-minute discovery call.",
            )
            return redirect("consultation")
    else:
        form = ConsultationRequestForm()

    return render(
        request,
        "pages/consultation.html",
        {
            "active_page": "consultation",
            "form": form,
        },
    )


def newsletter_subscribe(request):
    if request.method == "POST":
        form = NewsletterForm(request.POST)
        if form.is_valid():
            form.save()
            messages.success(request, "Subscribed! You'll receive cloud, security and AI updates from our team.")
        else:
            email = request.POST.get("email", "").strip()
            if email and NewsletterSubscriber.objects.filter(email=email).exists():
                messages.info(request, "This email is already subscribed to our newsletter.")
            else:
                messages.error(request, "Please enter a valid email address.")
    return redirect(request.META.get("HTTP_REFERER", "home"))
