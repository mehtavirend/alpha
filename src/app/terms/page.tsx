import { LegalStub } from "@/components/auth/LegalStub";

export const metadata = { title: "Terms · Alpha" };

export default function TermsPage() {
  return (
    <LegalStub
      title="Terms of service"
      body="The terms have not been published yet. Until they are, treat this as an informal arrangement: the practice content is for personal interview preparation, and your progress is stored in your own browser."
    />
  );
}
