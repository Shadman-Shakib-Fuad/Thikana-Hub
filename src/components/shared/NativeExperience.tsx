"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { Capacitor } from "@capacitor/core";

import "./native-motion.css";
import "./native-polish.css";

export default function NativeExperience() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;

    if (
      Capacitor.isNativePlatform() &&
      Capacitor.getPlatform() === "android"
    ) {
      root.setAttribute(
        "data-thikanahub-native",
        "android"
      );
    }

    return () => {
      root.removeAttribute(
        "data-thikanahub-native"
      );
    };
  }, []);

  useEffect(() => {
    if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== "android") return;
    const root = document.documentElement;
    const path = (pathname ?? "").replace(/\/+$/, "") || "/";
    const screen = path === "/login" || path === "/register" ? "auth"
      : path === "/share" ? "share"
      : path === "/dashboard/resolve" || path === "/dashboard/saved" || path === "/dashboard/history" ? "address"
      : path.startsWith("/dashboard/data-manager") ? "data-manager"
      : path === "/dashboard/admin" ? "admin"
      : "other";
    root.setAttribute("data-th-screen", screen);
    return () => root.removeAttribute("data-th-screen");
  }, [pathname]);

  useEffect(() => {
    if (
      !Capacitor.isNativePlatform() ||
      Capacitor.getPlatform() !== "android"
    ) {
      return;
    }

    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    if (motionPreference.matches) return;

    const content = document.querySelector("main");

    if (
      !content ||
      typeof content.animate !== "function"
    ) {
      return;
    }

    // Dashboard already has its own entrance animation.
    if (content.classList.contains("th-motion-enter") ||
        content.classList.contains("th-auth-layout")) {
      return;
    }

    const animation = content.animate(
      [
        { opacity: 0.85 },
        { opacity: 1 },
      ],
      {
        duration: 180,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      }
    );

    const handleMotionChange = () => {
      if (motionPreference.matches) {
        animation.cancel();
      }
    };

    motionPreference.addEventListener(
      "change",
      handleMotionChange
    );

    return () => {
      animation.cancel();

      motionPreference.removeEventListener(
        "change",
        handleMotionChange
      );
    };
  }, [pathname]);

  return null;
}
