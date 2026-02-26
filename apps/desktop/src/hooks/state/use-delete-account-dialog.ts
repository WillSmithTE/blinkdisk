import { Store, useStore } from "@tanstack/react-store";
import { useCallback } from "react";

const store = new Store(false);

export function useDeleteAccountDialog() {
  const isOpen = useStore(store);

  const setIsOpen = useCallback((to: boolean) => {
    store.setState(to);
  }, []);

  function openDeleteAccountDialog() {
    store.setState(true);
  }

  return {
    isOpen,
    setIsOpen,
    openDeleteAccountDialog,
  };
}
