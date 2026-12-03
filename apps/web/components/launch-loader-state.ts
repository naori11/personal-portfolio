export const INTRO_STORAGE_KEY = "juvan.intro.seen";
export const INTRO_PENDING_VALUE = "pending";
export const INTRO_FAILSAFE_MS = 2500;

export const INTRO_TIMINGS = {
  runtimeMs: 380,
  modulesMs: 760,
  readyMs: 1150,
  exitMs: 1550,
} as const;

export const INTRO_EXIT_DURATION_S = 0.42;
export const INTRO_SKIP_EXIT_DURATION_S = 0.2;

export const INTRO_BOOT_COPY = {
  command: "$ ./boot --env prod",
  runtimeCheck: "edge-runtime · static-export",
  moduleCheck: "portfolio.modules · verified",
  readyStatus: "Session active. Mounting interface...",
} as const;

export const introInitScript = `(function(){try{var k=${JSON.stringify(INTRO_STORAGE_KEY)};var p=${JSON.stringify(INTRO_PENDING_VALUE)};var r=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;if(r)return;if(sessionStorage.getItem(k)==="1")return;document.documentElement.dataset.intro=p;setTimeout(function(){if(document.documentElement.dataset.intro===p){delete document.documentElement.dataset.intro;try{sessionStorage.setItem(k,"1");}catch(e){}}},${INTRO_FAILSAFE_MS});}catch(e){}})();`;

export function clearPendingIntroFlag(): void {
  if (typeof document === "undefined") return;
  delete document.documentElement.dataset.intro;
}

export function markLaunchLoaderSeen(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
  } catch {
    // Ignore storage access errors in restricted environments
  }
}

export function shouldShowLaunchLoader(reducedMotion: boolean): boolean {
  if (typeof document === "undefined" || typeof window === "undefined") {
    return false;
  }

  if (reducedMotion) {
    clearPendingIntroFlag();
    return false;
  }

  if (document.documentElement.dataset.intro === INTRO_PENDING_VALUE) {
    return true;
  }

  try {
    return window.sessionStorage.getItem(INTRO_STORAGE_KEY) !== "1";
  } catch {
    // Fail open when storage is blocked so the intro never loops on restricted browsers
    return false;
  }
}
