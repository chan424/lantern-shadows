const canvas = document.getElementById("labCanvas");
const ctx = canvas.getContext("2d");

const lightX = document.getElementById("lightX");
const lightY = document.getElementById("lightY");
const objHeight = document.getElementById("objHeight");
const objX = document.getElementById("objX");
const wallX = document.getElementById("wallX");

const lightXVal = document.getElementById("lightXVal");
const lightYVal = document.getElementById("lightYVal");
const objHeightVal = document.getElementById("objHeightVal");
const objXVal = document.getElementById("objXVal");
const wallXVal = document.getElementById("wallXVal");

const shadowLen = document.getElementById("shadowLen");
const distWall = document.getElementById("distWall");
const distLamp = document.getElementById("distLamp");
const note = document.getElementById("note");
const resetBtn = document.getElementById("resetBtn");

const STORAGE_KEY = "lantern-shadows-settings";

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const s = JSON.parse(raw);
    if (s.lightX != null) lightX.value = s.lightX;
    if (s.lightY != null) lightY.value = s.lightY;
    if (s.objHeight != null) objHeight.value = s.objHeight;
    if (s.objX != null) objX.value = s.objX;
    if (s.wallX != null) wallX.value = s.wallX;
  } catch (e) {
    /* ignore */
  }
}

function saveSettings() {
  const s = {
    lightX: Number(lightX.value),
    lightY: Number(lightY.value),
    objHeight: Number(objHeight.value),
    objX: Number(objX.value),
    wallX: Number(wallX.value),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
}

function updateLabels() {
  lightXVal.textContent = lightX.value;
  lightYVal.textContent = lightY.value;
  objHeightVal.textContent = objHeight.value;
  objXVal.textContent = objX.value;
  wallXVal.textContent = wallX.value;
}

function draw() {
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const lx = Number(lightX.value);
  const ly = Number(lightY.value);
  const oh = Number(objHeight.value);
  const ox = Number(objX.value);
  const wx = Number(wallX.value);

  // Ground line
  ctx.strokeStyle = "#a8a29e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(20, h - 40);
  ctx.lineTo(w - 20, h - 40);
  ctx.stroke();

  // Wall
  ctx.fillStyle = "#e7e5e4";
  ctx.fillRect(wx, 30, 12, h - 70);
  ctx.strokeStyle = "#a8a29e";
  ctx.strokeRect(wx, 30, 12, h - 70);

  // Object (simple block standing on ground)
  const ground = h - 40;
  const objTop = ground - oh;
  ctx.fillStyle = "#44403c";
  ctx.fillRect(ox - 12, objTop, 24, oh);
  ctx.strokeStyle = "#292524";
  ctx.strokeRect(ox - 12, objTop, 24, oh);

  // Lamp
  ctx.fillStyle = "#fbbf24";
  ctx.beginPath();
  ctx.arc(lx, ly, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#b45309";
  ctx.lineWidth = 2;
  ctx.stroke();
  // lamp stand suggestion
  ctx.strokeStyle = "#78716c";
  ctx.beginPath();
  ctx.moveTo(lx, ly + 10);
  ctx.lineTo(lx, ground);
  ctx.stroke();

  // Rays and shadow calculation
  // Light at (lx, ly), object from (ox-12 to ox+12, objTop to ground)
  // Approximate using top and bottom of object for shadow on wall
  const wallLeft = wx;

  // Project top of object onto wall
  const topDx = wallLeft - ox;
  const topDy = (objTop - ly);
  const topScale = topDx / (ox - lx);
  const topYOnWall = ly + topDy * topScale;

  // Project bottom (ground contact) — bottom projects near ground
  const botScale = topDx / (ox - lx);
  const botYOnWall = ly + (ground - ly) * botScale;

  // Shadow is the region between the projected top and the ground on the wall
  // For a simple vertical object, shadow height on wall ≈ projected top to ground
  let shadowTop = Math.max(30, Math.min(topYOnWall, botYOnWall));
  let shadowBottom = Math.min(ground, Math.max(topYOnWall, botYOnWall));
  if (shadowTop > shadowBottom) {
    const tmp = shadowTop;
    shadowTop = shadowBottom;
    shadowBottom = tmp;
  }
  // Clamp
  shadowTop = Math.max(30, shadowTop);
  shadowBottom = Math.min(ground, shadowBottom);

  const shadowLength = Math.max(0, shadowBottom - shadowTop);

  // Draw light rays
  ctx.strokeStyle = "rgba(251, 191, 36, 0.45)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(lx, ly);
  ctx.lineTo(ox, objTop);
  ctx.moveTo(lx, ly);
  ctx.lineTo(ox, ground);
  ctx.stroke();

  // Extended rays to wall
  ctx.strokeStyle = "rgba(251, 191, 36, 0.25)";
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(ox, objTop);
  ctx.lineTo(wallLeft, topYOnWall);
  ctx.moveTo(ox, ground);
  ctx.lineTo(wallLeft, botYOnWall);
  ctx.stroke();
  ctx.setLineDash([]);

  // Shadow on wall
  if (shadowLength > 2) {
    ctx.fillStyle = "rgba(28, 25, 23, 0.55)";
    ctx.fillRect(wallLeft, shadowTop, 12, shadowLength);
  }

  // Labels
  ctx.fillStyle = "#57534e";
  ctx.font = "12px system-ui";
  ctx.fillText("lamp", lx - 14, ly - 16);
  ctx.fillText("object", ox - 18, objTop - 8);
  ctx.fillText("wall", wx - 6, 22);

  // Update readouts
  const objToWall = Math.abs(wallLeft - ox);
  const lampToObj = Math.hypot(ox - lx, (objTop + oh / 2) - ly);
  shadowLen.textContent = Math.round(shadowLength);
  distWall.textContent = Math.round(objToWall);
  distLamp.textContent = Math.round(lampToObj);

  // Note
  if (lx >= ox - 20) {
    note.textContent = "Place the lamp to the left of the object so a shadow falls on the wall.";
  } else if (shadowLength < 10) {
    note.textContent = "Shadow is small. Raise the lamp or move the object farther from the wall.";
  } else {
    note.textContent = "Closer lamp or taller object makes a longer shadow on the wall.";
  }

  updateLabels();
  saveSettings();
}

function reset() {
  lightX.value = 80;
  lightY.value = 70;
  objHeight.value = 100;
  objX.value = 320;
  wallX.value = 520;
  draw();
}

["input", "change"].forEach((ev) => {
  [lightX, lightY, objHeight, objX, wallX].forEach((el) => {
    el.addEventListener(ev, draw);
  });
});

resetBtn.addEventListener("click", reset);

loadSettings();
draw();