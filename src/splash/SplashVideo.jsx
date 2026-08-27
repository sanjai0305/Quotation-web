import React from "react";
import ZogoalStartupSplash from "../components/splash/ZogoalStartupSplash";

/**
 * Re-export ZogoalStartupSplash as SplashVideo for full backwards compatibility.
 */
export default function SplashVideo({ onFinish }) {
  return <ZogoalStartupSplash onFinish={onFinish} />;
}
