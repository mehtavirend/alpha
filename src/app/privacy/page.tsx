import { LegalStub } from "@/components/auth/LegalStub";

export const metadata = { title: "Privacy · Alpha" };

export default function PrivacyPage() {
  return (
    <LegalStub
      title="Privacy"
      body="The privacy policy has not been published yet. What the app does today: signing in stores your email address in a session cookie, and all practice progress, levels, streak, and mastery estimates, is kept in your browser's local storage rather than on a server."
    />
  );
}
