"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";

/**
 * Broadcast-receiver pattern for the web: subscribes to Supabase Realtime
 * postgres_changes on inquiries (optionally filtered to one inquiry) and
 * refreshes server-rendered data when anything changes. Renders nothing.
 */
export function InquiryRealtime({ inquiryId }: { inquiryId?: string }) {
  const router = useRouter();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(inquiryId ? `inquiry-${inquiryId}` : "inquiries-inbox")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "inquiries",
          ...(inquiryId ? { filter: `id=eq.${inquiryId}` } : {}),
        },
        () => {
          if (timer.current) clearTimeout(timer.current);
          timer.current = setTimeout(() => router.refresh(), 300);
        },
      )
      .subscribe();

    return () => {
      if (timer.current) clearTimeout(timer.current);
      void supabase.removeChannel(channel);
    };
  }, [router, inquiryId]);

  return null;
}
