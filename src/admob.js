import { AdMob } from '@capacitor-community/admob';

const TEST_REWARDED_AD_UNIT = 'ca-app-pub-3940256099942544/5224354917';

let initialization;

async function initializeAds() {
  if (!initialization) {
    initialization = AdMob.initialize();
  }
  return initialization;
}

window.PrincessRescueAdHook = {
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
