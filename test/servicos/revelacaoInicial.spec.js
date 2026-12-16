import { afterEach, describe, expect, it, vi } from 'vitest'
import { prepararRevelacao } from '../../src/servicos/revelacaoInicial.js'
import { useRoqueCraftAbertura } from '../../src/composables/useRoqueCraftAbertura.js'

afterEach(() => {
  vi.useRealTimers()
})

describe('entrada com terreno desenhado', () => {
  it('só conta intervalos seguidos com a malha do chão, inclusive na fronteira de seção', async () => {
    vi.useFakeTimers()
    const malhas = new Map([['-1,4,0', {}]])
    const entrada = prepararRevelacao(malhas, { x: -0.5, y: 64, z: 0 })
    const liberou = vi.fn()
    entrada.pronta.then(liberou)
    for (const t of [0, 16, 32, 48]) entrada.desenhou(t)
    malhas.set('-1,3,0', {})
    for (const t of [64, 80, 96, 496, 529, 562]) entrada.desenhou(t)
    await Promise.resolve()
    expect(liberou).not.toHaveBeenCalled()
    entrada.desenhou(595)
    await Promise.resolve()
    expect(liberou).toHaveBeenCalledTimes(1)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('uma máquina lenta ou um quadro ausente não prende a entrada', async () => {
    vi.useFakeTimers()
    const entrada = prepararRevelacao(new Map(), { x: 0, y: 64, z: 0 }, 900)
    const liberou = vi.fn()
    entrada.pronta.then(liberou)
    await vi.advanceTimersByTimeAsync(899)
    expect(liberou).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    expect(liberou).toHaveBeenCalledTimes(1)
  })

  it('desmontar libera a espera e descarta o alarme', async () => {
    vi.useFakeTimers()
    const entrada = prepararRevelacao(new Map(), { x: 0, y: 64, z: 0 })
    entrada.encerrar()
    await entrada.pronta
    expect(vi.getTimerCount()).toBe(0)
  })

  it('não consulta nem reposiciona o jogador depois de perder o mundo', async () => {
    const mundo = vi.fn(() => null)
    const abertura = useRoqueCraftAbertura({
      jogador: {},
      voando: { value: true },
      mundo,
      cancelado: () => true,
      instante: [],
      guinada: [],
      inclinacao: [],
      posicaoDoSave: [],
      ruido: [],
    })
    await abertura.pousarSeguro()
    expect(mundo).not.toHaveBeenCalled()
  })
})
