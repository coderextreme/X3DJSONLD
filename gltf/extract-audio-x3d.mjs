import fs from 'node:fs/promises';
import path from 'node:path';
import { NodeIO } from '@gltf-transform/core';

const [,, inputPath, outputX3dPath = 'scene.x3d'] = process.argv;

if (!inputPath) {
  console.error('Usage: node extract-audio-x3d.mjs <input.glb|gltf> [output.x3d]');
  process.exit(1);
}

const outDir = path.dirname(path.resolve(outputX3dPath));
const io = new NodeIO();
const jsonDoc = await io.readAsJSON(inputPath);
const { json, resources } = jsonDoc;

const msftExt = json.extensions?.MSFT_audio_emitter;
const khrExt = json.extensions?.KHR_audio_emitter;

if (!msftExt && !khrExt) {
  console.error('No MSFT_audio_emitter or KHR_audio_emitter extension found.');
  process.exit(1);
}

// Helper: extract raw bytes from a glTF bufferView or external URI
async function getAudioBytes(entry) {
  if (entry.bufferView !== undefined) {
    const bv = json.bufferViews[entry.bufferView];
    const bufferDef = json.buffers[bv.buffer ?? 0];
    const bufferKey = bufferDef.uri ?? '@glb.bin';
    const rawBuffer = resources[bufferKey];
    const byteOffset = bv.byteOffset ?? 0;
    return rawBuffer.subarray(byteOffset, byteOffset + bv.byteLength);
  }
  if (entry.uri) {
    if (entry.uri.startsWith('data:')) {
      const base64 = entry.uri.split(',')[1];
      return Buffer.from(base64, 'base64');
    }
    const srcPath = path.resolve(path.dirname(inputPath), entry.uri);
    return await fs.readFile(srcPath);
  }
  return null;
}

function extFromMime(mime = '') {
  if (mime.includes('mpeg') || mime.includes('mp3')) return '.mp3';
  if (mime.includes('ogg')) return '.ogg';
  if (mime.includes('opus')) return '.opus';
  return '.wav';
}

// 1. Extract audio clips to files
const extractedFiles = [];
const rawEntries = msftExt ? (msftExt.clips ?? []) : (khrExt.audio ?? []);

for (let i = 0; i < rawEntries.length; i++) {
  const entry = rawEntries[i];
  const bytes = await getAudioBytes(entry);
  if (!bytes) continue;

  const fileExt = extFromMime(entry.mimeType);
  const safeName = (entry.name ?? `audio_${i}`).replace(/[^a-zA-Z0-9_-]/g, '_');
  const fileName = `${safeName}_${i}${fileExt}`;
  await fs.writeFile(path.join(outDir, fileName), bytes);

  const sourceMeta = msftExt
    ? entry
    : (khrExt.sources?.find((s) => s.audio === i) ?? {});

  extractedFiles[i] = {
    fileName,
    loop: sourceMeta.loop ?? false,
    autoPlay: sourceMeta.autoPlay ?? true,
    gain: sourceMeta.volume ?? sourceMeta.gain ?? 1.0,
  };
  console.log(`Extracted: ${fileName}`);
}

// 2. Compute simple world translations for nodes containing emitters
const parentMap = new Map();
(json.nodes ?? []).forEach((node, idx) => {
  (node.children ?? []).forEach((childIdx) => parentMap.set(childIdx, idx));
});

function getWorldTranslation(nodeIdx) {
  let [x, y, z] = [0, 0, 0];
  let curr = nodeIdx;
  while (curr !== undefined) {
    const n = json.nodes[curr];
    if (Array.isArray(n.translation)) {
      x += n.translation[0];
      y += n.translation[1];
      z += n.translation[2];
    } else if (Array.isArray(n.matrix) && n.matrix.length === 16) {
      x += n.matrix[12];
      y += n.matrix[13];
      z += n.matrix[14];
    }
    curr = parentMap.get(curr);
  }
  return [x, y, z];
}

// 3. Build X3D <Sound> nodes
const emitters = msftExt ? (msftExt.emitters ?? []) : (khrExt.emitters ?? []);
const soundNodesXml = [];

(json.nodes ?? []).forEach((node, nodeIdx) => {
  const nodeExt = node.extensions?.MSFT_audio_emitter ?? node.extensions?.KHR_audio_emitter;
  if (!nodeExt || nodeExt.emitter === undefined) return;

  const emitter = emitters[nodeExt.emitter];
  if (!emitter) return;

  const pos = getWorldTranslation(nodeIdx);
  const isGlobal = emitter.type === 'global';
  const refDist = emitter.positional?.refDistance ?? emitter.refDistance ?? 1;
  const maxDist = emitter.positional?.maxDistance ?? emitter.maxDistance ?? 100;
  const clipIndices = emitter.clips ?? emitter.sources ?? [];

  for (const idx of clipIndices) {
    // For KHR_audio_emitter, emitter.sources indexes into khrExt.sources -> audio
    const audioIdx = khrExt ? (khrExt.sources?.[idx]?.audio ?? idx) : idx;
    const clip = extractedFiles[audioIdx];
    if (!clip) continue;

    const intensity = Math.min(1, Math.max(0, (emitter.gain ?? emitter.volume ?? 1) * clip.gain));
    soundNodesXml.push(`    <Sound location="${pos.join(' ')}" intensity="${intensity}" spatialize="${!isGlobal}" minFront="${refDist}" minBack="${refDist}" maxFront="${maxDist}" maxBack="${maxDist}">
      <AudioClip url='"${clip.fileName}"' loop="${clip.loop}" startTime="${clip.autoPlay ? '1' : '0'}" />
    </Sound>`);
  }
});

// Fallback if emitters are defined at root without node attachments
if (soundNodesXml.length === 0 && extractedFiles.length > 0) {
  for (const clip of extractedFiles) {
    if (!clip) continue;
    soundNodesXml.push(`    <Sound spatialize="false">
      <AudioClip url='"${clip.fileName}"' loop="${clip.loop}" startTime="1" />
    </Sound>`);
  }
}

// 4. Write the X3D wrapper file
const glbRelPath = path.relative(outDir, path.resolve(inputPath)).replace(/\\/g, '/');
const x3dContent = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE X3D PUBLIC "ISO//Web3D//DTD X3D 4.0//EN" "https://web3d.org">
<X3D profile="Immersive" version="4.0">
  <Scene>
    <Inline url='"${glbRelPath}"' />
${soundNodesXml.join('\n')}
  </Scene>
</X3D>
`;

await fs.writeFile(outputX3dPath, x3dContent, 'utf8');
console.log(`Generated X3D wrapper: ${outputX3dPath}`);
