import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, googleEnabled } from "@/auth";
import { SignInForm } from "@/components/auth/SignInForm";
import { Label } from "@/components/ui/primitives";
import { PreviewRail } from "@/components/auth/PreviewRail";

export const metadata = {
  title: "Sign in · Alpha",
  description: "Sign in to Alpha with Google or a confirmation link sent to your email.",
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}) {
  const session = await auth();
  if (session?.user) redirect("/learn");

  const { callbackUrl, error } = await searchParams;
  // Only ever bounce back into this app, never to an address supplied by a link.
  const target = callbackUrl?.startsWith("/") ? callbackUrl : "/learn";

  return (
    <div className="flex min-h-screen">
      <div className="flex w-full flex-col px-6 py-10 md:px-12 lg:w-[54%] lg:px-16 xl:px-24">
        <Link href="/" className="w-fit" aria-label="Alpha home">
          <span className="serif text-[22px] font-semibold tracking-[-0.02em]">Alpha</span>
        </Link>

        <div className="flex flex-1 items-center py-12">
          <div className="w-full max-w-[400px]">
            <Label>Sign up</Label>
            <h1 className="serif mt-3 text-[32px] leading-[1.18] md:text-[38px]">
              Start building your edge
              <br />
              in finance technicals.
            </h1>
            <p className="mt-3.5 text-[14.5px] leading-[1.65] text-[var(--ink-2)]">
              Build your finance technicals with structured practice that shows you
              exactly where you need to improve.
            </p>

            {error ? (
              <div
                role="alert"
                className="mt-6 rounded-[var(--radius-sm)] border border-[var(--flag-line)] bg-[var(--flag-soft)] px-4 py-3"
              >
                <p className="text-[13.5px] leading-[1.55] text-[var(--flag)]">
                  {describeError(error)}
                </p>
              </div>
            ) : null}

            <div className="mt-8">
              <SignInForm googleEnabled={googleEnabled} callbackUrl={target} />
            </div>
          </div>
        </div>

      </div>

      <div className="relative hidden overflow-hidden border-l border-[var(--rule)] bg-[var(--desk-2)] lg:block lg:w-[46%]">
        <PreviewRail />
      </div>
    </div>
  );
}

function describeError(code: string): string {
  switch (code) {
    case "OAuthAccountNotLinked":
      return "That email is already signed up with a different method. Use the email link instead.";
    case "AccessDenied":
      return "That sign-in was declined. Try again, or use the email link.";
    case "Verification":
      return "That link has expired or was already used. Send a new one.";
    default:
      return "Something went wrong signing in. Try again.";
  }
}

