"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/primitives";

export function ReviewPlanAction({
  label,
  featured = false,
}: {
  label: string;
  featured?: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  return (
    <Button
      type="button"
      variant={featured ? "inverse" : "outline"}
      className="w-full"
      disabled={pending}
      onClick={async () => {
        setPending(true);
        const response = await fetch("/api/review-access", { method: "POST" });
        if (response.ok || response.redirected) {
          router.push("/learn");
          router.refresh();
          return;
        }
        setPending(false);
      }}
    >
      {pending ? "Unlocking" : label}
    </Button>
  );
}
