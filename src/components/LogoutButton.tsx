"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/clinician/login");
    router.refresh();
  }
  return (
    <button
      onClick={logout}
      className="text-sm text-stone-400 hover:text-stone-600"
    >
      Log out
    </button>
  );
}
