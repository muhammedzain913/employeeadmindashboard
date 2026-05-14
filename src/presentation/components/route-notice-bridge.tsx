"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";

export function RouteNoticeBridge() {
  const searchParams = useSearchParams();

  useEffect(() => {
    if (searchParams.get("notice") === "forbidden") {
      toast.error("You do not have access to that area.");
    }
  }, [searchParams]);

  return null;
}
