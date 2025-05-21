let setShowAuthModalExternal: ((value: boolean) => void) | null = null;

/**
 * Sets an external function to control the authentication modal
 * Called from a component, e.g., from Header
 */
export const setAuthModalHandler = (fn: (value: boolean) => void) => {
  setShowAuthModalExternal = fn;
};

/**
 * Triggers the authentication modal externally (e.g., from an axios interceptor)
 */
export const triggerAuthModal = () => {
  if (setShowAuthModalExternal) {
    setShowAuthModalExternal(true);
  } else {
    console.warn("Auth modal handler is not set yet");
  }
};
