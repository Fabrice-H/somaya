"use client";

import { useEffect } from "react";
import { trackMetaEvent } from "../client";
import type { MetaEventName, MetaEventParams } from "../types";

type MetaEventProps = { name: MetaEventName; params: MetaEventParams; eventId?: string };

export function MetaEvent({ name, params, eventId }: MetaEventProps) {
  const serialized = JSON.stringify(params);

  useEffect(() => {
    trackMetaEvent(name, JSON.parse(serialized) as MetaEventParams, eventId);
  }, [name, serialized, eventId]);

  return null;
}
