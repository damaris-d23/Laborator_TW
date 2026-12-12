from django.test import TestCase
from django.urls import reverse
from .models import Review


class ReviewCRUDTests(TestCase):
    def test_existing_routes_render(self):
        for route_name in [
            "loadingscreen",
            "login",
            "register",
            "home",
            "chatbot",
            "universities",
            "galerie",
            "meals",
        ]:
            response = self.client.get(reverse(route_name))
            self.assertEqual(response.status_code, 200, f"Route {route_name} failed")

    def test_review_model_methods(self):
        review = Review.objects.create(
            email="student@e-uvt.ro",
            rating=4,
            comment="Initial comment",
        )
        review.update_review("updated@e-uvt.ro", 5, "Updated comment")
        review.refresh_from_db()
        self.assertEqual(review.email, "updated@e-uvt.ro")
        self.assertEqual(review.rating, 5)
        self.assertEqual(review.comment, "Updated comment")

        review.delete_review()
        self.assertEqual(Review.objects.count(), 0)

    def test_review_crud_views(self):
        # GET submit_review
        resp = self.client.get(reverse("submit_review"))
        self.assertEqual(resp.status_code, 200)
        self.assertContains(resp, "Submit a Review")
        self.assertContains(resp, "CSS/submit_review.css")

        # POST submit_review
        resp = self.client.post(
            reverse("submit_review"),
            {
                "email": "ana@e-uvt.ro",
                "rating": 5,
                "comment": "Foarte util!",
            },
        )
        self.assertRedirects(resp, reverse("home"))
        self.assertEqual(Review.objects.count(), 1)
        review = Review.objects.first()

        # READ on home
        resp = self.client.get(reverse("home"))
        self.assertEqual(resp.status_code, 200)
        self.assertContains(resp, "ana@e-uvt.ro")
        self.assertContains(resp, "Foarte util!")
        self.assertContains(resp, reverse("update_review", args=[review.id]))
        self.assertContains(resp, reverse("delete_review", args=[review.id]))
        self.assertContains(resp, reverse("submit_review"))

        # GET update_review
        resp = self.client.get(reverse("update_review", args=[review.id]))
        self.assertEqual(resp.status_code, 200)
        self.assertContains(resp, "Update Review")
        self.assertContains(resp, "CSS/update_review.css")

        # POST update_review
        resp = self.client.post(
            reverse("update_review", args=[review.id]),
            {
                "email": "ana.popescu@e-uvt.ro",
                "rating": 4,
                "comment": "Comentariu actualizat",
            },
        )
        self.assertRedirects(resp, reverse("home"))
        review.refresh_from_db()
        self.assertEqual(review.email, "ana.popescu@e-uvt.ro")
        self.assertEqual(review.rating, 4)
        self.assertEqual(review.comment, "Comentariu actualizat")

        # GET delete_review
        resp = self.client.get(reverse("delete_review", args=[review.id]))
        self.assertEqual(resp.status_code, 200)
        self.assertContains(resp, "Delete Review")
        self.assertContains(resp, "ana.popescu@e-uvt.ro")
        self.assertContains(resp, "CSS/delete_review.css")

        # POST delete_review
        resp = self.client.post(reverse("delete_review", args=[review.id]))
        self.assertRedirects(resp, reverse("home"))
        self.assertEqual(Review.objects.count(), 0)

