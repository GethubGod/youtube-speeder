// contentScript.js (overlay UI version)

// ---- Helpers ----
function getVideo() {
  return document.querySelector("video");
}

function getPlayerContainer() {
  // The main YouTube HTML5 player wrapper
  return document.querySelector(".html5-video-player") || document.querySelector("#movie_player");
}

function roundToQuarter(x) {
  return Math.round(x / 0.25) * 0.25;
}

function clampSpeed(x) {
  return Math.max(0.25, Math.min(16, x)); // reasonable range
}

// ---- Style injection ----
function injectStyles() {
  if (document.getElementById("yt-speed-overlay-style")) return;

  const style = document.createElement("style");
  style.id = "yt-speed-overlay-style";
  style.textContent = `
    .yt-speed-overlay {
      position: absolute;
      right: 300px; /* going alongside the youtube player*/
      bottom: 15px; /* matching the height of yotube player */
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 4px 8px;
      border-radius: 999px;
      background: rgba(28, 28, 28, 0.45);
      color: #fff;
      font-size: 12px;
      font-family: Roboto, Arial, sans-serif;
      z-index: 9999;
      pointer-events: auto;
    }

    .yt-speed-overlay button {
      border: none;
      border-radius: 999px;
      padding: 3px 8px;
      background: rgba(255, 255, 255, 0.08);
      color: #fff;
      cursor: pointer;
      font-size: 12px;
      line-height: 1;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .yt-speed-overlay button:hover {
      background: rgba(255, 255, 255, 0.18);
    }

    .yt-speed-overlay__label {
      padding: 0 6px;
      min-width: 40px;
      text-align: center;
      font-weight: 500;
    }

    /* Slight fade-in like YouTube controls when hovering over player */
    .html5-video-player:not(:hover) .yt-speed-overlay {
      opacity: 0;
      transition: opacity 0.2s ease;
    }

    .html5-video-player:hover .yt-speed-overlay {
      opacity: 1;
    }
  `;
  document.head.appendChild(style);
}

// ---- Overlay creation ----
function createOverlay() {
  if (document.getElementById("yt-speed-overlay")) return;

  const player = getPlayerContainer();
  const video = getVideo();
  if (!player || !video) return;

  injectStyles();

  const overlay = document.createElement("div");
  overlay.id = "yt-speed-overlay";
  overlay.className = "yt-speed-overlay";

  // Buttons and label
  overlay.innerHTML = `
    <button type="button" data-speed-change="-0.25">-</button>
    <span class="yt-speed-overlay__label" id="yt-speed-label">1.00×</span>
    <button type="button" data-speed-change="0.25">+</button>
    <button type="button" data-speed-reset="1">1×</button>
  `;

  player.style.position = player.style.position || "relative";
  player.appendChild(overlay);

  const label = overlay.querySelector("#yt-speed-label");

  function updateLabelFromVideo() {
    if (!video) return;
    const speed = video.playbackRate || 1;
    label.textContent = speed.toFixed(2) + "×";
  }

  // Click handlers
  overlay.addEventListener("click", (e) => {
    const target = e.target;
    if (!(target instanceof HTMLElement)) return;

    const change = target.getAttribute("data-speed-change");
    const reset = target.getAttribute("data-speed-reset");

    if (change) {
      let current = video.playbackRate || 1;
      let next = current + parseFloat(change);
      next = clampSpeed(roundToQuarter(next));
      video.playbackRate = next;
      updateLabelFromVideo();
    } else if (reset) {
      const val = parseFloat(reset) || 1;
      const next = clampSpeed(roundToQuarter(val));
      video.playbackRate = next;
      updateLabelFromVideo();
    }
  });

  // Keep label in sync if speed changes from elsewhere (e.g., YouTube menu)
  video.addEventListener("ratechange", updateLabelFromVideo);

  // Initialize label
  updateLabelFromVideo();
}

// ---- Re-init on navigation (YouTube is a SPA) ----
function initOverlayWhenReady() {
  const video = getVideo();
  const player = getPlayerContainer();

  if (video && player) {
    createOverlay();
    return true;
  }
  return false;
}

// Try once immediately
initOverlayWhenReady();

// Observe DOM changes, because YouTube dynamically replaces the player on navigation
const observer = new MutationObserver(() => {
  if (!document.getElementById("yt-speed-overlay")) {
    initOverlayWhenReady();
  }
});

if (document.body) {
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

// Some modern YouTube builds emit navigation events:
window.addEventListener("yt-navigate-finish", () => {
  setTimeout(() => {
    initOverlayWhenReady();
  }, 500);
});
