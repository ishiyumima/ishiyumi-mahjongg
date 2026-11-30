import { describe, expect, it } from 'vitest'
import { unzip } from './zip'

const enc = new TextEncoder()
const deflate = async (b: Uint8Array) => new Uint8Array(await new Response(new Blob([b as BlobPart]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer())

/** Builds a zip from stored (0) or deflated (8) entries; the reader does not check crc. */
async function makeZip(files: [string, string, 0 | 8][]): Promise<ArrayBuffer> {
  const parts: Uint8Array[] = [], central: Uint8Array[] = []
  let offset = 0
  for (const [name, text, method] of files) {
    const raw = enc.encode(text), data = method ? await deflate(raw) : raw, n = enc.encode(name)
    const lh = new DataView(new ArrayBuffer(30)); lh.setUint32(0, 0x04034b50, true); lh.setUint16(8, method, true); lh.setUint32(18, data.length, true); lh.setUint32(22, raw.length, true); lh.setUint16(26, n.length, true)
    const ch = new DataView(new ArrayBuffer(46)); ch.setUint32(0, 0x02014b50, true); ch.setUint16(10, method, true); ch.setUint32(20, data.length, true); ch.setUint32(24, raw.length, true); ch.setUint16(28, n.length, true); ch.setUint32(42, offset, true)
    parts.push(new Uint8Array(lh.buffer), n, data); central.push(new Uint8Array(ch.buffer), n); offset += 30 + n.length + data.length
  }
  const cdLen = central.reduce((a, c) => a + c.length, 0), end = new DataView(new ArrayBuffer(22))
  end.setUint32(0, 0x06054b50, true); end.setUint16(10, files.length, true); end.setUint32(12, cdLen, true); end.setUint32(16, offset, true)
  return await new Blob([...parts, ...central, new Uint8Array(end.buffer)] as BlobPart[]).arrayBuffer()
}

describe('unzip', () => {
  it('reads stored and deflated entries', async () => {
    const r = await unzip(await makeZip([['a.lay', 'hello', 0], ['dir/b.lay', 'world '.repeat(50), 8]]))
    expect(r.map((e) => e.name)).toEqual(['a.lay', 'dir/b.lay'])
    expect(new TextDecoder().decode(r[0].data)).toBe('hello')
    expect(new TextDecoder().decode(r[1].data)).toBe('world '.repeat(50))
  })
  it('rejects a file that is not a zip', async () => {
    await expect(unzip(new ArrayBuffer(40))).rejects.toThrow()
  })
})
