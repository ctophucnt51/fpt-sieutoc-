"use client";

declare global {
  interface Window {
    __fptIsIncognito?: boolean;
    __fptIncognitoPromise?: Promise<boolean>;
  }
}

/**
 * Heuristic client-side detection for Incognito / Private browsing mode.
 * Returns true when browser storage/quota signals strongly indicate a private window.
 */
export function detectIncognitoMode(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (typeof window.__fptIsIncognito === "boolean") {
    return Promise.resolve(window.__fptIsIncognito);
  }
  if (window.__fptIncognitoPromise) {
    return window.__fptIncognitoPromise;
  }

  window.__fptIncognitoPromise = (async () => {
    try {
      const ua = navigator.userAgent || "";
      const isSafari = /Safari/i.test(ua) && !/Chrome|Chromium|Edg|OPR|CriOS|FxiOS/i.test(ua);
      const isFirefox = /Firefox|FxiOS/i.test(ua);

      // 1. Firefox Private Browsing: indexedDB.open fails
      if (isFirefox && typeof indexedDB !== "undefined") {
        const ffPrivate = await new Promise<boolean>((resolve) => {
          try {
            const req = indexedDB.open("fpt_pb_check");
            req.onerror = () => resolve(true);
            req.onsuccess = () => {
              try {
                req.result.close();
                indexedDB.deleteDatabase("fpt_pb_check");
              } catch {}
              resolve(false);
            };
          } catch {
            resolve(true);
          }
        });
        window.__fptIsIncognito = ffPrivate;
        return ffPrivate;
      }

      // 2. Safari Private Browsing: OPFS getDirectory throws SecurityError
      if (isSafari && navigator.storage && typeof navigator.storage.getDirectory === "function") {
        try {
          await navigator.storage.getDirectory();
        } catch {
          window.__fptIsIncognito = true;
          return true;
        }
      }

      // 3. Chromium (Chrome, Edge, CocCoc, Android Chrome): storage quota is tightly capped (< 450 MB)
      if (navigator.storage && typeof navigator.storage.estimate === "function") {
        const { quota } = await navigator.storage.estimate();
        if (typeof quota === "number" && quota > 0 && quota < 450 * 1024 * 1024) {
          window.__fptIsIncognito = true;
          return true;
        }
      }

      window.__fptIsIncognito = false;
      return false;
    } catch {
      window.__fptIsIncognito = false;
      return false;
    }
  })();

  return window.__fptIncognitoPromise;
}
