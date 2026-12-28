import {
  AdMob,
  BannerAdSize,
  BannerAdPosition
} from '@capacitor-community/admob';

// Google's official sample ad units. Restore Princess Rescue's live IDs after diagnosis.
const LIVE_BANNER_AD_UNIT = 'ca-app-pub-5910548496675822/2629102413';
const LIVE_REWARDED_AD_UNIT = 'ca-app-pub-5910548496675822/8574554509';
const LIVE_INTERSTITIAL_AD_UNIT = 'ca-app-pub-5910548496675822/1424345304';

let initialization;

async function initializeAds() {
  if (!initialization) initialization = AdMob.initialize();
  return initialization;
}

window.PrincessRescueAdHook = {
  async showBanner() {
    try {
      await initializeAds();
      await AdMob.showBanner({
        adId: LIVE_BANNER_AD_UNIT,
        adSize: BannerAdSize.BANNER,
        position: BannerAdPosition.BOTTOM_CENTER,
        margin: 0
      });
      
    } catch (error) {
      console.error('Banner ad failed:', error);
    }
  },

  async showRewardedRevive(onReward, onFail) {
    try {
      await initializeAds();
      await AdMob.prepareRewardVideoAd({ adId: LIVE_REWARDED_AD_UNIT });
      await AdMob.showRewardVideoAd();
      
      if (typeof onReward === 'function') onReward();
    } catch (error) {
      console.error('Rewarded ad failed:', error);
      if (typeof onFail === 'function') onFail();
    }
  },

  async showInterstitial() {
    try {
      await initializeAds();
      await AdMob.prepareInterstitial({ adId: LIVE_INTERSTITIAL_AD_UNIT });
      // Register dismissal/failure listeners before presenting the full-screen ad.
      let resolveDismissed;
      let rejectFailedToShow;
      const dismissed = new Promise(resolve => { resolveDismissed = resolve; });
      const failedToShow = new Promise((_, reject) => { rejectFailedToShow = reject; });

      const dismissedListener = await AdMob.addListener(
        'interstitialAdDismissed',
        () => {
          resolveDismissed();
        }
      );
      const failedListener = await AdMob.addListener(
        'interstitialAdFailedToShow',
        event => {
          rejectFailedToShow(new Error(event?.message || JSON.stringify(event) || 'Interstitial failed to show'));
        }
      );

      try {
        await AdMob.showInterstitial();
        await Promise.race([
          dismissed,
          failedToShow,
          new Promise((_, reject) => setTimeout(
            () => reject(new Error('Timed out waiting for interstitial dismissal event')),
            120000
          ))
        ]);
      } finally {
        await dismissedListener.remove();
        await failedListener.remove();
      }
    } catch (error) {
console.error('Interstitial ad failed:', error);
    }
  }
};