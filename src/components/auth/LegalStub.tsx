import Link from "next/link";
import { ArrowRight, Button, Label } from "@/components/ui/primitives";

/**
 * Honest placeholder. These pages are linked from sign-up, so they say plainly
 * that the document does not exist yet rather than inventing one.
 */
export function LegalStub({ title, body }: { title: string; body: string }) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[620px] flex-col justify-center px-5 py-20 md:px-10">
      <Label>Not published yet</Label>
      <h1 className="serif mt-3.5 text-[32px] leading-[1.2] md:text-[38px]">{title}</h1>
      <p className="mt-4 text-[15px] leading-[1.7] text-[var(--ink-2)]">{body}</p>
      <Link href="/" className="mt-8 w-fit">
        <Button variant="outline">
          Back to home
          <ArrowRight />
        </Button>
      </Link>
    </main>
  );
}
