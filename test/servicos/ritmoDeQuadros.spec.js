import { it, expect } from 'vitest'
import { criarRitmoDeQuadros } from '../../src/servicos/ritmoDeQuadros.js'

it('conserva travadas, separa CPU e ignora o tempo fora da aba', () => {
  const r = criarRitmoDeQuadros(true)
  for (const t of [0, 16, 32, 432, 448]) r.registrar(r.avancar(t), 3)
  expect(r.resumo()).toEqual({
    n: 4,
    total: 4,
    p50: 16,
    p95: 400,
    p99: 400,
    cpuP95: 3,
    acima50: 1,
    acima100: 1,
  })
  r.reiniciar()
  expect(r.avancar(50000)).toBe(0)
  expect(r.resumo()).toBeNull()
})
it('limita histórico sem perder travada em primeiro plano', () => {
  const r = criarRitmoDeQuadros(true, 2)
  for (const t of [800, 1200, 16]) r.registrar(t, 1)
  expect(r.resumo()).toMatchObject({ n: 2, total: 3, p99: 1200, acima100: 1 })
  expect(criarRitmoDeQuadros().resumo()).toBeNull()
})
