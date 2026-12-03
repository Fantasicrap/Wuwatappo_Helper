'use strict';

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const MAGIC = Buffer.from('WTDP0002', 'ascii');
const OP_COPY = 1;
const OP_LITERAL = 2;

// Rolling hash window and base anchor stride.
// Any unchanged block >= STRIDE + WIN bytes (576 B) is guaranteed to hit an anchor,
// then extends backward & forward to exact byte boundaries.
const WIN = 64;
const STRIDE = 512;
const MIN_MATCH = 64;
const MAX_OP_LEN = 0x40000000; // 1 GiB
const HASH_BITS = 20;
const HASH_SIZE = 1 << HASH_BITS;
const HASH_MASK = HASH_SIZE - 1;
const MAX_CHAIN = 8;

// Rolling polynomial hash (base 257, mod 2^32 using Math.imul)
const BASE = 257;
let BASE_POW = 1;
for (let i = 0; i < WIN - 1; i++) {
  BASE_POW = Math.imul(BASE_POW, BASE) | 0;
}

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest();
}

function windowHash(buf, offset) {
  let h = 0;
  const end = offset + WIN;
  for (let i = offset; i < end; i++) {
    h = (Math.imul(h, BASE) + buf[i]) | 0;
  }
  return h >>> 0;
}

function buildBaseIndex(base) {
  const numAnchors = base.length >= WIN ? Math.floor((base.length - WIN) / STRIDE) + 1 : 0;
  const head = new Int32Array(HASH_SIZE);
  head.fill(-1);
  const next = new Int32Array(numAnchors);
  const positions = new Int32Array(numAnchors);

  for (let idx = 0, pos = 0; idx < numAnchors; idx++, pos += STRIDE) {
    const h = windowHash(base, pos);
    const bucket = ((h ^ (h >>> 12)) & HASH_MASK) >>> 0;
    positions[idx] = pos;
    next[idx] = head[bucket];
    head[bucket] = idx;
  }
  return { head, next, positions };
}

function windowEquals(a, aOff, b, bOff) {
  for (let i = 0; i < WIN; i++) {
    if (a[aOff + i] !== b[bOff + i]) return false;
  }
  return true;
}

function extendForward(base, bStart, target, tStart) {
  const maxLen = Math.min(base.length - bStart, target.length - tStart);
  let len = 0;
  const CHUNK = 4096;
  while (len + CHUNK <= maxLen) {
    if (base.compare(target, tStart + len, tStart + len + CHUNK, bStart + len, bStart + len + CHUNK) !== 0) {
      break;
    }
    len += CHUNK;
  }
  while (len < maxLen && base[bStart + len] === target[tStart + len]) {
    len++;
  }
  return len;
}

function generateOps(base, target) {
  const ops = [];
  if (base.length < WIN || target.length < WIN) {
    if (target.length > 0) ops.push({ type: OP_LITERAL, start: 0, length: target.length });
    return ops;
  }

  const { head, next, positions } = buildBaseIndex(base);
  let litStart = 0;
  let t = 0;
  let h = windowHash(target, 0);
  let hashValid = true;
  const limit = target.length - WIN;

  while (t <= limit) {
    if (!hashValid) {
      h = windowHash(target, t);
      hashValid = true;
    }

    const bucket = ((h ^ (h >>> 12)) & HASH_MASK) >>> 0;
    let bestB = -1;
    let bestT = -1;
    let bestLen = 0;

    let idx = head[bucket];
    let steps = 0;
    while (idx !== -1 && steps < MAX_CHAIN) {
      const bPos = positions[idx];
      if (windowEquals(base, bPos, target, t)) {
        // Extend backward up to litStart
        let back = 0;
        const maxBack = Math.min(bPos, t - litStart);
        while (back < maxBack && base[bPos - 1 - back] === target[t - 1 - back]) {
          back++;
        }
        const mB = bPos - back;
        const mT = t - back;
        // Extend forward from t + WIN
        const fwd = WIN + extendForward(base, bPos + WIN, target, t + WIN);
        const totalLen = back + fwd;
        if (totalLen > bestLen) {
          bestLen = totalLen;
          bestB = mB;
          bestT = mT;
          // If we matched a large block (>= 64 KB), take it immediately
          if (bestLen >= 65536) break;
        }
      }
      idx = next[idx];
      steps++;
    }

    if (bestLen >= MIN_MATCH) {
      if (bestT > litStart) {
        pushLiteral(ops, litStart, bestT - litStart);
      }
      pushCopy(ops, bestB, bestLen);
      t = bestT + bestLen;
      litStart = t;
      hashValid = false;
    } else {
      if (t < limit) {
        const outByte = target[t];
        const inByte = target[t + WIN];
        h = (h - Math.imul(outByte, BASE_POW)) | 0;
        h = (Math.imul(h, BASE) + inByte) | 0;
        h = h >>> 0;
      }
      t++;
    }
  }

  if (litStart < target.length) {
    pushLiteral(ops, litStart, target.length - litStart);
  }
  return ops;
}

function pushLiteral(ops, start, length) {
  let off = start;
  let rem = length;
  while (rem > 0) {
    const chunk = Math.min(rem, MAX_OP_LEN);
    const prev = ops.length > 0 ? ops[ops.length - 1] : null;
    if (prev && prev.type === OP_LITERAL && prev.start + prev.length === off && prev.length + chunk <= MAX_OP_LEN) {
      prev.length += chunk;
    } else {
      ops.push({ type: OP_LITERAL, start: off, length: chunk });
    }
    off += chunk;
    rem -= chunk;
  }
}

