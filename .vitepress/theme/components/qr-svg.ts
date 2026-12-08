/**
 * Offline QR Code Model 2 SVG path encoder (zero external dependencies).
 * Algorithm adapted from Project Nayuki QR Code generator (MIT License):
 * https://www.nayuki.io/page/qr-code-generator-library
 */

const MIN_VERSION = 1
const MAX_VERSION = 40
const PENALTY_N1 = 3
const PENALTY_N2 = 3
const PENALTY_N3 = 40
const PENALTY_N4 = 10
const MODE_BYTE = 0x4
const BITS_TOO_LONG = 999999999

const ECC_CODEWORDS_PER_BLOCK: number[][] = [
  [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
  [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
]

const NUM_ERROR_CORRECTION_BLOCKS: number[][] = [
  [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
  [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
  [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
  [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81],
]

export interface QrSvgData {
  size: number
  viewBox: string
  path: string
}

export function encodeQrSvg(text: string, margin = 2): QrSvgData | null {
  const modules = encodeQrMatrix(text)
  if (modules.length === 0) return null
  const size = modules.length
  const total = size + margin * 2
  const parts: string[] = []
  for (let y = 0; y < size; y++) {
    let x = 0
    while (x < size) {
      if (!modules[y][x]) {
        x++
        continue
      }
      const start = x
      while (x < size && modules[y][x]) x++
      const width = x - start
      parts.push(`M${start + margin},${y + margin}h${width}v1h-${width}z`)
    }
  }
  return {
    size: total,
    viewBox: `0 0 ${total} ${total}`,
    path: parts.join(''),
  }
}

function encodeQrMatrix(text: string): boolean[][] {
  if (!text) return []
  let eclOrd = 1 // M
  const dataBytes = utf8Bytes(text)
  const numChars = dataBytes.length
  const segBits: number[] = []
  for (let i = 0; i < dataBytes.length; i++) {
    appendBits(dataBytes[i], 8, segBits)
  }

  let version = MIN_VERSION
  let dataUsedBits = 0
  while (true) {
    const ccbits = byteCharCountBits(version)
    dataUsedBits = numChars >= 1 << ccbits ? BITS_TOO_LONG : 4 + ccbits + segBits.length
    const capacityBits = getNumDataCodewords(version, eclOrd) * 8
    if (dataUsedBits <= capacityBits) break
    if (version >= MAX_VERSION) return []
    version++
  }

  for (const newEcl of [1, 2, 3]) {
    if (dataUsedBits <= getNumDataCodewords(version, newEcl) * 8) {
      eclOrd = newEcl
    }
  }
  const eclFormatBits = eclOrdinalToFormatBits(eclOrd)

  const bb: number[] = []
  appendBits(MODE_BYTE, 4, bb)
  appendBits(numChars, byteCharCountBits(version), bb)
  for (let i = 0; i < segBits.length; i++) bb.push(segBits[i])

  const dataCapacityBits = getNumDataCodewords(version, eclOrd) * 8
  appendBits(0, Math.min(4, dataCapacityBits - bb.length), bb)
  appendBits(0, (8 - (bb.length % 8)) % 8, bb)
  let padByte = 0xec
  while (bb.length < dataCapacityBits) {
    appendBits(padByte, 8, bb)
    padByte ^= 0xec ^ 0x11
  }

  const dataCodewords = new Array<number>(Math.floor(bb.length / 8)).fill(0)
  for (let i = 0; i < bb.length; i++) {
    dataCodewords[i >>> 3] |= bb[i] << (7 - (i & 7))
  }

  const size = version * 4 + 17
  const modules = newBoolGrid(size)
  const isFunction = newBoolGrid(size)
  drawFunctionPatterns(modules, isFunction, size, version, eclFormatBits)

  const allCodewords = addEccAndInterleave(dataCodewords, version, eclOrd)
  drawCodewords(modules, isFunction, size, allCodewords)

  let mask = 0
  let minPenalty = 1_000_000_000
  for (let m = 0; m < 8; m++) {
    applyMask(modules, isFunction, size, m)
    drawFormatBits(modules, isFunction, size, eclFormatBits, m)
    const penalty = getPenaltyScore(modules, size)
    if (penalty < minPenalty) {
      mask = m
      minPenalty = penalty
    }
    applyMask(modules, isFunction, size, m)
  }
  applyMask(modules, isFunction, size, mask)
  drawFormatBits(modules, isFunction, size, eclFormatBits, mask)
  return modules
}

function eclOrdinalToFormatBits(ordinal: number): number {
  if (ordinal === 0) return 1
  if (ordinal === 2) return 3
  if (ordinal === 3) return 2
  return 0
}

function appendBits(val: number, len: number, bb: number[]): void {
  for (let i = len - 1; i >= 0; i--) {
    bb.push((val >>> i) & 1)
  }
}

function getBit(x: number, i: number): boolean {
  return ((x >>> i) & 1) !== 0
}

function utf8Bytes(text: string): number[] {
  const out: number[] = []
  for (let i = 0; i < text.length; i++) {
    let cp = text.charCodeAt(i)
    if (cp >= 0xd800 && cp <= 0xdbff && i + 1 < text.length) {
      const lo = text.charCodeAt(i + 1)
      if (lo >= 0xdc00 && lo <= 0xdfff) {
        cp = 0x10000 + ((cp - 0xd800) << 10) + (lo - 0xdc00)
        i++
      }
    }
    if (cp <= 0x7f) {
      out.push(cp)
    } else if (cp <= 0x7ff) {
      out.push(0xc0 | (cp >> 6), 0x80 | (cp & 0x3f))
    } else if (cp <= 0xffff) {
      out.push(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f))
    } else {
      out.push(
        0xf0 | (cp >> 18),
        0x80 | ((cp >> 12) & 0x3f),
        0x80 | ((cp >> 6) & 0x3f),
        0x80 | (cp & 0x3f),
      )
    }
  }
  return out
}

function byteCharCountBits(ver: number): number {
  return Math.floor((ver + 7) / 17) === 0 ? 8 : 16
}

function getNumRawDataModules(ver: number): number {
  let result = (16 * ver + 128) * ver + 64
  if (ver >= 2) {
    const numAlign = Math.floor(ver / 7) + 2
    result -= (25 * numAlign - 10) * numAlign - 55
    if (ver >= 7) result -= 36
  }
  return result
}

function getNumDataCodewords(ver: number, eclOrd: number): number {
  return (
    Math.floor(getNumRawDataModules(ver) / 8) -
    ECC_CODEWORDS_PER_BLOCK[eclOrd][ver] * NUM_ERROR_CORRECTION_BLOCKS[eclOrd][ver]
  )
}

function rsMultiply(x: number, y: number): number {
  let z = 0
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d)
    z ^= ((y >>> i) & 1) * x
  }
  return z
}

function rsComputeDivisor(degree: number): number[] {
  const result = new Array<number>(degree).fill(0)
  result[degree - 1] = 1
  let root = 1
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < result.length; j++) {
      result[j] = rsMultiply(result[j], root)
      if (j + 1 < result.length) result[j] ^= result[j + 1]
    }
    root = rsMultiply(root, 0x02)
  }
  return result
}

