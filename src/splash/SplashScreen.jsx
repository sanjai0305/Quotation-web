import React from "react";
import ZogoalStartupSplash from "../components/splash/ZogoalStartupSplash";

/**
 * Official Zogoal Startup Splash Screen
 */
export default function SplashScreen({ onFinish }) {
  return <ZogoalStartupSplash onFinish={onFinish} />;
}

export { ZogoalStartupSplash };
