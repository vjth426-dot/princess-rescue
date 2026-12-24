import {
  AdMob,
  BannerAdSize,
  BannerAdPosition,
  BannerAdPluginEvents
} from '@capacitor-community/admob';

const TEST_REWARDED_AD_UNIT = 'ca-app-pub-3940256099942544/5224354917';
const TEST_BANNER_AD_UNIT = 'ca-app-pub-3940256099942544/6300978111';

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
        adId: TEST_BANNER_AD_UNIT,
        adSize: BannerAdSize.ADAPTIVE_BANNER,
        position: BannerAdPosition.BOTTOM_CENTER,
        margin: 0,
        isTesting: true
      });
    } catch (error) {
      console.error('Banner ad failed:', error);
    }
  },

  async showRewardedRevive(onReward, onFail) {
    try {
      await initializeAds();

      await AdMob.prepareRewardVideoAd({
        adId: TEST_REWARDED_AD_UNIT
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
  }
};
