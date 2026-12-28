import {
  AdMob,
  BannerAdSize,
  BannerAdPosition
} from '@capacitor-community/admob';

// Google's official sample ad units. Restore Princess Rescue's live IDs after diagnosis.
const TEST_BANNER_AD_UNIT = 'ca-app-pub-3940256099942544/6300978111';
const TEST_REWARDED_AD_UNIT = 'ca-app-pub-3940256099942544/5224354917';
const TEST_INTERSTITIAL_AD_UNIT = 'ca-app-pub-3940256099942544/1033173712';

let initialization;
let panel;
let logLines = [];

function showDiagnostic(message) {
  const time = new Date().toLocaleTimeString();
  logLines.push('[' + time + '] ' + message);
  logLines = logLines.slice(-12);
  console.log('[Princess Rescue AdMob]', message);

  if (!panel) {
    panel = document.createElement('div');
    panel.id = 'princess-admob-diagnostics';
    panel.style.cssText = 'position:fixed;left:6px;right:6px;top:6px;z-index:2147483647;max-height:34vh;overflow:auto;background:rgba(10,15,25,.94);color:#b7ffca;border:1px solid #45c878;border-radius:8px;padding:8px;font:11px/1.4 monospace;white-space:pre-wrap;pointer-events:auto;';
    const heading = document.createElement('div');
    heading.textContent = 'PRINCESS RESCUE — ADMOB TEST LOG';
    heading.style.cssText = 'font-weight:bold;color:#fff;margin-bottom:5px;';
    panel.appendChild(heading);
    document.body.appendChild(panel);
  }

  panel.textContent = 'PRINCESS RESCUE — ADMOB TEST LOG\n' + logLines.join('\n');
}

async function initializeAds() {
  if (!initialization) {
    showDiagnostic('Initializing AdMob…');
    initialization = AdMob.initialize()
      .then(result => {
        showDiagnostic('AdMob initialization SUCCESS');
        return result;
      })
      .catch(error => {
        initialization = null;
        showDiagnostic('AdMob initialization FAILED: ' + (error?.message || String(error)));
        throw error;
      });
  }
  return initialization;
}

window.PrincessRescueAdHook = {
  async showBanner() {
    try {
      await initializeAds();
      showDiagnostic('Banner request started');
      await AdMob.showBanner({
        adId: TEST_BANNER_AD_UNIT,
        adSize: BannerAdSize.BANNER,
        position: BannerAdPosition.BOTTOM_CENTER,
        margin: 0
      });
      showDiagnostic('Banner show call SUCCESS (check whether banner is visible)');
    } catch (error) {
      showDiagnostic('Banner FAILED: ' + (error?.message || String(error)));
    }
  },

  async showRewardedRevive(onReward, onFail) {
    try {
      await initializeAds();
      showDiagnostic('Rewarded: preparing test ad…');
      await AdMob.prepareRewardVideoAd({ adId: TEST_REWARDED_AD_UNIT });
      showDiagnostic('Rewarded: loaded; opening…');
      await AdMob.showRewardVideoAd();
      showDiagnostic('Rewarded: completed and reward earned');
      if (typeof onReward === 'function') onReward();
    } catch (error) {
      showDiagnostic('Rewarded FAILED: ' + (error?.message || String(error)));
      if (typeof onFail === 'function') onFail();
    }
  },

  async showInterstitial() {
    try {
      await initializeAds();
      showDiagnostic('Interstitial: preparing test ad…');
      await AdMob.prepareInterstitial({ adId: TEST_INTERSTITIAL_AD_UNIT });
      showDiagnostic('Interstitial: loaded; opening…');
      await AdMob.showInterstitial();
      showDiagnostic('Interstitial show call SUCCESS');
    } catch (error) {
      showDiagnostic('Interstitial FAILED: ' + (error?.message || String(error)));
    }
  }
};

window.addEventListener('error', event => {
  showDiagnostic('JavaScript error: ' + (event.message || 'unknown'));
});
