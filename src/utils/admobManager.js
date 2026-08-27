import { ADMOB_CONFIG } from "../config/admob";

async function loadNativeAdMob() {
  try {
    const pkg = "@capacitor-community/admob";
    return await import(/* @vite-ignore */ pkg);
  } catch (err) {
    return null;
  }
}

class AdMobManager {
  constructor() {
    this.initialized = false;
    this.lastInterstitialTime = 0;
    this.actionCount = 0;
    this.lastAppOpenTime = 0;
    this.isInterstitialShowing = false;
    this.interstitialPreloaded = false;
    this.isTaskAdRunning = false;
  }

  isNativePlatform() {
    return Boolean(
      typeof window !== "undefined" &&
      window.Capacitor &&
      typeof window.Capacitor.isNativePlatform === "function" &&
      window.Capacitor.isNativePlatform() &&
      window.Capacitor.isPluginAvailable("AdMob")
    );
  }

  /**
   * Initialize Google Mobile Ads SDK safely (executed once on app launch)
   */
  async initialize() {
    if (!ADMOB_CONFIG.enabled || this.initialized) return;

    try {
      if (this.isNativePlatform()) {
        const admobPlugin = await loadNativeAdMob();
        if (admobPlugin && admobPlugin.AdMob) {
          await admobPlugin.AdMob.initialize({
            requestTrackingAuthorization: true,
            testingDevices: ADMOB_CONFIG.isTesting ? [ADMOB_CONFIG.appId] : [],
            initializeForTesting: ADMOB_CONFIG.isTesting,
          });
          console.log("[AdMob Production] Google Mobile Ads SDK Initialized Successfully");
          this.preloadInterstitial();
        }
      }
      this.initialized = true;
      this.showAppOpenAd();
    } catch (err) {
      console.warn("[AdMob] SDK Initialization notice (Offline/Network):", err?.message || err);
      this.initialized = true;
    }
  }

  /**
   * Preload Interstitial Ad asynchronously
   */
  async preloadInterstitial() {
    if (!ADMOB_CONFIG.enabled || this.interstitialPreloaded) return;
    try {
      if (this.isNativePlatform()) {
        const admobPlugin = await loadNativeAdMob();
        if (admobPlugin && admobPlugin.AdMob) {
          await admobPlugin.AdMob.prepareInterstitial({
            adId: ADMOB_CONFIG.adUnits.interstitial,
            isTesting: ADMOB_CONFIG.isTesting,
          });
          this.interstitialPreloaded = true;
        }
      }
    } catch (err) {
      console.warn("[AdMob] Interstitial preload notice:", err?.message || err);
    }
  }

  recordAction() {
    this.actionCount += 1;
  }

  canShowInterstitial() {
    if (!ADMOB_CONFIG.enabled || this.isInterstitialShowing) return false;
    const now = Date.now();
    const timeElapsed = now - this.lastInterstitialTime;
    const intervalOk = timeElapsed >= ADMOB_CONFIG.frequencyControl.interstitialMinIntervalMs;
    return intervalOk;
  }

  /**
   * Log start of a tracked task (e.g. download_quotation, share_quotation)
   */
  startTask(taskName = "task") {
    console.log(`[AdMob][Task] ${taskName} started`);
  }

  /**
   * Show Task-Completion Ad AFTER successful action completion (Download, Share)
   * Never interrupts native dialogs, never blocks core application functionality.
   */
  async showTaskAd(taskName = "task") {
    console.log(`[AdMob][Task] ${taskName} completed`);

    if (this.isTaskAdRunning || this.isInterstitialShowing) {
      return false;
    }

    console.log("[AdMob][Task] checking frequency limit");

    const eligible = this.canShowInterstitial();
    console.log(`[AdMob][Task] eligible: ${eligible ? "YES" : "NO"}`);

    if (!eligible) {
      console.log("[AdMob][Task] skipped: frequency limit");
      return false;
    }

    if (!this.isNativePlatform()) {
      console.log("[AdMob][Task] skipped: web platform");
      return false;
    }

    // Ensure native share sheet UI has completely detached before displaying interstitial
    if (taskName === "share_quotation") {
      await new Promise((resolve) => setTimeout(resolve, 600));
    }

    this.isTaskAdRunning = true;
    this.isInterstitialShowing = true;

    try {
      const admobPlugin = await loadNativeAdMob();
      if (!admobPlugin || !admobPlugin.AdMob) {
        console.log("[AdMob][Task] interstitial available: NO");
        console.log("[AdMob][Task] skipped: ad unavailable");
        return false;
      }

      if (!this.interstitialPreloaded) {
        try {
          await admobPlugin.AdMob.prepareInterstitial({
            adId: ADMOB_CONFIG.adUnits.interstitial,
            isTesting: ADMOB_CONFIG.isTesting,
          });
          this.interstitialPreloaded = true;
        } catch (prepErr) {
          console.log("[AdMob][Task] interstitial available: NO");
          console.log("[AdMob][Task] skipped: ad unavailable");
          return false;
        }
      }

      console.log("[AdMob][Task] interstitial available: YES");
      console.log("[AdMob][Task] showing interstitial");

      await admobPlugin.AdMob.showInterstitial();
      console.log("[AdMob][Task] interstitial dismissed");

      this.lastInterstitialTime = Date.now();
      this.actionCount = 0;
      this.interstitialPreloaded = false;

      // Preload next ad in background after small delay
      setTimeout(() => this.preloadInterstitial(), 3000);
      return true;
    } catch (err) {
      console.warn(`[AdMob][Task] failed: ${err?.message || err}`);
      return false;
    } finally {
      this.isInterstitialShowing = false;
      this.isTaskAdRunning = false;
    }
  }

  /**
   * Generic Show Interstitial Ad (for natural transition points)
   */
  async showInterstitial(actionName = "transition") {
    return this.showTaskAd(actionName);
  }

  /**
   * Show App Open Ad on cold start or background resume (Max once every 4 hours)
   */
  async showAppOpenAd() {
    if (!ADMOB_CONFIG.enabled || !this.isNativePlatform()) return;

    const now = Date.now();
    if (now - this.lastAppOpenTime < ADMOB_CONFIG.frequencyControl.appOpenCooldownMs) {
      console.log("[AdMob] App Open Ad skipped (4-hour cooldown active)");
      return;
    }

    try {
      console.log("[AdMob] Displaying App Open Ad...");
      const admobPlugin = await loadNativeAdMob();
      if (admobPlugin && admobPlugin.AdMob) {
        await admobPlugin.AdMob.prepareInterstitial({
          adId: ADMOB_CONFIG.adUnits.appOpen,
          isTesting: ADMOB_CONFIG.isTesting,
        });
        await admobPlugin.AdMob.showInterstitial();
      }
      this.lastAppOpenTime = Date.now();
    } catch (err) {
      console.warn("[AdMob] App Open Ad notice:", err?.message || err);
    }
  }
}

export const admobManager = new AdMobManager();