function rsComputeRemainder(data: number[], divisor: number[]): number[] {
  const result = new Array<number>(divisor.length).fill(0)
  for (let di = 0; di < data.length; di++) {
    const factor = data[di] ^ result.shift()!
    result.push(0)
    for (let i = 0; i < divisor.length; i++) {
      result[i] ^= rsMultiply(divisor[i], factor)
    }
  }
  return result
}

function newBoolGrid(size: number): boolean[][] {
  return Array.from({ length: size }, () => new Array<boolean>(size).fill(false))
}

function setFunction(
  modules: boolean[][],
  isFunction: boolean[][],
  x: number,
  y: number,
  isDark: boolean,
): void {
  modules[y][x] = isDark
  isFunction[y][x] = true
}

function drawFinder(
  modules: boolean[][],
  isFunction: boolean[][],
  size: number,
  cx: number,
  cy: number,
): void {
  for (let dy = -4; dy <= 4; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      const dist = Math.max(Math.abs(dx), Math.abs(dy))
      const xx = cx + dx
      const yy = cy + dy
      if (xx >= 0 && xx < size && yy >= 0 && yy < size) {
        setFunction(modules, isFunction, xx, yy, dist !== 2 && dist !== 4)
      }
    }
  }
}

function drawAlignment(
  modules: boolean[][],
  isFunction: boolean[][],
  cx: number,
  cy: number,
): void {
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      setFunction(modules, isFunction, cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1)
    }
  }
}

