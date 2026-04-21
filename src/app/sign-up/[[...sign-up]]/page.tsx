import { SignUp } from "@clerk/nextjs";

export default function Page() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-neutral-950">
      <SignUp />
    </div>
  );
}