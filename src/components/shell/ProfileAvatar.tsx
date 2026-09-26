"use client";

import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { cx } from "@/components/ui/primitives";

/**
 * Magic-link accounts never have a photo, so initials are the common case, not
 * a fallback for a rare one. Google accounts get the real picture.
 */
function initialsFor(name?: string | null, email?: string | null): string {
  const source = name?.trim() || email?.split("@")[0] || "";
  if (!source) return "?";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

export function Avatar({ size = 34, className }: { size?: number; className?: string }) {
  const { data } = useSession();
  const user = data?.user;
  const image = user?.image;
  const initials = initialsFor(user?.name, user?.email);

  return (
    <span
      className={cx(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--navy)] text-white",
        className,
      )}
      style={{ width: size, height: size }}
    >
      {image ? (
        <Image
          src={image}
          alt=""
          width={size}
          height={size}
          className="h-full w-full object-cover"
          referrerPolicy="no-referrer"
        />
      ) : (
        <span className="mono" style={{ fontSize: size * 0.38 }}>
          {initials}
        </span>
      )}
    </span>
  );
}

/** The header's entry point into /settings. No menu, a click always navigates. */
export function ProfileAvatar({ className }: { className?: string }) {
  return (
    <Link
      href="/settings"
      aria-label="Account settings"
      className={cx(
        "inline-flex items-center rounded-full transition-opacity hover:opacity-80",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--navy)]",
        className,
      )}
    >
      <Avatar size={34} />
    </Link>
  );
}
