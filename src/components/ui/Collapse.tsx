"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

// Anima a la altura real del contenido (medida en píxeles) en vez de "auto":
// evita los problemas de interpolación de altura intrínseca en transiciones
// CSS/JS. ResizeObserver mantiene la medición sincronizada con el contenido.
export function Collapse({
  open,
  children,
}: {
  open: boolean;
  children: React.ReactNode;
}) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const node = contentRef.current;
    if (!node) return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        setHeight(entry.target.scrollHeight);
      }
    });
    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  return (
    <motion.div
      animate={{ height: open ? height : 0 }}
      initial={false}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="overflow-hidden"
    >
      <div ref={contentRef}>{children}</div>
    </motion.div>
  );
}
