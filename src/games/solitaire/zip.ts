/** Minimal zip reader (stored and deflate entries) for layout files; no dependency. */
const MAX_ENTRIES = 500, MAX_SIZE = 100_000 // layout files are ~3.4 kB; the cap guards against zip bombs

export async function unzip(buf: ArrayBuffer): Promise<{ name: string; data: Uint8Array }[]> {
  const v = new DataView(buf), bytes = new Uint8Array(buf)
  let e = v.byteLength - 22
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--
  if (e < 0) throw new Error('This is not a zip file.')
  const count = Math.min(v.getUint16(e + 10, true), MAX_ENTRIES)
  let p = v.getUint32(e + 16, true)
  const out: { name: string; data: Uint8Array }[] = []
  for (let i = 0; i < count && v.getUint32(p, true) === 0x02014b50; i++) {
    const method = v.getUint16(p + 10, true), csize = v.getUint32(p + 20, true), usize = v.getUint32(p + 24, true)
    const nlen = v.getUint16(p + 28, true), xlen = v.getUint16(p + 30, true), clen = v.getUint16(p + 32, true), local = v.getUint32(p + 42, true)
    const name = new TextDecoder().decode(bytes.subarray(p + 46, p + 46 + nlen))
    p += 46 + nlen + xlen + clen
    if (name.endsWith('/') || usize > MAX_SIZE || csize > MAX_SIZE) continue
    const start = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true)
    const raw = bytes.subarray(start, start + csize)
    if (method === 0) out.push({ name, data: raw })
    else if (method === 8) {
      const s = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
      out.push({ name, data: new Uint8Array(await new Response(s).arrayBuffer()) })
    }
  }
  return out
}
