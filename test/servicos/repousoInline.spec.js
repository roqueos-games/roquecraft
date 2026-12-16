import { expect, it, vi } from 'vitest'
import { createWorldClient } from '../../src/servicos/worldClient.js'
import { createPipeline } from '../../src/servicos/chunkPipeline.js'

vi.mock('../../src/servicos/chunkPipeline.js', () => ({ createPipeline: vi.fn() }))

it('dorme sem fila e acorda uma vez por lote, movimento, distância ou troca de mundo', () => {
  vi.useFakeTimers()
  const tick = vi.fn().mockReturnValueOnce(true).mockReturnValue(false)
  createPipeline.mockReturnValue({
    tick,
    setCenter: vi.fn(),
    edit: vi.fn(),
    editBatch: vi.fn(),
    reset: vi.fn(),
    setDistance: vi.fn(),
  })
  const cliente = createWorldClient({ forceInline: true })
  try {
    cliente.start()
    vi.advanceTimersByTime(1000)
    expect(tick).toHaveBeenCalledTimes(2)
    for (const agir of [
      () => cliente.setPlayerPosition(32, 70, 0),
      () => cliente.setRenderDistance(4),
      () => cliente.reset(33),
      () => cliente.editBatch([{ x: 3, y: 35, z: 4, id: 2 }]),
    ]) {
      const n = tick.mock.calls.length
      agir()
      vi.advanceTimersByTime(1000)
      expect(tick).toHaveBeenCalledTimes(n + 1)
    }
    cliente.setRenderDistance(5)
    cliente.setRenderDistance(6)
    expect(vi.getTimerCount()).toBe(1)
  } finally {
    cliente.dispose()
    vi.useRealTimers()
  }
})
