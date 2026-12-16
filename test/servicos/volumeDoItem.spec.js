import { expect, it, vi } from 'vitest'
import { volumeDoItem } from '../../src/servicos/render/volumeDoItem.js'

it('extruda só o contorno opaco, preserva o furo e mantém a base na mão', () => {
  const data = new Uint8ClampedArray(8 * 8 * 4)
  for (let y = 2; y <= 4; y++)
    for (let x = 1; x <= 3; x++) if (x !== 2 || y !== 3) data[(y * 8 + x) * 4 + 3] = 255
  const canvas = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    drawImage: vi.fn(),
    getImageData: () => ({ data }),
  })
  try {
    const geo = volumeDoItem({ naturalWidth: 8 })
    // Doze paredes externas, quatro internas e duas faces.
    expect(geo.index.count).toBe(18 * 6)
    const p = geo.getAttribute('position')
    expect(p.getX(0)).toBeCloseTo(-0.073)
    expect(p.getZ(0)).toBeGreaterThan(0)
    expect(p.getZ(2)).toBeLessThan(0)
    expect(geo.getAttribute('normal').getX(0)).toBeCloseTo(-1)
    const ys = Array.from({ length: 64 }, (_, i) => p.getY(i))
    expect(Math.min(...ys)).toBeLessThan(0)
    expect(Math.max(...ys)).toBeGreaterThan(0.11)
    geo.dispose()
  } finally {
    canvas.mockRestore()
  }
})