function alignmentPositions(version: number, size: number): number[] {
  if (version === 1) return []
  const numAlign = Math.floor(version / 7) + 2
  const step =
    version === 32 ? 26 : Math.ceil((version * 4 + 4) / (numAlign * 2 - 2)) * 2
  const result = [6]
  const temp: number[] = []
  let pos = size - 7
  while (temp.length < numAlign - 1) {
    temp.push(pos)
    pos -= step
  }
  for (let i = temp.length - 1; i >= 0; i--) result.push(temp[i])
  return result
}

function drawFormatBits(
  modules: boolean[][],
  isFunction: boolean[][],
  size: number,
  eclFormatBits: number,
  mask: number,
): void {
  const data = (eclFormatBits << 3) | mask
  let rem = data
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537)
  const bits = ((data << 10) | rem) ^ 0x5412
  for (let i = 0; i <= 5; i++) setFunction(modules, isFunction, 8, i, getBit(bits, i))
  setFunction(modules, isFunction, 8, 7, getBit(bits, 6))
  setFunction(modules, isFunction, 8, 8, getBit(bits, 7))
  setFunction(modules, isFunction, 7, 8, getBit(bits, 8))
  for (let i = 9; i < 15; i++) setFunction(modules, isFunction, 14 - i, 8, getBit(bits, i))
  for (let i = 0; i < 8; i++) setFunction(modules, isFunction, size - 1 - i, 8, getBit(bits, i))
  for (let i = 8; i < 15; i++) setFunction(modules, isFunction, 8, size - 15 + i, getBit(bits, i))
  setFunction(modules, isFunction, 8, size - 8, true)
}

function drawVersion(
  modules: boolean[][],
  isFunction: boolean[][],
  size: number,
  version: number,
): void {
  if (version < 7) return
  let rem = version
  for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25)
  const bits = (version << 12) | rem
  for (let i = 0; i < 18; i++) {
    const color = getBit(bits, i)
    const a = size - 11 + (i % 3)
    const b = Math.floor(i / 3)
    setFunction(modules, isFunction, a, b, color)
    setFunction(modules, isFunction, b, a, color)
  }
}

function drawFunctionPatterns(
  modules: boolean[][],
  isFunction: boolean[][],
  size: number,
  version: number,
  eclFormatBits: number,
): void {
  for (let i = 0; i < size; i++) {
    setFunction(modules, isFunction, 6, i, i % 2 === 0)
    setFunction(modules, isFunction, i, 6, i % 2 === 0)
  }
  drawFinder(modules, isFunction, size, 3, 3)
  drawFinder(modules, isFunction, size, size - 4, 3)
  drawFinder(modules, isFunction, size, 3, size - 4)
  const alignPos = alignmentPositions(version, size)
  const numAlign = alignPos.length
  for (let i = 0; i < numAlign; i++) {
    for (let j = 0; j < numAlign; j++) {
      const skip =
        (i === 0 && j === 0) ||
        (i === 0 && j === numAlign - 1) ||
        (i === numAlign - 1 && j === 0)
      if (!skip) drawAlignment(modules, isFunction, alignPos[i], alignPos[j])
    }
  }
  drawFormatBits(modules, isFunction, size, eclFormatBits, 0)
  drawVersion(modules, isFunction, size, version)
}

function addEccAndInterleave(data: number[], version: number, eclOrd: number): number[] {
  const numBlocks = NUM_ERROR_CORRECTION_BLOCKS[eclOrd][version]
  const blockEccLen = ECC_CODEWORDS_PER_BLOCK[eclOrd][version]
  const rawCodewords = Math.floor(getNumRawDataModules(version) / 8)
  const numShortBlocks = numBlocks - (rawCodewords % numBlocks)
  const shortBlockLen = Math.floor(rawCodewords / numBlocks)
  const blocks: number[][] = []
  const rsDiv = rsComputeDivisor(blockEccLen)
  let k = 0
  for (let i = 0; i < numBlocks; i++) {
    const datLen = shortBlockLen - blockEccLen + (i < numShortBlocks ? 0 : 1)
    const dat = data.slice(k, k + datLen)
    k += datLen
    const ecc = rsComputeRemainder(dat, rsDiv)
    if (i < numShortBlocks) dat.push(0)
    blocks.push(dat.concat(ecc))
  }
  const result: number[] = []
  for (let i = 0; i < blocks[0].length; i++) {
    for (let j = 0; j < blocks.length; j++) {
      if (i !== shortBlockLen - blockEccLen || j >= numShortBlocks) {
        result.push(blocks[j][i])
      }
    }
  }
  return result
}

