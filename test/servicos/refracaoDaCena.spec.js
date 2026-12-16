import { it, expect, vi } from 'vitest'
import { Vector2, WebGLRenderTarget } from 'three'
import { copiarFundo } from '../../src/servicos/render/refracaoDaCena.js'

function cena() {
  const origem = new WebGLRenderTarget(682.5, 1477)
  const destino = new WebGLRenderTarget(132, 286)
  const resolucao = new Vector2(390, 844)
  let atual = origem
  const renderer = {
    getRenderTarget: () => atual,
    setRenderTarget: (alvo) => {
      atual = alvo
    },
  }
  const entrada = { value: null }
  const quad = { material: { uniforms: { tDiffuse: entrada } }, render: vi.fn() }
  return { renderer, origem, destino, quad, entrada, resolucao }
}

it('copia a cor opaca do quadro para outro alvo e mede a tela em pixels físicos', () => {
  const { renderer, origem, destino, quad, entrada, resolucao } = cena()
  quad.render.mockImplementation(() => {
    expect(renderer.getRenderTarget()).toBe(destino)
    expect(entrada.value).toBe(origem.texture)
  })
  expect(copiarFundo(renderer, destino, quad, resolucao)).toBe(true)
  expect(quad.render).toHaveBeenCalledOnce()
  expect(renderer.getRenderTarget()).toBe(origem)
  expect(entrada.value).toBeNull()
  expect(resolucao.toArray()).toEqual([682, 1477])
})

it('não lê a textura em que escreve, o canvas ou uma imagem multiamostrada sem resolver', () => {
  const { renderer, origem, destino, quad, resolucao } = cena()
  origem.samples = 4
  for (const alvo of [origem, destino, null]) {
    renderer.setRenderTarget(alvo)
    expect(copiarFundo(renderer, destino, quad, resolucao)).toBe(false)
    expect(renderer.getRenderTarget()).toBe(alvo)
  }
  expect(quad.render).not.toHaveBeenCalled()
})

it('restaura o alvo e solta a referência à textura mesmo se a cópia falhar', () => {
  const { renderer, origem, destino, quad, entrada, resolucao } = cena()
  quad.render.mockImplementation(() => {
    throw new Error('contexto perdido')
  })
  expect(() => copiarFundo(renderer, destino, quad, resolucao)).toThrow('contexto perdido')
  expect(entrada.value).toBeNull()
  expect(renderer.getRenderTarget()).toBe(origem)
})
