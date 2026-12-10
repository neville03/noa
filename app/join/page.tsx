import Link from "next/link";
import { AuthFrame } from "@/components/AuthFrame";
import { JoinForm } from "./JoinForm";

export const metadata = { title: "Set up your office" };

export default function JoinPage() {
  return (
    <AuthFrame>
      <JoinForm />
      <p className="muted">
        Already on Noa? <Link href="/login">Sign in</Link>
      </p>
    </AuthFrame>
  );
}
