// 1. DATABASE SPESIFIKASI HP (Hz, Tipe Gyro, Faktor Touch Sampling)
const DEVICE_DB = {
  "oppo a60": { os: "android", hz: 90, gyro: "virtual", touchFactor: 0.96, label: "Oppo A60 (90Hz | Virtual Gyro)" },
  "oppo reno 11": { os: "android", hz: 120, gyro: "hardware", touchFactor: 1.02, label: "Oppo Reno 11 (120Hz | Full Gyro)" },
  "poco x6 pro": { os: "android", hz: 120, gyro: "hardware", touchFactor: 1.05, label: "POCO X6 Pro (120Hz | Full Gyro)" },
  "poco f6": { os: "android", hz: 120, gyro: "hardware", touchFactor: 1.06, label: "POCO F6 (120Hz | Full Gyro)" },
  "redmi note 13": { os: "android", hz: 120, gyro: "virtual", touchFactor: 0.97, label: "Redmi Note 13 (120Hz | Virtual Gyro)" },
  "infinix gt 20 pro": { os: "android", hz: 144, gyro: "hardware", touchFactor: 1.07, label: "Infinix GT 20 Pro (144Hz | Full Gyro)" },
  "samsung a55": { os: "android", hz: 120, gyro: "hardware", touchFactor: 1.03, label: "Samsung Galaxy A55 (120Hz | Full Gyro)" },
  "vivo v30": { os: "android", hz: 120, gyro: "hardware", touchFactor: 1.02, label: "Vivo V30 (120Hz | Full Gyro)" },
  "rog phone 8": { os: "android", hz: 165, gyro: "hardware", touchFactor: 1.10, label: "ASUS ROG Phone 8 (165Hz | Pro Gyro)" },
  "iphone 11": { os: "ios", hz: 60, gyro: "hardware", touchFactor: 1.04, label: "iPhone 11 (60Hz | iOS Precision Gyro)" },
  "iphone 13": { os: "ios", hz: 60, gyro: "hardware", touchFactor: 1.05, label: "iPhone 13 (60Hz | iOS Precision Gyro)" },
  "iphone 14 pro": { os: "ios", hz: 120, gyro: "hardware", touchFactor: 1.08, label: "iPhone 14 Pro (120Hz ProMotion | Full Gyro)" },
  "iphone 15 pro max": { os: "ios", hz: 120, gyro: "hardware", touchFactor: 1.10, label: "iPhone 15 Pro Max (120Hz ProMotion | Full Gyro)" },
  "ipad mini 6": { os: "ios", hz: 60, gyro: "hardware", touchFactor: 1.06, label: "iPad Mini 6 (60Hz | Wide Screen Gyro)" }
};

let currentOS = "android";
let detectedGyro = "hardware";
let detectedHz = 60;
let isProUnlocked = false;

// GANTI LINK INI DENGAN DIRECT LINK ADSTERRA / MONETAG ANDA
const MONETIZATION_DIRECT_LINK = "https://google.com";

document.addEventListener("DOMContentLoaded", () => {
  populateDeviceList();
  detectScreenSpecs();
  runRealTimeSensorCheck();
  setupEventListeners();
});

function populateDeviceList() {
  const datalist = document.getElementById("deviceList");
  Object.keys(DEVICE_DB).forEach(key => {
    const option = document.createElement("option");
    option.value = key.toUpperCase();
    datalist.appendChild(option);
  });
}

function detectScreenSpecs() {
  const width = window.screen.width;
  const height = window.screen.height;
  document.getElementById("detectedRes").textContent = `${width}x${height}`;

  let frames = 0;
  const start = performance.now();
  function countFrame(now) {
    frames++;
    if (now - start < 500) {
      requestAnimationFrame(countFrame);
    } else {
      const fps = Math.round(frames * 2);
      detectedHz = fps >= 130 ? 144 : fps >= 105 ? 120 : fps >= 75 ? 90 : 60;
      document.getElementById("detectedHz").textContent = `${detectedHz} Hz`;
    }
  }
  requestAnimationFrame(countFrame);
}

function runRealTimeSensorCheck() {
  const badge = document.getElementById("sensorBadge");
  const text = document.getElementById("sensorText");
  const modeDisplay = document.getElementById("detectedGyroMode");

  let eventCount = 0;
  const handler = (event) => {
    if (event.alpha !== null || event.beta !== null || event.gamma !== null) {
      eventCount++;
    }
  };

  window.addEventListener("deviceorientation", handler);

  setTimeout(() => {
    window.removeEventListener("deviceorientation", handler);
    if (eventCount > 3) {
      detectedGyro = "hardware";
      badge.className = "sensor-badge active";
      text.textContent = "Gyro Aktif";
      modeDisplay.textContent = "FULL GYRO";
    } else {
      detectedGyro = "none";
      badge.className = "sensor-badge nongyro";
      text.textContent = "Non-Gyro / Virtual";
      modeDisplay.textContent = "NON-GYRO";
    }
  }, 800);
}

