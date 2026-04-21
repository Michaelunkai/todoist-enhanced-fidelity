"use client";

import { useRouter } from "next/navigation";
import { X } from "lucide-react";

export function TaskModal({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-[rgba(18,14,11,0.38)] px-4 py-10">
      <div className="relative w-full max-w-5xl">
        <button
          type="button"
          onClick={() => router.back()}
          className="absolute right-3 top-3 z-10 rounded-full border border-[var(--color-border)] bg-white p-2 text-[var(--color-muted)]"
          aria-label="Close task"
        >
          <X className="h-4 w-4" />
        </button>
        {children}
      </div>
    </div>
  );
}
