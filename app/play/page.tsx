"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function PlayRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/levels");
  }, [router]);

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <div className="animate-spin h-6 w-6 border-2 border-emerald-500 border-t-transparent rounded-full" />
    </div>
  );
}
