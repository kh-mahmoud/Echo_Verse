import { useEffect, useState } from "react";

export const useDebounce =<T>(search: T, delay = 500) => {
  const [debouncedValue, setDebouncedValue] = useState(search);
  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedValue(search);
    }, delay);

    return () => {
      clearTimeout(timeout);
    };
  }, [search, delay]);

  return debouncedValue;
};
