
import {
  AdMob,
  BannerAdSize,
  BannerAdPosition,
  BannerAdPluginEvents
} from '@capacitor-community/admob';

const LIVE_BANNER_AD_UNIT = 'ca-app-pub-5910548496675822/2629102413';
const LIVE_REWARDED_AD_UNIT = 'ca-app-pub-5910548496675822/8574554509';
const LIVE_INTERSTITIAL_AD_UNIT = 'ca-app-pub-5910548496675822/1424345304';

let initialization;

async function initializeAds() {
  if (!initialization) {
    initialization = AdMob.initialize();
  }
  return initialization;
}

window.PrincessRescueAdHook = {
  async showBanner() {
    try {
      await initializeAds();

      await AdMob.addListener(
        BannerAdPluginEvents.SizeChanged,
        (size) => {
          const app = document.querySelector('.app');
          if (app) {
            app.style.paddingBottom = `${size.height + 12}px`;
          }
        }
      );

      await AdMob.showBanner({
        adId: LIVE_BANNER_AD_UNIT,
        adSize: BannerAdSize.ADAPTIVE_BANNER,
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

      await AdMob.prepareRewardVideoAd({
        adId: LIVE_REWARDED_AD_UNIT
      });

      await AdMob.showRewardVideoAd();

      if (typeof onReward === 'function') {
        onReward();
      }
    } catch (error) {
      console.error('Rewarded ad failed:', error);

      if (typeof onFail === 'function') {
        onFail();
      }
    }
  },

  async showInterstitial() {
    try {
      await initializeAds();

      await AdMob.prepareInterstitial({
        adId: LIVE_INTERSTITIAL_AD_UNIT
      });

      await AdMob.showInterstitial();
    } catch (error) {
      console.error('Interstitial ad failed:', error);
    }
  }
};
