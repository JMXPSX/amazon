/**
 * Adds a "Portfolio → Publish site" menu to the Portfolio Projects Google
 * Sheet. Clicking it triggers a Netlify build, which re-reads the Sheet.
 *
 * Setup: in the Sheet, Extensions → Apps Script, paste this file, set
 * NETLIFY_BUILD_HOOK below, save, then reload the Sheet. The first click asks
 * you to authorize the script.
 */
const NETLIFY_BUILD_HOOK = 'PASTE_YOUR_NETLIFY_BUILD_HOOK_URL_HERE';

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Portfolio')
    .addItem('Publish site', 'publishSite')
    .addToUi();
}

function publishSite() {
  const ss = SpreadsheetApp.getActive();
  SpreadsheetApp.flush();

  const res = UrlFetchApp.fetch(NETLIFY_BUILD_HOOK, {
    method: 'post',
    muteHttpExceptions: true,
  });

  if (res.getResponseCode() >= 200 && res.getResponseCode() < 300) {
    ss.toast('Build started. The site updates in about a minute.', 'Portfolio', 8);
  } else {
    SpreadsheetApp.getUi().alert(
      'Publish failed (' + res.getResponseCode() + '): ' + res.getContentText()
    );
  }
}
