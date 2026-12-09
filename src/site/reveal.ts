import { useInView } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "./motion-preference";

// The site's way of revealing things on scroll: home page sections, and the
// Service cards and Timeline Entries inside them. Each rises a little way into
// place as it comes into view, once; under reduced motion it only fades in.
//
// The page arrives with everything visible, so nothing is hidden while
// scripts are slow or off. Only once the page is running, before it is next
// drawn, is what is still below the screen hidden, to reveal as it arrives.
// What is already on screen stays put, never hidden and shown again.

/** The curve every reveal follows: quick to start, slow to settle. */
export const revealEase = [0.22, 1, 0.36, 1] as const;

/** Things reveal once, when they are a little way up from the bottom of the screen. */
const viewport = { once: true, margin: "0px 0px -10% 0px" } as const;

/**
 * Reveals the Motion element given the returned `ref` and spread with the
 * returned props: rising `rise` pixels into place after `delay` seconds as it
 * comes into view, or under reduced motion fading in at once. Motion children
 * with `hidden` and `shown` variants of their own follow along.
 */
export function useReveal<T extends Element>({ rise = 24, delay = 0 }: { rise?: number; delay?: number } = {}) {
  const reduced = useReducedMotion();
  const ref = useRef<T>(null);
  const [belowScreen, setBelowScreen] = useState(false);
  const inView = useInView(ref, viewport);

  useLayoutEffect(() => {
    const top = ref.current?.getBoundingClientRect().top;
    // Measured once the page is running: the server cannot know the screen.
    if (top !== undefined && top > window.innerHeight) setBelowScreen(true);
  }, []);

  return {
    ref,
    initial: false,
    animate: belowScreen && !inView ? "hidden" : "shown",
    variants: {
      // Hidden at once: the element is off screen.
      hidden: { opacity: 0, y: reduced ? 0 : rise, transition: { duration: 0 } },
      shown: {
        opacity: 1,
        y: 0,
        transition: { duration: reduced ? 0.3 : 0.6, delay: reduced ? 0 : delay, ease: revealEase },
      },
    },
  } as const;
}
