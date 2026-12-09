"use client";

import type { ComponentProps } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";

const MotionLink = motion.create(Link);

export function AnimatedLink(props: ComponentProps<typeof MotionLink>) {
  const reduceMotion = useReducedMotion();
  return (
    <MotionLink
      {...props}
      whileHover={reduceMotion ? undefined : { y: -2, scale: 1.02 }}
      whileTap={reduceMotion ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 400, damping: 26 }}
    />
  );
}

export function AnimatedButton(props: ComponentProps<typeof motion.button>) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.button
      {...props}
      whileHover={reduceMotion ? undefined : { y: -2, scale: 1.02 }}
      whileTap={reduceMotion ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 400, damping: 26 }}
    />
  );
}
