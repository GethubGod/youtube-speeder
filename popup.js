// Helper: send a message to the active tab and optionally get a response
function sendToActiveTab(message, callback) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      if (!tab || !tab.id) return;
  
      chrome.tabs.sendMessage(tab.id, message, (response) => {
        if (chrome.runtime.lastError) {
          console.warn("Error sending message:", chrome.runtime.lastError.message);
          return;
        }
        if (callback) callback(response);
      });
    });
  }
  
  function updateDisplay(speed) {
    const display = document.getElementById("speedDisplay");
    if (speed == null) {
      display.textContent = "No video";
    } else {
      display.textContent = speed.toFixed(2) + "×";
    }
  }
  
  document.addEventListener("DOMContentLoaded", () => {
    const slowerBtn = document.getElementById("slower");
    const fasterBtn = document.getElementById("faster");
    const resetBtn  = document.getElementById("reset");
  
    // Ask the content script what the current speed is
    sendToActiveTab({ type: "GET_SPEED" }, (response) => {
      if (response && typeof response.speed === "number") {
        updateDisplay(response.speed);
      } else {
        updateDisplay(null);
      }
    });
  
    slowerBtn.addEventListener("click", () => {
      sendToActiveTab({ type: "CHANGE_SPEED", delta: -0.25 }, (response) => {
        if (response && typeof response.speed === "number") {
          updateDisplay(response.speed);
        }
      });
    });
  
    fasterBtn.addEventListener("click", () => {
      sendToActiveTab({ type: "CHANGE_SPEED", delta: 0.25 }, (response) => {
        if (response && typeof response.speed === "number") {
          updateDisplay(response.speed);
        }
      });
    });
  
    resetBtn.addEventListener("click", () => {
      sendToActiveTab({ type: "SET_SPEED", value: 1.0 }, (response) => {
        if (response && typeof response.speed === "number") {
          updateDisplay(response.speed);
        }
      });
    });
  });
  