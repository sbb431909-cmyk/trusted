chrome.runtime.onInstalled.addListener(() => {
  console.log('Crypto Wallet Extension installed');
});

chrome.action.onClicked.addListener((tab) => {
  console.log('Extension icon clicked');
});

export {};
