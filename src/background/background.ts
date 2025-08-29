import type { StoredTimer } from '../types/timer';

console.log('loading script');

chrome.runtime.onInstalled.addListener(() => {
  console.log('Tempo extension installed');
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'local' && changes.timerData) {
    const newData: StoredTimer | undefined = changes.timerData.newValue;

    if (newData?.status === 'RUNNING') {
      console.log('Timer started:', newData);
    } else if (newData?.status === 'BREAK_TIME') {
      console.log('Break time started');
    }
  }
});

chrome.action.onClicked.addListener(() => {
  chrome.action.openPopup();
});
