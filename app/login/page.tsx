import Link from "next/link";
import { AuthFrame } from "@/components/AuthFrame";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; suspended?: string }> }) {
  const { next = "", suspended } = await searchParams;
  return (
    <AuthFrame>
      <h2>Welcome back</h2>
      {suspended && <div className="err">This account is paused. Contact the Noa team.</div>}
      <LoginForm next={next} />
      <p className="muted">
        New to Noa? <Link href="/join">Set up your office</Link>
      </p>
    </AuthFrame>
  );
}
