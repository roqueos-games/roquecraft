import { describe, expect, it } from 'vitest'
import { createWorldClient } from '../../src/servicos/worldClient.js'
import { createChunk, topoOpacoDaColuna } from '../../src/servicos/chunkStore.js'
import { BLOCK_BY_KEY } from '../../src/servicos/blocks.js'
import { WORLD_HEIGHT } from '../../src/servicos/constants.js'

const pedra = BLOCK_BY_KEY.stone.id
const vidro = BLOCK_BY_KEY.glass.id

function cliente() {
  const mundo = createWorldClient()
  const coluna = createChunk(-1, 0)
  coluna.heights = coluna.height
  mundo.chunks.set('-1,0', coluna)
  return { mundo, coluna }
}

describe('topo opaco no cliente', () => {
  it('consulta o céu e edita sob o teto sem percorrer os blocos da coluna', () => {
    const { mundo, coluna } = cliente()
    mundo.edit(-1, 70, 0, pedra)
    let leituras = 0
    coluna.blocks = new Proxy(coluna.blocks, {
      get(alvo, chave) {
        leituras++
        return alvo[chave]
      },
    })
    expect(mundo.skyExposed(-0.1, 70, 0)).toBe(true)
    expect(mundo.skyExposed(-0.1, 69, 0)).toBe(false)
    mundo.edit(-1, 65, 0, pedra)
    expect(leituras).toBe(0)
  })

  it('preserva o arredondamento no limite do teto e considera o céu livre no chunk ausente', () => {
    const { mundo } = cliente()
    mundo.edit(-1, 70, 0, pedra)
    expect(mundo.skyExposed(-0.2, 69.1, 0)).toBe(true)
    expect(mundo.skyExposed(-0.2, 69, 0)).toBe(false)
    expect(mundo.skyExposed(-0.2, -3, 0)).toBe(false)
    expect(mundo.skyExposed(0, 69, 0)).toBe(true)
    expect(mundo.skyExposed(0, -3, 0)).toBe(true)
  })

  it('mantém o mesmo topo da varredura completa a cada edição, até nos extremos', () => {
    const { mundo, coluna } = cliente()
    for (const [y, id] of [
      [0, pedra],
      [70, pedra],
      [80, vidro],
      [70, vidro],
      [WORLD_HEIGHT - 1, pedra],
      [50, pedra],
      [WORLD_HEIGHT - 1, 0],
      [50, 0],
      [0, 0],
    ]) {
      mundo.edit(-1, y, 0, id)
      const topo = topoOpacoDaColuna(coluna.blocks, 15, 0, coluna.paleta)
      expect(mundo.heightAt(-1, 0)).toBe(topo)
      expect(mundo.skyExposed(-1, -2, 0)).toBe(topo === 0)
    }
  })
})
