import { expect, it } from 'vitest'
import { criarPerfilDeExecucao } from '../../src/servicos/perfilDeExecucao.js'

it('mantém apenas a primeira ocorrência e zera a entrada na nova tentativa', () => {
  let agora = 10
  const perfil = criarPerfilDeExecucao(() => agora)
  agora = 11
  perfil.marco('save')
  agora = 15
  perfil.marco('save')
  const buf = new Uint8Array(16)
  perfil.malha({
    opaque: { count: 2, layer: buf.subarray(2, 6) },
    cutout: { count: 1, index: new Uint16Array(3) },
  })
  expect(perfil.resumo()).toMatchObject({
    marcos: { save: 1, primeiraMalha: 5 },
    bytesDeMalha: 10,
    malhas: 1,
  })
  perfil.iniciar()
  expect(perfil.resumo()).toEqual({ marcos: {}, custos: {}, bytesDeMalha: 0, malhas: 0 })
})

it('separa o tempo entre etapas e limita a janela aos últimos 512 quadros', () => {
  let agora = 0
  const perfil = criarPerfilDeExecucao(() => agora)
  for (let i = 0; i < 600; i++) {
    perfil.quadro(agora)
    agora += i < 88 ? 90 : 2
    perfil.etapa('cena', i < 88 ? 10 : 3)
    agora += 4
    perfil.etapa('painel')
  }
  expect(perfil.resumo().custos).toEqual({
    cena: { n: 512, msP95: 2, chamadasMedias: 3 },
    painel: { n: 512, msP95: 4, chamadasMedias: 0 },
  })
})
