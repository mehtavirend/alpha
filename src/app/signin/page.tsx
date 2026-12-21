import { AuthEntry } from "@/components/auth/AuthEntry";
export const metadata = { title: "Sign in · Alpha" };
export default async function Page({ searchParams }: {
  searchParams: Promise<{ callbackUrl?: string; error?: string; passwordChanged?: string }>;
}) {
  return <AuthEntry mode="signin" {...await searchParams} />;
}
