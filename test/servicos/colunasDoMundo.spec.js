import { it, expect, vi } from 'vitest'
import { createNoiseContext, generateChunkData } from '../../src/servicos/worldgen.js'
import { createHash } from 'node:crypto'

it('reutiliza colunas sem compartilhar buffers editáveis ou transferíveis', () => {
  const nz = createNoiseContext(3)
  const ler = vi.spyOn(nz.cont, 'noise2')
  const primeira = generateChunkData(nz, -1, 0)
  const custo = ler.mock.calls.length
  ler.mockClear()
  const altura = primeira.heights.slice()
  primeira.heights.fill(0)
  structuredClone(primeira.biomes, { transfer: [primeira.biomes.buffer] })
  const segunda = generateChunkData(nz, -1, 0)
  expect(ler.mock.calls.length).toBeLessThan(custo)
  expect(segunda.heights).toEqual(altura)
  expect(segunda.biomes.length).toBe(altura.length)
  expect(segunda.blocks).toEqual(primeira.blocks)
})

it('mantém os mesmos blocos, alturas e biomas da revisão 08d4f7c', () => {
  const nz = createNoiseContext(42)
  const hash = createHash('sha256')
  for (let i = -5; i <= 5; i++) {
    const { blocks, heights, biomes } = generateChunkData(nz, i, i % 2 ? i * 7 : 0)
    hash.update(blocks).update(heights).update(biomes)
  }
  expect(hash.digest('hex')).toBe(
    'f818ffd9a41c463bff4a4f195f6b6ec69b56a508c655110531b7225451b57625',
  )
})
