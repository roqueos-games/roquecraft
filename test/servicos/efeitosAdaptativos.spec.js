import { it, expect } from 'vitest'
import { criarAjusteDeEfeitos, densidadeDaCena } from '../../src/servicos/efeitosAdaptativos.js'
it('mantém controle manual, ignora pausa e recupera um passo a cada 15 s bons', () => {
  const ajustar = criarAjusteDeEfeitos()
  function rodar(n, ms) {
    let nivel
    for (let i = 0; i < n; i++) nivel = ajustar(ms, true, true)
    return nivel
  }
  expect(rodar(119, 25)).toBe(0)
  ajustar(25, true, false)
  expect(rodar(120, 25)).toBe(1)
  expect(rodar(120, 25)).toBe(2)
  expect(rodar(240, 25)).toBe(3)
  expect(rodar(1499, 10)).toBe(3)
  expect(rodar(1, 10)).toBe(2)
  expect(ajustar(25, false, true)).toBe(0)
})

it('mantém o HUD e reserva o corte de pixels excedentes para pressão sustentada', () => {
  expect([0, 1, 2, 3, 0].map((n) => densidadeDaCena(2, n))).toEqual([2, 2, 1.7, 1.5, 2])
  expect(densidadeDaCena(1.1, 3)).toBe(1)
  expect(densidadeDaCena(1, 3)).toBe(1)
  expect(densidadeDaCena(0.8, 3)).toBe(0.8)
})