function setupEventListeners() {
  document.querySelectorAll(".os-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".os-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentOS = btn.dataset.os;
    });
  });

  document.getElementById("deviceName").addEventListener("input", (e) => {
    const val = e.target.value.toLowerCase().trim();
    const specHint = document.getElementById("deviceSpecInfo");
    if (DEVICE_DB[val]) {
      const spec = DEVICE_DB[val];
      detectedHz = spec.hz;
      detectedGyro = spec.gyro === "hardware" ? "hardware" : "none";
      document.getElementById("detectedHz").textContent = `${spec.hz} Hz`;
      document.getElementById("detectedGyroMode").textContent = detectedGyro === "hardware" ? "FULL GYRO" : "NON-GYRO";
      specHint.textContent = `✔ Terdeteksi: ${spec.label}`;
    } else {
      specHint.textContent = "Menggunakan pembacaan sensor & Hz layar real-time.";
    }
  });

  document.getElementById("btnAutoDpi").addEventListener("click", () => {
    const estimatedDpi = Math.round(window.screen.width * (window.devicePixelRatio || 1) / 2.2);
    document.getElementById("inputDpi").value = estimatedDpi || 360;
  });

  document.getElementById("btnTestSensor").addEventListener("click", () => {
    if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
      DeviceOrientationEvent.requestPermission().then(res => {
        if (res === "granted") runRealTimeSensorCheck();
      });
    } else {
      runRealTimeSensorCheck();
    }
  });

  document.getElementById("btnCalculate").addEventListener("click", calculatePrecisionSensitivity);

  document.getElementById("btnUnlockPro").addEventListener("click", () => {
    window.open(MONETIZATION_DIRECT_LINK, "_blank");
    isProUnlocked = true;
    calculatePrecisionSensitivity();
  });

  document.getElementById("btnCopyAll").addEventListener("click", copyAllResults);
}

function calculatePrecisionSensitivity() {
  const dpi = parseFloat(document.getElementById("inputDpi").value) || 360;
  const deviceInput = document.getElementById("deviceName").value.toLowerCase().trim();
  const weapon = document.getElementById("weaponType").value;

  const dbSpec = DEVICE_DB[deviceInput];
  const hz = dbSpec ? dbSpec.hz : detectedHz;
  const touchFactor = dbSpec ? dbSpec.touchFactor : (currentOS === "ios" ? 1.05 : 1.0);
  const gyroMode = dbSpec ? (dbSpec.gyro === "hardware" ? "hardware" : "none") : detectedGyro;

  const dpiRatio = Math.pow(360 / dpi, 0.45);
  const hzFactor = hz >= 120 ? 1.04 : hz === 90 ? 1.0 : 0.96;
  const weaponMult = {
    all_ar: 1.0,
    heavy_ar: 1.08,
    dmr_sniper: 0.88,
    smg_close: 1.05
  }[weapon];

  const masterMult = dpiRatio * hzFactor * touchFactor * weaponMult;

  const baseCamera = { "TPP No Scope": 115, "FPP No Scope": 100, "Red Dot / Holo": 58, "2x Scope": 36, "3x Scope": 26, "4x Scope": 19, "6x Scope": 14, "8x Scope": 10 };
  const baseAds = { "TPP No Scope": 110, "FPP No Scope": 95, "Red Dot / Holo": 54, "2x Scope": 34, "3x Scope": 24, "4x Scope": 18, "6x Scope": 13, "8x Scope": 9 };
  const baseGyro = { "TPP No Scope": 310, "FPP No Scope": 290, "Red Dot / Holo": 300, "2x Scope": 260, "3x Scope": 210, "4x Scope": 165, "6x Scope": 95, "8x Scope": 65 };

  renderGrid("cameraGrid", baseCamera, masterMult, false);
  renderGrid("adsGrid", baseAds, masterMult, false);

  const lockBox = document.getElementById("gyroLockedOverlay");
  if (gyroMode === "hardware") {
    document.getElementById("gyroTableTitle").textContent = "FULL GYROSCOPE & ADS GYRO SENSITIVITY";
    renderGrid("gyroGrid", baseGyro, (hzFactor * touchFactor * weaponMult), !isProUnlocked);
    lockBox.classList.toggle("hidden", isProUnlocked);
  } else {
    document.getElementById("gyroTableTitle").textContent = "MODE NON-GYRO TERDETEKSI (GYRO DINONAKTIFKAN)";
    renderGrid("gyroGrid", baseGyro, 0, false);
    lockBox.classList.add("hidden");
  }

  document.getElementById("resultSummary").textContent = `${deviceInput.toUpperCase() || currentOS.toUpperCase()} | ${dpi} DPI | ${hz}Hz | ${gyroMode === "hardware" ? "FULL GYRO" : "NON-GYRO"}`;
  document.getElementById("resultSection").classList.remove("hidden");
  document.getElementById("resultSection").scrollIntoView({ behavior: "smooth" });
}

function renderGrid(elementId, baseObj, multiplier, lockHighScopes) {
  const container = document.getElementById(elementId);
  container.innerHTML = "";
  Object.entries(baseObj).forEach(([scope, val]) => {
    const isHighScope = scope.includes("4x") || scope.includes("6x") || scope.includes("8x");
    const finalVal = multiplier === 0 ? 0 : Math.min(400, Math.max(1, Math.round(val * multiplier)));
    const displayVal = (lockHighScopes && isHighScope) ? "🔒 VIP" : `${finalVal}%`;

    const div = document.createElement("div");
    div.className = "sensi-item";
    div.innerHTML = `<span>${scope}</span><strong>${displayVal}</strong>`;
    container.appendChild(div);
  });
}

function copyAllResults() {
  const summary = document.getElementById("resultSummary").textContent;
  let text = `=== SENSILABS PRO CONFIG ===\n${summary}\n\n`;
  document.querySelectorAll(".table-block").forEach(block => {
    text += `[${block.querySelector("h3").textContent}]\n`;
    block.querySelectorAll(".sensi-item").forEach(item => {
      text += `- ${item.children[0].textContent}: ${item.children[1].textContent}\n`;
    });
    text += "\n";
  });
  navigator.clipboard.writeText(text).then(() => {
    alert("Seluruh pengaturan sensitivitas SensiLabs berhasil disalin!");
  });
}