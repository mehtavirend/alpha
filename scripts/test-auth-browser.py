#!/usr/bin/env python3
"""Exercise local auth against scripts/test-auth-redis.py's disposable development server."""
import re
import uuid
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright, expect

expect.set_options(timeout=45000)
BASE = "http://localhost:3000"
PASSWORD = "original phrase for alpha"
NEW_PASSWORD = "replacement phrase for alpha"


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context()
        page = context.new_page()
        page.set_default_timeout(30000)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        address = "alpha-test-" + uuid.uuid4().hex + "@example.com"

        def visit(path):
            page.goto(BASE + path)
            page.wait_for_load_state("networkidle")

        def post(path, body, origin=BASE):
            return context.request.post(BASE + path, data=body, headers={"Origin": origin})

        visit("/learn")
        expect(page).to_have_url(re.compile(r"/signin"))
        visit("/signup?callbackUrl=%2Flearn%3Fwelcome%3D1")
        expect(page.get_by_role("heading", name="Start building your edge.")).to_be_visible()
        page.get_by_label("Email", exact=True).fill(address)
        page.get_by_role("button", name="Send confirmation link").click()
        local_link = page.get_by_role("link", name="Open local verification link")
        expect(local_link).to_be_visible()
        expect(page).to_have_url(re.compile(r"/signup"))
        verification_url = local_link.get_attribute("href")
        verification_token = parse_qs(urlparse(verification_url).fragment)["token"][0]
        # GET alone cannot consume the email token.
        assert context.request.get(verification_url).status == 200
        local_link.click()
        page.wait_for_load_state("networkidle")
        page.get_by_role("button", name="Confirm email", exact=True).click()
        expect(page.get_by_role("heading", name="Create your password.")).to_be_visible()
        assert "token=" not in page.url
        assert not context.request.get(BASE + "/api/auth/session").json()
        assert post("/api/auth/verify", {"token": verification_token}).status == 400
        visit("/practice")
        expect(page).to_have_url(re.compile(r"/signin"))
        visit("/verify")
        expect(page.get_by_role("heading", name="Create your password.")).to_be_visible()
        page.reload()
        expect(page.get_by_role("heading", name="Create your password.")).to_be_visible()
        assert post("/api/auth/setup", {"password": PASSWORD, "confirmPassword": "mismatch"}).status == 400
        page.get_by_label("Password", exact=True).fill(PASSWORD)
        page.get_by_label("Confirm password", exact=True).fill(PASSWORD)
        page.route("**/api/auth/setup", lambda route: route.fulfill(status=503, content_type="application/json", body='{"error":"Storage unavailable. Try again."}') if route.request.method == "POST" else route.continue_())
        page.get_by_role("button", name="Create account", exact=True).click()
        expect(page.locator('form [role="alert"]')).to_contain_text("Storage unavailable")
        expect(page).to_have_url(BASE + "/verify")
        assert not context.request.get(BASE + "/api/auth/session").json()
        page.unroute("**/api/auth/setup")
        page.get_by_role("button", name="Create account", exact=True).click()
        expect(page).to_have_url(BASE + "/learn?welcome=1", timeout=45000)
        page.wait_for_load_state("networkidle")
        session = context.request.get(BASE + "/api/auth/session").json()
        assert session["user"]["email"] == address
        assert session["user"]["hasPassword"] is True
        original_session = browser.new_context(storage_state=context.storage_state())
        print("PASS signup, restricted setup, refresh, replay rejection, callback, automatic login", flush=True)

        visit("/settings")
        page.get_by_role("button", name="Sign out", exact=True).click()
        expect(page).to_have_url(BASE + "/")
        visit("/signin")
        page.get_by_label("Email", exact=True).fill(address)
        page.get_by_label("Password", exact=True).fill("incorrect password")
        page.get_by_role("button", name="Sign in", exact=True).click()
        expect(page.locator('form [role="alert"]')).to_be_visible()
        page.get_by_label("Password", exact=True).fill(PASSWORD)
        page.get_by_role("button", name="Sign in", exact=True).click()
        expect(page).to_have_url(BASE + "/learn")
        assert post("/api/auth/password", {"password": NEW_PASSWORD, "confirmPassword": NEW_PASSWORD, "currentPassword": "wrong"}).status == 400
        print("PASS returning password login and current-password requirement", flush=True)

        visit("/forgot-password")
        page.get_by_label("Email", exact=True).fill(address)
        page.get_by_role("button", name="Send reset link").click()
        reset_link = page.get_by_role("link", name="Open local reset link")
        expect(reset_link).to_be_visible()
        reset_url = reset_link.get_attribute("href")
        reset_token = parse_qs(urlparse(reset_url).fragment)["token"][0]
        assert context.request.get(reset_url).status == 200
        reset_link.click()
        page.wait_for_load_state("networkidle")
        page.get_by_label("New password", exact=True).fill(NEW_PASSWORD)
        page.get_by_label("Confirm password", exact=True).fill(NEW_PASSWORD)
        page.get_by_role("button", name="Save password").click()
        expect(page).to_have_url(BASE + "/signin?passwordChanged=1", timeout=45000)
        assert not original_session.request.get(BASE + "/api/auth/session").json()
        assert post("/api/auth/reset-password", {"token": reset_token, "password": NEW_PASSWORD, "confirmPassword": NEW_PASSWORD}).status == 400
        page.get_by_label("Email", exact=True).fill(address)
        page.get_by_label("Password", exact=True).fill(PASSWORD)
        page.get_by_role("button", name="Sign in", exact=True).click()
        expect(page.locator('form [role="alert"]')).to_be_visible()
        page.get_by_label("Password", exact=True).fill(NEW_PASSWORD)
        page.get_by_role("button", name="Sign in", exact=True).click()
        expect(page).to_have_url(BASE + "/learn")
        print("PASS recovery, reset replay rejection, old-session revocation, new password login", flush=True)
        before_change = browser.new_context(storage_state=context.storage_state())
        visit("/settings")
        page.get_by_label("Current password", exact=True).fill(NEW_PASSWORD)
        page.get_by_label("New password", exact=True).fill(PASSWORD)
        page.get_by_label("Confirm password", exact=True).fill(PASSWORD)
        page.get_by_role("button", name="Save password").click()
        expect(page).to_have_url(BASE + "/signin?passwordChanged=1", timeout=45000)
        assert not before_change.request.get(BASE + "/api/auth/session").json()
        before_change.close()
        print("PASS settings password change revokes existing sessions", flush=True)

        assert post("/api/auth/request-verification", {"email": address}, "https://evil.example").status == 403
        duplicate = post("/api/auth/request-verification", {"email": address})
        assert duplicate.status == 200 and "devUrl" not in duplicate.json()
        assert post("/api/auth/magic-link", {"email": address}).status == 410
        assert post("/api/auth/verify", {"token": "invalid"}).status == 400
        oversized = context.request.post(BASE + "/api/auth/setup", data="x" * 5000,
            headers={"Origin": BASE, "Content-Type": "application/json"})
        assert oversized.status == 413
        print("PASS duplicate signup, same-origin enforcement, invalid tokens, body limit, retired magic login", flush=True)

        mobile = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True)
        mobile.add_cookies([{"name": "authjs.session-token", "value": "forged", "url": BASE}])
        phone = mobile.new_page()
        phone.goto(BASE + "/learn")
        phone.wait_for_load_state("networkidle")
        expect(phone).to_have_url(re.compile(r"/signin"))
        expect(phone.get_by_label("Email", exact=True)).to_be_visible()
        assert phone.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
        phone.screenshot(path="/tmp/alpha-auth-mobile.png", full_page=True)
        phone.goto(BASE + "/signup")
        phone.wait_for_load_state("networkidle")
        assert phone.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
        phone.screenshot(path="/tmp/alpha-auth-signup-mobile.png", full_page=True)
        assert not errors, errors
        print("PASS forged-cookie rejection, mobile layout, no browser errors", flush=True)
        original_session.close()
        mobile.close()
        context.close()
        browser.close()


if __name__ == "__main__":
    main()
