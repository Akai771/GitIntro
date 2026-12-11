import { useEffect } from "react";

/** Keeps the tab title right when moving between pages without a reload. */
export function useTitle(title: string) {
  useEffect(() => {
    document.title = title;
  }, [title]);
}
