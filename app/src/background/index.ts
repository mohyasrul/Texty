import { validate } from "../services/license"

export {}

// Top-level: ensure alarm always registered on SW wake up
// (Chrome no-ops if alarm with same name already exists)
chrome.alarms.create("texty-revalidate", {
  periodInMinutes: 60 * 24 * 7 // 7 days
})

// Revalidate on browser startup
chrome.runtime.onStartup.addListener(() => {
  validate().catch(err => {
    console.error("Texty: Startup validation failed", err)
  })
})

chrome.runtime.onInstalled.addListener((details) => {
  // Create context menu
  chrome.contextMenus.create({
    id: "save-to-texty",
    title: "Save to Texty",
    contexts: ["selection"]
  })

  // Open onboarding on first install ONLY (not on update)
  if (details.reason === "install") {
    // Ensure clean slate: clear residual storage from potential prior installs
    chrome.storage.local.remove(["texty_snippets", "texty_prefix", "texty_license", "texty_meta",
      "texty_device_uuid", "texty_device_install_ts", "texty_last_validate"])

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
      console.error("Texty: Failed to send message to tab. Please refresh the page.", err)
    })
  }
})

// Handle manual revalidation request from options page
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "FORCE_REVALIDATE") {
    // Wrap validate with 10s timeout for manual requests
    Promise.race([
      validate(),
      new Promise<never>((_, reject) => 
        setTimeout(() => reject(new Error("VALIDATION_TIMEOUT")), 10_000)
      )
    ])
      .then((license) => {
        sendResponse({ success: true, tier: license.tier })
      })
      .catch((err) => {
        sendResponse({ success: false, error: err.message })
      })
    return true // Keep message channel open for async response
  }
})

// Handle periodic license revalidation
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === "texty-revalidate") {
    try {
      // Wrap validate with 10s timeout for background
      const license = await Promise.race([
        validate(),
        new Promise<never>((_, reject) => 
          setTimeout(() => reject(new Error("TIMEOUT")), 10_000)
        )
      ])
      console.info("Texty: License revalidated", license.tier)
    } catch (error) {
      console.error("Texty: License revalidation failed", error)
    }
  }
})