"use client";
import { useEffect, useState } from "react";
import { afterLoad } from "./img";

/** False until the page has loaded and the browser is idle; for images nobody sees on the first screen. */
export function useAfterLoad() {
  const [ready, setReady] = useState(false);
  useEffect(() => afterLoad(() => setReady(true)), []);
  return ready;
}
