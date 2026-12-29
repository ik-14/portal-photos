import { useState } from "react";
import { v4 as uuidv4 } from "uuid";

const SESSION_KEY = "panorama-session-id";

export function useSessionId(): string {
  const [id] = useState(() => {
    try {
      const stored = sessionStorage.getItem(SESSION_KEY);
      if (stored) return stored;
      const created = uuidv4();
      sessionStorage.setItem(SESSION_KEY, created);
      return created;
    } catch {
      // Browsers can block storage. A session can still last for this visit.
      return uuidv4();
    }
  });
  return id;
}
