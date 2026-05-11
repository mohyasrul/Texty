export {}

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "save-to-texty",
    title: "Save to Texty",
    contexts: ["selection"]
  })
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
