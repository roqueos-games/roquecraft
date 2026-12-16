import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { ehTelaDeCelular, useMobileViewport } from '../src/tela.js'

describe('HUD de toque', () => {
  it.each([
    [375, false, true],
    [844, true, true],
    [1024, true, true],
    [1024, false, false],
  ])('largura %i e toque adicional %s', (largura, toque, esperado) => {
    // O ponteiro primário é fino inclusive quando há tela de toque.
    const matchMedia = (consulta) => ({
      matches: consulta
        .split(', ')
        .some((regra) =>
          regra === '(max-width: 768px)'
            ? largura <= 768
            : regra === '(any-pointer: coarse)' && toque,
        ),
    })
    expect(ehTelaDeCelular({ matchMedia })).toBe(esperado)
  })

  it('acompanha mudanças de entrada e remove a escuta ao fechar', () => {
    const lista = { matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }
    const w = mount({
      setup: () => useMobileViewport({ matchMedia: () => lista }),
      render: () => null,
    })
    const [, mudar] = lista.addEventListener.mock.calls[0]
    expect(w.vm.isMobile).toBe(false)
    mudar({ matches: true })
    expect(w.vm.isMobile).toBe(true)
    mudar({ matches: false })
    expect(w.vm.isMobile).toBe(false)
    w.unmount()
    expect(lista.removeEventListener).toHaveBeenCalledWith('change', mudar)
  })
})
