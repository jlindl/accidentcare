"use client";

import { useEffect, useState } from "react";
import { CONSENT_KEY, CONSENT_OPEN_EVENT, setConsent, type ConsentChoice } from "@/lib/gtag";

/**
 * Cookie consent banner. Accept and Reject carry equal weight (ICO guidance):
 * same size, same style. Google Analytics cookies are only set after "Accept".
 * The choice is stored in localStorage and can be reopened from the footer via
 * the "cookie-consent-open" event.
 */
const choiceButton =
  "min-h-12 flex-1 rounded-[10px] border border-ink bg-surface px-4 text-[0.9688rem] font-semibold text-ink transition-colors duration-300 hover:bg-go-soft active:bg-go-soft";

export default function CookieBanner() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const reopen = () => setOpen(true);
    window.addEventListener(CONSENT_OPEN_EVENT, reopen);

    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(CONSENT_KEY);
    } catch {
      /* storage blocked: ask every visit */
    }
    if (stored !== "granted" && stored !== "denied") reopen();

    return () => window.removeEventListener(CONSENT_OPEN_EVENT, reopen);
  }, []);

  if (!open) return null;

  const choose = (choice: ConsentChoice) => {
    setConsent(choice);
    setOpen(false);
  };

  return (
    <aside
      aria-label="Cookie preferences"
      className="card fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-[90] p-5 sm:inset-x-auto sm:bottom-6 sm:left-6 sm:max-w-[26rem]"
    >
      <p className="text-[0.9375rem] leading-[1.55] text-ink">
        We use cookies to see which pages help people find us. They are only set if you accept.
      </p>
      <div className="mt-4 flex gap-3">
        <button type="button" onClick={() => choose("denied")} className={choiceButton}>
          Reject
        </button>
        <button type="button" onClick={() => choose("granted")} className={choiceButton}>
          Accept
        </button>
      </div>
    </aside>
  );
}

/** Small footer link that reopens the banner so visitors can change their mind. */
export function CookieSettingsLink({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))}
      className={className}
    >
      Cookie settings
    </button>
  );
}
