import { AuthEntry } from "@/components/auth/AuthEntry";
export const metadata = { title: "Create account · Alpha" };
export default async function Page({ searchParams }: {
  searchParams: Promise<{ callbackUrl?: string; error?: string; passwordChanged?: string }>;
}) {
  return <AuthEntry mode="signup" {...await searchParams} />;
}
