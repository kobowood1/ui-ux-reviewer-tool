chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'analyze-element',
    title: 'Analyze Element with AI',
    contexts: ['all']
  });

  chrome.contextMenus.create({
    id: 'analyze-page',
    title: 'Analyze Entire Page',
    contexts: ['page']
  });

  chrome.contextMenus.create({
    id: 'check-accessibility',
    title: 'Check Accessibility',
    contexts: ['page']
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!tab.id) return;

  await chrome.sidePanel.open({ tabId: tab.id });
  await chrome.sidePanel.setOptions({
    tabId: tab.id,
    path: 'sidepanel.html',
    enabled: true
  });

  let action = '';
  switch (info.menuItemId) {
    case 'analyze-element':
      action = 'analyzeContextElement';
      break;
    case 'analyze-page':
      action = 'analyzePage';
      break;
    case 'check-accessibility':
      action = 'checkAccessibility';
      break;
  }

  if (action) {
    const messageOptions = info.frameId !== undefined ? { frameId: info.frameId } : {};
    chrome.tabs.sendMessage(tab.id, { action: action }, messageOptions).catch(error => {
      console.error('UI Critique AI: Failed to send message:', error);
    });
  }
});

chrome.action.onClicked.addListener(async (tab) => {
  await chrome.sidePanel.open({ tabId: tab.id });
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'openSidePanel' && sender.tab?.id) {
    chrome.sidePanel.open({ tabId: sender.tab.id });
  }
  return true;
});
