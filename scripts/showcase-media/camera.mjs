import { spawn } from 'node:child_process';
import { once } from 'node:events';
import sharp from 'sharp';

export const FILM = { width: 1920, height: 1200, fps: 30 };
const MOVE_SECONDS = 0.9;

const ease = value => (1 - Math.cos(Math.min(1, Math.max(0, value)) * Math.PI)) / 2;
const mix = (from, to, amount) => from + (to - from) * amount;

/** Camera state at a time, from cuts sorted by time: { at, x, y, zoom } in page fractions. */
export function cameraAt(cuts, time) {
  let state = cuts[0];
  for (const cut of cuts.slice(1)) {
    if (time < cut.at) break;
    const amount = ease((time - cut.at) / MOVE_SECONDS);
    state = { x: mix(state.x, cut.x, amount), y: mix(state.y, cut.y, amount), zoom: mix(state.zoom, cut.zoom, amount) };
  }
  return state;
}

function crop(state, source) {
  const width = Math.round(source.width / state.zoom);
  const height = Math.round(source.height / state.zoom);
  const clamp = (center, size, total) => Math.round(Math.min(total - size, Math.max(0, center * total - size / 2)));
  return { left: clamp(state.x, width, source.width), top: clamp(state.y, height, source.height), width, height };
}

export async function renderPoster(file, state, target) {
  const { width, height } = await sharp(file).metadata();
  await sharp(file).extract(crop(state, { width, height })).resize(FILM.width, FILM.height)
    .webp({ quality: 88, effort: 6 }).toFile(target);
}

/** Plays the shots at a constant rate through the camera, straight into ffmpeg. */
export async function renderFilm({ shots, cuts, target }) {
  const source = await sharp(shots[0].file).metadata();
  const starts = [];
  let total = 0;
  for (const shot of shots) {
    starts.push(total);
    total += shot.seconds;
  }
  const encoder = spawn('ffmpeg', [
    '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${FILM.width}x${FILM.height}`, '-r', String(FILM.fps), '-i', '-',
    '-an', '-c:v', 'libx264', '-threads', '4', '-preset', 'slow', '-crf', '23', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', target,
  ], { stdio: ['pipe', 'inherit', 'inherit'] });
  const closed = once(encoder, 'close');
  const count = Math.round(total * FILM.fps);
  let index = 0;
  let previous = null;
  const frame = position => {
    const time = position / FILM.fps;
    while (index < starts.length - 1 && starts[index + 1] <= time + 1e-6) index += 1;
    const area = crop(cameraAt(cuts, time), source);
    const key = `${index}:${Object.values(area)}`;
    if (previous?.key !== key) {
      previous = { key, pixels: sharp(shots[index].file).extract(area).resize(FILM.width, FILM.height).removeAlpha().raw().toBuffer() };
    }
    return previous.pixels;
  };
  for (let start = 0; start < count; start += 6) {
    const batch = Array.from({ length: Math.min(6, count - start) }, (_, offset) => frame(start + offset));
    for (const pixels of await Promise.all(batch)) {
      if (!encoder.stdin.write(pixels)) await once(encoder.stdin, 'drain');
    }
  }
  encoder.stdin.end();
  const [code] = await closed;
  if (code) throw new Error(`ffmpeg exited with ${code}`);
  return total;
}
