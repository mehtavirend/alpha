"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/primitives";
import type { PricingTierId } from "@/lib/stripe";

export function UpgradeAction({
  tier,
  label,
  featured = false,
  autoStart = false,
}: {
  tier: PricingTierId;
  label: string;
  featured?: boolean;
  autoStart?: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  const startCheckout = async () => {
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Could not start checkout. Try again.");
        setPending(false);
        return;
      }
      window.location.assign(data.url);
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      setPending(false);
    }
  };

  useEffect(() => {
    if (!autoStart || started.current) return;
    started.current = true;
    // The tier was chosen before signing in; continue straight into checkout,
    // then drop the query param so back-navigation doesn't re-trigger it.
    startCheckout();
    router.replace("/pricing");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  return (
    <div>
      <Button
        type="button"
        variant={featured ? "inverse" : "outline"}
        className="w-full"
        disabled={pending}
        onClick={startCheckout}
      >
        {pending ? "Starting checkout" : label}
      </Button>
      {error ? (
        <p role="alert" className="mt-2.5 text-[13px] leading-[1.5] text-[var(--flag)]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
