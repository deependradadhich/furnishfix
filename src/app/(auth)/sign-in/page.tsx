"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

export default function SignInPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  async function login(e: React.FormEvent) {
    e.preventDefault();

    const { error } = await authClient.signIn.email({
      email,
      password,
    });

    if (!error) {
      router.push("/dashboard");
    } else {
      alert(error.message);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center">
      <form onSubmit={login} className="flex w-[400px] flex-col gap-4 rounded-xl border p-8">
        <h1 className="text-3xl font-bold">Sign In</h1>

        <input
          placeholder="Email"
          className="rounded border p-3"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className="rounded border p-3"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button className="rounded bg-black p-3 text-white">Login</button>
      </form>
    </main>
  );
}