function pushCopy(ops, baseOffset, length) {
  let off = baseOffset;
  let rem = length;
  while (rem > 0) {
    const chunk = Math.min(rem, MAX_OP_LEN);
    const prev = ops.length > 0 ? ops[ops.length - 1] : null;
    if (prev && prev.type === OP_COPY && prev.baseOffset + prev.length === off && prev.length + chunk <= MAX_OP_LEN) {
      prev.length += chunk;
    } else {
      ops.push({ type: OP_COPY, baseOffset: off, length: chunk });
    }
    off += chunk;
    rem -= chunk;
  }
}

function encodePatch(base, target) {
  const ops = generateOps(base, target);

  let rawBodySize = 0;
  let copiedBytes = 0;
  let literalBytes = 0;
  for (const op of ops) {
    if (op.type === OP_COPY) {
      rawBodySize += 1 + 8 + 4;
      copiedBytes += op.length;
    } else {
      rawBodySize += 1 + 4 + op.length;
      literalBytes += op.length;
    }
  }

  const rawBody = Buffer.allocUnsafe(rawBodySize);
  let pos = 0;
  for (const op of ops) {
    if (op.type === OP_COPY) {
      rawBody[pos++] = OP_COPY;
      rawBody.writeBigInt64LE(BigInt(op.baseOffset), pos);
      pos += 8;
      rawBody.writeInt32LE(op.length, pos);
      pos += 4;
    } else {
      rawBody[pos++] = OP_LITERAL;
      rawBody.writeInt32LE(op.length, pos);
      pos += 4;
      target.copy(rawBody, pos, op.start, op.start + op.length);
      pos += op.length;
    }
  }

  const compressedBody = zlib.deflateRawSync(rawBody, { level: zlib.constants.Z_BEST_COMPRESSION });

  const header = Buffer.alloc(92);
  MAGIC.copy(header, 0);
  header.writeBigInt64LE(BigInt(base.length), 8);
  sha256(base).copy(header, 16);
  header.writeBigInt64LE(BigInt(target.length), 48);
  sha256(target).copy(header, 56);
  header.writeInt32LE(ops.length, 88);

  const patch = Buffer.concat([header, compressedBody]);
  return {
    patch,
    opCount: ops.length,
    copiedBytes,
    literalBytes,
    rawBodySize,
    compressedBodySize: compressedBody.length,
  };
}

function verifyPatch(base, target, patch) {
  if (patch.length < 92 || !patch.subarray(0, 8).equals(MAGIC)) {
    throw new Error('Invalid WTDP0002 header');
  }
  const baseLen = Number(patch.readBigInt64LE(8));
  const baseHash = patch.subarray(16, 48);
  const targetLen = Number(patch.readBigInt64LE(48));
  const targetHash = patch.subarray(56, 88);
  const opCount = patch.readInt32LE(88);

  if (baseLen !== base.length || !sha256(base).equals(baseHash)) {
    throw new Error('Base verification mismatch');
  }

  const body = zlib.inflateRawSync(patch.subarray(92));
  const out = Buffer.allocUnsafe(targetLen);
  let bPos = 0;
  let outPos = 0;

  for (let i = 0; i < opCount; i++) {
    const tag = body[bPos++];
    if (tag === OP_COPY) {
      const baseOffset = Number(body.readBigInt64LE(bPos));
      bPos += 8;
      const len = body.readInt32LE(bPos);
      bPos += 4;
      base.copy(out, outPos, baseOffset, baseOffset + len);
      outPos += len;
    } else if (tag === OP_LITERAL) {
      const len = body.readInt32LE(bPos);
      bPos += 4;
      body.copy(out, outPos, bPos, bPos + len);
      bPos += len;
      outPos += len;
    } else {
      throw new Error('Unknown patch op: ' + tag);
    }
  }

  if (bPos !== body.length) throw new Error('Trailing bytes in compressed patch body');
  if (outPos !== targetLen) throw new Error('Reconstructed length mismatch');
  if (!sha256(out).equals(targetHash)) throw new Error('Reconstructed SHA-256 mismatch');
  if (!out.equals(target)) throw new Error('Reconstructed bytes differ from target');
}

function main() {
  const [, , basePath, targetPath, outputPath] = process.argv;
  if (!basePath || !targetPath || !outputPath) {
    console.error('Usage: node scripts/build-helper-patch.cjs <base-exe> <target-exe> <output.wtdelta>');
    process.exit(1);
  }

  const started = Date.now();
  const base = fs.readFileSync(basePath);
  const target = fs.readFileSync(targetPath);
  const result = encodePatch(base, target);
  verifyPatch(base, target, result.patch);

  fs.mkdirSync(path.dirname(path.resolve(outputPath)), { recursive: true });
  fs.writeFileSync(outputPath, result.patch);

  const patchSha256 = sha256(result.patch).toString('hex');
  const elapsedMs = Date.now() - started;
  console.log(JSON.stringify({
    format: 'WTDP0002',
    baseBytes: base.length,
    targetBytes: target.length,
    patchBytes: result.patch.length,
    ratio: Number((result.patch.length / target.length).toFixed(5)),
    savedBytes: target.length - result.patch.length,
    opCount: result.opCount,
    copiedBytes: result.copiedBytes,
    literalBytes: result.literalBytes,
    patchSha256,
    elapsedMs,
    outputPath: path.resolve(outputPath),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { encodePatch, verifyPatch };
