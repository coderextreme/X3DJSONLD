import fs from 'node:fs/promises';
import path from 'node:path';
import { NodeIO, BufferUtils } from '@gltf-transform/core';

const [,, inputPath, outputPath] = process.argv;

if (!inputPath || !outputPath) {
  console.error('Usage: node convert-audio-ext.mjs <input.glb|gltf> <output.glb|gltf>');
  process.exit(1);
}

const io = new NodeIO();

// Read into a raw JSONDocument so custom extensions and binary resources are preserved intact
const jsonDoc = await io.readAsJSON(inputPath);
const { json, resources } = jsonDoc;

const OLD_EXT = 'MSFT_audio_emitter';
const NEW_EXT = 'KHR_audio_emitter';

// 1. Update extensionsUsed and extensionsRequired arrays
if (Array.isArray(json.extensionsUsed)) {
  const idx = json.extensionsUsed.indexOf(OLD_EXT);
  if (idx !== -1) json.extensionsUsed[idx] = NEW_EXT;
}

if (Array.isArray(json.extensionsRequired)) {
  const idx = json.extensionsRequired.indexOf(OLD_EXT);
  if (idx !== -1) json.extensionsRequired[idx] = NEW_EXT;
}

// 2. Migrate top-level extension definitions (clips, sources, emitters)
if (json.extensions?.[OLD_EXT]) {
  const msftRoot = json.extensions[OLD_EXT];
  const khrRoot = structuredClone(msftRoot);

  if (Array.isArray(msftRoot.clips) && !khrRoot.audio) {
    khrRoot.audio = msftRoot.clips.map((clip, index) => {
      const audioEntry = { name: clip.name ?? `audio_${index}` };
      if (clip.uri !== undefined) audioEntry.uri = clip.uri;
      if (clip.bufferView !== undefined) audioEntry.bufferView = clip.bufferView;
      if (clip.mimeType !== undefined) audioEntry.mimeType = clip.mimeType;
      return audioEntry;
    });

    khrRoot.sources = msftRoot.clips.map((clip, index) => ({
      name: clip.name ?? `source_${index}`,
      audio: index,
      loop: clip.loop ?? false,
      autoPlay: clip.autoPlay ?? false,
      gain: clip.volume ?? 1.0,
    }));

    delete khrRoot.clips;
  }

  // Remap emitter properties from MSFT schema to KHR schema
  if (Array.isArray(khrRoot.emitters)) {
    khrRoot.emitters = khrRoot.emitters.map((emitter) => {
      const updated = {
        name: emitter.name,
        type: emitter.type ?? 'positional',
        gain: emitter.volume ?? 1.0,
        sources: emitter.clips ?? emitter.sources ?? [],
      };

      if (updated.type === 'positional') {
        updated.positional = {
          coneInnerAngle: emitter.coneInnerAngle ?? 360,
          coneOuterAngle: emitter.coneOuterAngle ?? 360,
          coneOuterGain: emitter.coneOuterGain ?? 0.0,
          distanceModel: emitter.distanceModel ?? 'inverse',
          maxDistance: emitter.maxDistance ?? 10000,
          refDistance: emitter.refDistance ?? 1.0,
          rolloffFactor: emitter.rolloffFactor ?? 1.0,
        };
      }

      return updated;
    });
  }

  json.extensions[NEW_EXT] = khrRoot;
  delete json.extensions[OLD_EXT];
}

// 3. Migrate node-level emitter references
if (Array.isArray(json.nodes)) {
  for (const node of json.nodes) {
    if (node.extensions?.[OLD_EXT]) {
      node.extensions[NEW_EXT] = node.extensions[OLD_EXT];
      delete node.extensions[OLD_EXT];
    }
  }
}

// 4. Write out the updated GLB or glTF directly from JSONDocument
if (outputPath.toLowerCase().endsWith('.glb')) {
  const pad4 = (buf, padByte) => {
    const rem = buf.byteLength % 4;
    if (rem === 0) return buf;
    return Buffer.concat([buf, Buffer.alloc(4 - rem, padByte)]);
  };

  // Encode and 4-byte align JSON chunk with spaces (0x20)
  const jsonBuf = pad4(Buffer.from(JSON.stringify(json), 'utf8'), 0x20);
  const jsonChunkHeader = Buffer.alloc(8);
  jsonChunkHeader.writeUInt32LE(jsonBuf.byteLength, 0);
  jsonChunkHeader.writeUInt32LE(0x4E4F534A, 4); // 'JSON'

  // Locate the embedded GLB binary buffer
  const binKey = json.buffers?.[0]?.uri ?? '@glb.bin';
  const rawBin = resources[binKey] ?? Object.values(resources)[0];

  const parts = [jsonChunkHeader, jsonBuf];

  if (rawBin && rawBin.byteLength > 0) {
    if (json.buffers?.[0]) delete json.buffers[0].uri; // GLB internal buffer has no URI
    // Ensure we create a proper view over rawBin's exact byteOffset and byteLength
    const binView = Buffer.from(rawBin.buffer, rawBin.byteOffset, rawBin.byteLength);
    const binBuf = pad4(binView, 0x00);

    const binChunkHeader = Buffer.alloc(8);
    binChunkHeader.writeUInt32LE(binBuf.byteLength, 0);
    binChunkHeader.writeUInt32LE(0x004E4942, 4); // 'BIN\0'
    parts.push(binChunkHeader, binBuf);
  }

  const totalByteLength = 12 + parts.reduce((sum, p) => sum + p.byteLength, 0);
  const glbHeader = Buffer.alloc(12);
  glbHeader.writeUInt32LE(0x46546C67, 0); // 'glTF'
  glbHeader.writeUInt32LE(2, 4);          // version 2
  glbHeader.writeUInt32LE(totalByteLength, 8);

  const glbBuffer = Buffer.concat([glbHeader, ...parts]);
  await fs.writeFile(outputPath, glbBuffer);
  console.log(`Wrote ${glbBuffer.byteLength} bytes to ${outputPath}`);
}

console.log(`Converted ${OLD_EXT} -> ${NEW_EXT} and saved to ${outputPath}`);
