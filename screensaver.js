"use strict";

const DEFAULT_FLOATER = new URL("./headshot_200.jpg", location.href).href;
const LEGACY_DEFAULT_FLOATERS = [
  new URL("./headshot_240.jpg", location.href).href,
  new URL("./headshot_100.jpg", location.href).href,
  "https://storage.googleapis.com/public.davidlwatsonjr.com/headshot_100.jpg",
];
const MAX_IMAGE_SIZE = 320;
const floater = document.querySelector("#floater");
const params = new URLSearchParams(location.search);
const desktopMode = params.get("mode") === "screen";
const viewport = document.documentElement;

function preference(key, value) {
  try {
    if (value !== undefined) {
      localStorage.setItem(key, value);
    } else {
      return localStorage.getItem(key);
    }
  } catch {
    // The animation also works when browser storage is disabled.
  }
}

const bgColor = params.get("bgColor");
if (bgColor) preference("bgColor", bgColor);
viewport.style.backgroundColor = bgColor || preference("bgColor") || "";

let screenDetails;
let displayPermission;
let requestedWithClick = false;
const supportsDisplayAccess =
  desktopMode && typeof window.getScreenDetails === "function";

async function enableDisplays() {
  try {
    screenDetails = await window.getScreenDetails();
  } catch {
    // A fresh permission prompt may require a user gesture.
  }
}

if (supportsDisplayAccess) {
  async function initializeDisplayAccess() {
    try {
      displayPermission = await navigator.permissions?.query({ name: "window-management" });
    } catch {
      // Try the display API directly if the permission type cannot be queried.
    }
    const updatePermission = () => {
      if (displayPermission.state === "granted") {
        enableDisplays();
      } else {
        screenDetails = undefined;
      }
    };
    displayPermission?.addEventListener("change", updatePermission);
    if (displayPermission?.state === "granted" ||
        (screen.isExtended && displayPermission?.state !== "denied" && !requestedWithClick)) {
      await enableDisplays();
    }
  }
  initializeDisplayAccess();
}

document.addEventListener("click", async () => {
  if (supportsDisplayAccess && screen.isExtended && !screenDetails &&
      !requestedWithClick && displayPermission?.state !== "denied" &&
      displayPermission?.state !== "granted") {
    requestedWithClick = true;
    await enableDisplays();
    return;
  }
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else {
      await viewport.requestFullscreen();
    }
  } catch {
    // Fullscreen can be unavailable in embedded or restricted contexts.
  }
});

function bounce(distance, limit) {
  if (limit <= 0) return 0;
  const period = limit * 2;
  const phase = ((distance % period) + period) % period;
  return phase <= limit ? phase : period - phase;
}

function desktopBounds() {
  if (!screenDetails) {
    return { left: 0, top: 0, width: screen.width, height: screen.height };
  }

  const displays = screenDetails.screens;
  const left = Math.min(...displays.map((display) => display.left));
  const top = Math.min(...displays.map((display) => display.top));
  const right = Math.max(...displays.map((display) => display.left + display.width));
  const bottom = Math.max(...displays.map((display) => display.top + display.height));
  return { left, top, width: right - left, height: bottom - top };
}

function desktopZoom() {
  const nativeScale = screenDetails?.currentScreen.devicePixelRatio;
  return nativeScale ? devicePixelRatio / nativeScale : 1;
}

let measuredInsets;
if (desktopMode && window.mozInnerScreenY === undefined) {
  function measureInsets(event) {
    if (!event.isTrusted || window.visualViewport?.scale > 1) return;
    const zoom = desktopZoom();
    // Measure the gap between the outer window and the content with one pointer sample.
    measuredInsets = {
      left: event.screenX - event.clientX * zoom - screenX,
      top: event.screenY - event.clientY * zoom - screenY,
      zoom,
      pixelRatio: devicePixelRatio,
    };
  }

  document.addEventListener("pointermove", measureInsets);
  document.addEventListener("pointerdown", measureInsets);
  window.addEventListener("resize", () => { measuredInsets = undefined; });
  document.addEventListener("fullscreenchange", () => { measuredInsets = undefined; });
}

