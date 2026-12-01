"use client";

import Link from "next/link";
import { find } from "@/lib/curriculum";
import { useProgress } from "@/lib/progress";

export function ContinueLink() {
  const { progress } = useProgress();
  const last = progress.last ? find(progress.last) : undefined;
  if (!last) return null;
  return (
    <p className="continue">
      Lanjutkan: <Link href={last.href}>{last.topic.title}</Link>
    </p>
  );
}
