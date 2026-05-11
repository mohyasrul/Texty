export {}

chrome.runtime.onInstalled.addListener((details) => {
  // Create context menu
  chrome.contextMenus.create({
    id: "save-to-texty",
    title: "Save to Texty",
    contexts: ["selection"]
  })

  // Open onboarding on first install
  if (details.reason === "install") {
    chrome.tabs.create({
      url: chrome.runtime.getURL("tabs/onboarding.html")
    })
  }
})

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "save-to-texty" && tab?.id) {
    chrome.tabs.sendMessage(tab.id, {
      action: "SHOW_SAVE_MODAL",
      selectionText: info.selectionText
    }).catch(err => {
      console.error("Texty: Gagal mengirim pesan ke tab. Pastikan halaman sudah di-refresh.", err)
    })
  }
})