function drawCodewords(
  modules: boolean[][],
  isFunction: boolean[][],
  size: number,
  data: number[],
): void {
  let i = 0
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j
        const upward = ((right + 1) & 2) === 0
        const y = upward ? size - 1 - vert : vert
        if (!isFunction[y][x] && i < data.length * 8) {
          modules[y][x] = getBit(data[i >>> 3], 7 - (i & 7))
          i++
        }
      }
    }
  }
}

function applyMask(
  modules: boolean[][],
  isFunction: boolean[][],
  size: number,
  mask: number,
): void {
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let invert = false
      switch (mask) {
        case 0: invert = (x + y) % 2 === 0; break
        case 1: invert = y % 2 === 0; break
        case 2: invert = x % 3 === 0; break
        case 3: invert = (x + y) % 3 === 0; break
        case 4: invert = (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; break
        case 5: invert = ((x * y) % 2) + ((x * y) % 3) === 0; break
        case 6: invert = (((x * y) % 2) + ((x * y) % 3)) % 2 === 0; break
        case 7: invert = (((x + y) % 2) + ((x * y) % 3)) % 2 === 0; break
      }
      if (!isFunction[y][x] && invert) modules[y][x] = !modules[y][x]
    }
  }
}

function finderPenaltyAddHistory(runLen: number, runHistory: number[], size: number): void {
  let len = runLen
  if (runHistory[0] === 0) len += size
  runHistory.pop()
  runHistory.unshift(len)
}

function finderPenaltyCountPatterns(runHistory: number[]): number {
  const n = runHistory[1]
  const core =
    n > 0 &&
    runHistory[2] === n &&
    runHistory[3] === n * 3 &&
    runHistory[4] === n &&
    runHistory[5] === n
  let total = 0
  if (core && runHistory[0] >= n * 4 && runHistory[6] >= n) total++
  if (core && runHistory[6] >= n * 4 && runHistory[0] >= n) total++
  return total
}

function finderPenaltyTerminateAndCount(
  currentRunColor: boolean,
  oriLen: number,
  runHistory: number[],
  size: number,
): number {
  let len = oriLen
  if (currentRunColor) {
    finderPenaltyAddHistory(len, runHistory, size)
    len = 0
  }
  len += size
  finderPenaltyAddHistory(len, runHistory, size)
  return finderPenaltyCountPatterns(runHistory)
}

function getPenaltyScore(modules: boolean[][], size: number): number {
  let result = 0
  for (let y = 0; y < size; y++) {
    let runColor = false
    let runX = 0
    const runHistory = [0, 0, 0, 0, 0, 0, 0]
    for (let x = 0; x < size; x++) {
      if (modules[y][x] === runColor) {
        runX++
        if (runX === 5) result += PENALTY_N1
        else if (runX > 5) result++
      } else {
        finderPenaltyAddHistory(runX, runHistory, size)
        if (!runColor) result += finderPenaltyCountPatterns(runHistory) * PENALTY_N3
        runColor = modules[y][x]
        runX = 1
      }
    }
    result += finderPenaltyTerminateAndCount(runColor, runX, runHistory, size) * PENALTY_N3
  }
  for (let x = 0; x < size; x++) {
    let runColor = false
    let runY = 0
    const runHistory = [0, 0, 0, 0, 0, 0, 0]
    for (let y = 0; y < size; y++) {
      if (modules[y][x] === runColor) {
        runY++
        if (runY === 5) result += PENALTY_N1
        else if (runY > 5) result++
      } else {
        finderPenaltyAddHistory(runY, runHistory, size)
        if (!runColor) result += finderPenaltyCountPatterns(runHistory) * PENALTY_N3
        runColor = modules[y][x]
        runY = 1
      }
    }
    result += finderPenaltyTerminateAndCount(runColor, runY, runHistory, size) * PENALTY_N3
  }
  for (let y = 0; y < size - 1; y++) {
    for (let x = 0; x < size - 1; x++) {
      const color = modules[y][x]
      if (
        color === modules[y][x + 1] &&
        color === modules[y + 1][x] &&
        color === modules[y + 1][x + 1]
      ) {
        result += PENALTY_N2
      }
    }
  }
  let dark = 0
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (modules[y][x]) dark++
    }
  }
  const total = size * size
  const k = Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1
  return result + k * PENALTY_N4
}
