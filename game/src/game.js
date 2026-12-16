import { SCENES, makeDifferences, seededRandom } from './scenes.js';

const left = document.querySelector('#leftBoard');
const right = document.querySelector('#rightBoard');
const sceneName = document.querySelector('#sceneName');
const foundCount = document.querySelector('#foundCount');
const remainingCount = document.querySelector('#remainingCount');
const timerText = document.querySelector('#timer');
const scoreText = document.querySelector('#score');
const message = document.querySelector('#message');

let sceneIndex = 0;
let differences = [];
let found = new Set();
let score = 0;
let seconds = 180;
let hintId = -1;
let hintUntil = 0;
let lastTick = performance.now();

function circle(ctx, x, y, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function roundedRect(ctx, x, y, w, h, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function drawBackdrop(ctx, scene) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 420);
  gradient.addColorStop(0, scene.sky);
  gradient.addColorStop(0.68, scene.far);
  gradient.addColorStop(0.69, scene.ground);
  gradient.addColorStop(1, scene.ground);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 560, 420);
  circle(ctx, 472, 64, 34, scene.accent);
  circle(ctx, 472, 64, 48, 'rgba(255,255,255,0.18)');
  const random = seededRandom(scene.seed);
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  for (let i = 0; i < 7; i += 1) {
    const x = 35 + random() * 470;
    const y = 28 + random() * 82;
    ctx.beginPath();
    ctx.ellipse(x, y, 34 + random() * 28, 13 + random() * 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = scene.far;
  ctx.beginPath();
  ctx.moveTo(0, 292);
  for (let x = 0; x <= 560; x += 70) ctx.lineTo(x, 238 + ((x / 70 + scene.seed) % 3) * 24);
  ctx.lineTo(560, 292);
  ctx.closePath();
  ctx.fill();
}

function drawMotif(ctx, scene, x, y, scale, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = colour;
  ctx.strokeStyle = colour;
  ctx.lineWidth = 5;
  if (scene.motif === 'boats' || scene.motif === 'fish') {
    ctx.beginPath(); ctx.moveTo(-28, 12); ctx.lineTo(30, 12); ctx.lineTo(18, 28); ctx.lineTo(-18, 28); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(0, -30); ctx.lineTo(24, 8); ctx.closePath(); ctx.fill();
  } else if (scene.motif === 'trees' || scene.motif === 'cactus') {
    ctx.fillRect(-4, 0, 8, 34); circle(ctx, 0, -12, 24, colour); circle(ctx, -18, 2, 16, colour); circle(ctx, 18, 2, 16, colour);
  } else if (scene.motif === 'lamps' || scene.motif === 'windows') {
    roundedRect(ctx, -20, -28, 40, 56, 8, colour);
    ctx.fillStyle = '#fff3b0'; ctx.fillRect(-12, -18, 9, 13); ctx.fillRect(4, -18, 9, 13); ctx.fillRect(-12, 4, 9, 13); ctx.fillRect(4, 4, 9, 13);
  } else if (scene.motif === 'train') {
    roundedRect(ctx, -34, -16, 68, 34, 7, colour);
    circle(ctx, -20, 24, 8, '#222'); circle(ctx, 20, 24, 8, '#222');
    ctx.fillStyle = '#fff'; ctx.fillRect(-26, -9, 13, 12); ctx.fillRect(-6, -9, 13, 12); ctx.fillRect(14, -9, 13, 12);
  } else {
    circle(ctx, 0, 0, 24, colour);
    ctx.fillStyle = '#fff'; ctx.fillRect(-24, -5, 48, 9);
    circle(ctx, -10, -14, 5, '#fff'); circle(ctx, 12, 13, 5, '#fff');
  }
  ctx.restore();
}

function drawScene(canvas, changed) {
  const scene = SCENES[sceneIndex];
  const ctx = canvas.getContext('2d');
  drawBackdrop(ctx, scene);
  const random = seededRandom(scene.seed * 13);
  for (let i = 0; i < 28; i += 1) {
    const x = 28 + random() * 505;
    const y = 118 + random() * 265;
    const scale = 0.45 + random() * 0.65;
    const colour = `hsl(${Math.floor(random() * 360)} 68% 55%)`;
    drawMotif(ctx, scene, x, y, scale, colour);
  }
  for (const diff of differences) {
    const base = `hsl(${diff.hue} 78% 52%)`;
    if (!changed) {
      drawMotif(ctx, scene, diff.x, diff.y, 0.82, base);
    } else if (diff.kind === 'missing') {
      circle(ctx, diff.x, diff.y, 7, 'rgba(255,255,255,0.55)');
    } else if (diff.kind === 'extra') {
      drawMotif(ctx, scene, diff.x, diff.y, 0.82, base);
      circle(ctx, diff.x + 25, diff.y - 24, 11, '#ffffff');
    } else if (diff.kind === 'moved') {
      drawMotif(ctx, scene, diff.x + 24, diff.y - 14, 0.82, base);
    } else if (diff.kind === 'size') {
      drawMotif(ctx, scene, diff.x, diff.y, 1.22, base);
    } else if (diff.kind === 'stripe') {
      drawMotif(ctx, scene, diff.x, diff.y, 0.82, base);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(diff.x - 27, diff.y - 4, 54, 8);
    } else {
      drawMotif(ctx, scene, diff.x, diff.y, 0.82, `hsl(${(diff.hue + 145) % 360} 82% 50%)`);
    }
    if (found.has(diff.id)) {
      ctx.strokeStyle = '#06d6a0'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(diff.x, diff.y, 39, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#06d6a0'; circle(ctx, diff.x + 30, diff.y - 31, 13, '#06d6a0');
      ctx.fillStyle = '#073b2c'; ctx.font = 'bold 17px Arial'; ctx.fillText('✓', diff.x + 24, diff.y - 25);
    }
    if (changed && diff.id === hintId && performance.now() < hintUntil) {
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 5; ctx.setLineDash([9, 7]);
      ctx.beginPath(); ctx.arc(diff.x, diff.y, 48 + Math.sin(performance.now() / 130) * 5, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  ctx.fillStyle = 'rgba(10,18,32,0.78)';
  roundedRect(ctx, 16, 16, 238, 42, 21, 'rgba(10,18,32,0.78)');
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 20px Arial';
  ctx.fillText(`${scene.name} · ${12 - found.size} left`, 32, 44);
}

function render() {
  drawScene(left, false);
  drawScene(right, true);
  sceneName.textContent = `Scene ${sceneIndex + 1} of 8 — ${SCENES[sceneIndex].name}`;
  foundCount.textContent = `Found ${found.size}`;
  remainingCount.textContent = `${12 - found.size} left`;
  scoreText.textContent = `Score ${score}`;
  timerText.textContent = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

function startScene(index) {
  sceneIndex = (index + SCENES.length) % SCENES.length;
  differences = makeDifferences(sceneIndex);
  found = new Set();
  seconds = 180;
  hintId = -1;
  message.textContent = 'Find every change before the clock runs out.';
  render();
}

function canvasPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * canvas.width / rect.width,
    y: (event.clientY - rect.top) * canvas.height / rect.height,
  };
}

function guess(event) {
  const point = canvasPoint(event, event.currentTarget);
  const hit = differences.find((diff) => !found.has(diff.id) && Math.hypot(point.x - diff.x, point.y - diff.y) <= 44);
  if (hit) {
    found.add(hit.id);
    score += 100 + Math.max(0, seconds);
    message.textContent = found.size === 12 ? 'Scene complete. Press N for the next twin window.' : `Found one — ${12 - found.size} still hiding.`;
  } else {
    seconds = Math.max(0, seconds - 5);
    score = Math.max(0, score - 25);
    message.textContent = 'Not there. Five seconds gone.';
  }
  render();
}

function hint() {
  const remaining = differences.filter((diff) => !found.has(diff.id));
  if (!remaining.length) return;
  hintId = remaining[0].id;
  hintUntil = performance.now() + 2600;
  score = Math.max(0, score - 40);
  message.textContent = 'The dashed ring is watching one difference.';
  render();
}

left.addEventListener('click', guess);
right.addEventListener('click', guess);
document.querySelector('#hintButton').addEventListener('click', hint);
document.querySelector('#nextButton').addEventListener('click', () => startScene(sceneIndex + 1));
document.querySelector('#restartButton').addEventListener('click', () => startScene(sceneIndex));
window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') hint();
  if (key === 'n') startScene(sceneIndex + 1);
  if (key === 'r') startScene(sceneIndex);
});

function tick(now) {
  if (now - lastTick >= 1000) {
    lastTick = now;
    if (seconds > 0 && found.size < 12) seconds -= 1;
    if (seconds === 0) message.textContent = 'Time. Restart this scene or move to the next.';
    render();
  }
  if (hintId >= 0 && now < hintUntil) render();
  requestAnimationFrame(tick);
}

document.title = 'Twin Windows — 8 scenes, 96 differences';
const params = new URLSearchParams(location.search);
startScene(Number(params.get('scene') || 0));
const demoFound = Math.min(11, Math.max(0, Number(params.get('found') || 0)));
for (let i = 0; i < demoFound; i += 1) found.add(i);
score = demoFound * 180;
render();
requestAnimationFrame(tick);