function viewportOffset(zoom) {
  if (window.mozInnerScreenY !== undefined) {
    return { left: window.mozInnerScreenX, top: window.mozInnerScreenY };
  }

  const currentScreen = screenDetails?.currentScreen;
  if (document.fullscreenElement === viewport && currentScreen) {
    return { left: currentScreen.left, top: currentScreen.top };
  }

  if (measuredInsets?.zoom === zoom && measuredInsets.pixelRatio === devicePixelRatio) {
    return { left: screenX + measuredInsets.left, top: screenY + measuredInsets.top };
  }

  // Estimate the content origin until the page sees a pointer event.
  const side = Math.max(0, (outerWidth - innerWidth * zoom) / 2);
  const top = Math.max(0, outerHeight - innerHeight * zoom - side);
  return {
    left: screenX + side,
    top: screenY + top,
  };
}

function renderDesktop() {
  const bounds = desktopBounds();
  const zoom = desktopZoom();
  const origin = viewportOffset(zoom);
  const size = imageSize(bounds.width, bounds.height);
  // A shared clock and fixed speeds make all same-layout windows agree.
  const seconds = Date.now() / 1000;
  const x = bounds.left + bounce(seconds * 73, bounds.width - size.width);
  const y = bounds.top + bounce(seconds * 59, bounds.height - size.height);
  draw(size.width / zoom, size.height / zoom,
    (x - origin.left) / zoom, (y - origin.top) / zoom);
  requestAnimationFrame(renderDesktop);
}

function imageSize(width, height) {
  const scale = Math.min(
    1,
    Math.min(MAX_IMAGE_SIZE, width) / floater.naturalWidth,
    Math.min(MAX_IMAGE_SIZE, height) / floater.naturalHeight,
  );
  return { width: floater.naturalWidth * scale, height: floater.naturalHeight * scale };
}

function draw(width, height, x, y) {
  floater.style.width = `${width}px`;
  floater.style.height = `${height}px`;
  floater.style.transform = `translate(${x}px, ${y}px)`;
}

function startViewportAnimation() {
  let x = Math.random() * viewport.clientWidth;
  let y = Math.random() * viewport.clientHeight;
  let velocityX = Math.random() < 0.5 ? -73 : 73;
  let velocityY = Math.random() < 0.5 ? -59 : 59;
  let previousTime = performance.now();

  function render(time) {
    const elapsed = Math.min((time - previousTime) / 1000, 0.05);
    previousTime = time;
    const size = imageSize(viewport.clientWidth, viewport.clientHeight);
    const maxX = viewport.clientWidth - size.width;
    const maxY = viewport.clientHeight - size.height;
    const nextX = Math.min(x, maxX) + velocityX * elapsed;
    const nextY = Math.min(y, maxY) + velocityY * elapsed;
    if (nextX <= 0 || nextX >= maxX) velocityX = nextX <= 0 ? 73 : -73;
    if (nextY <= 0 || nextY >= maxY) velocityY = nextY <= 0 ? 59 : -59;
    x = bounce(nextX, maxX);
    y = bounce(nextY, maxY);
    draw(size.width, size.height, x, y);
    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
}

floater.addEventListener("load", () => {
  preference("floater", floater.src);
  floater.hidden = false;
  if (desktopMode) {
    requestAnimationFrame(renderDesktop);
  } else {
    startViewportAnimation();
  }
}, { once: true });
floater.addEventListener("error", () => {
  if (floater.src !== DEFAULT_FLOATER) floater.src = DEFAULT_FLOATER;
});
const selectedFloater = params.get("floater") || preference("floater");
floater.src = selectedFloater && !LEGACY_DEFAULT_FLOATERS.includes(selectedFloater)
  ? selectedFloater
  : DEFAULT_FLOATER;
