import { useContext, useEffect } from "react";
import { UNSAFE_NavigationContext, type Navigator } from "react-router";

export function useBeforeUnload(when: boolean) {
  // In-app navigation
  usePrompt("You have unsaved changes. Leave anyway?", when);

  // Full page unload
  useEffect(() => {
    if (!when) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      // Chrome requires returnValue to be set
      e.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [when]);
}


function usePrompt(message: string, when: boolean) {
  const navigator = useContext(UNSAFE_NavigationContext)
    .navigator as Navigator;
  
  useEffect(() => {
    if (!when) return;

    const push = navigator.push;
    navigator.push = (...args: Parameters<typeof push>) => {
      if (window.confirm(message)) {
        push(...args);
      }
    };

    return () => {
      navigator.push = push; // restore
    };
  }, [when, message, navigator]);
}
