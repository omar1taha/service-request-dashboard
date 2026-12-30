import type { ReactNode } from "react";
import { LiveUpdates } from "@/components/live/live-updates";

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  return <LiveUpdates>{children}</LiveUpdates>;
}
