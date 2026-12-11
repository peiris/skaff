import { resolveImageRenderProtocol } from "@opentui/core";
import { useRenderer } from "@opentui/react";
import { useEffect, useState } from "react";

// "kitty" or "sixel" when the terminal can draw real pixels, otherwise "blocks".
// The terminal answers the capability and pixel-size queries after startup, so this re-reads on both events.
export function useImageProtocol() {
  const renderer = useRenderer();
  const read = () => resolveImageRenderProtocol("auto", renderer.capabilities, renderer.resolution !== null);
  const [protocol, setProtocol] = useState(read);

  useEffect(() => {
    const update = () => setProtocol(read());
    renderer.on("capabilities", update);
    renderer.on("resize", update);
    const timer = setTimeout(update, 500);
    return () => {
      renderer.off("capabilities", update);
      renderer.off("resize", update);
      clearTimeout(timer);
    };
  }, [renderer]);

  return protocol;
}
