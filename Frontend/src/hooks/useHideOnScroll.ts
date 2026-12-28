import { useEffect, useRef, useState } from "react";

const THRESHOLD = 8; // gerakan minimal (px) agar dianggap berganti arah
const TOP_OFFSET = 56; // tinggi navbar; di area ini navbar selalu tampil

export function useHideOnScroll() {
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = Math.max(window.scrollY, 0); // mencegah nilai negatif (bounce iOS)
      const diff = y - lastY.current;
      if (y <= TOP_OFFSET) setHidden(false);
      else if (Math.abs(diff) >= THRESHOLD) setHidden(diff > 0);
      else return;
      lastY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return hidden;
}