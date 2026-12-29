import { useState } from "react";

// Shared hook: filters a list by text.
export function useSearch(items, key) {
  const [text, setText] = useState("");
  const result = items.filter((item) => item[key].toLowerCase().includes(text.toLowerCase()));
  return { text, setText, result };
}
