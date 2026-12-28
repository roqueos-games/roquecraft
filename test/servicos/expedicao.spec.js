import { it, expect, vi } from 'vitest'
import { criarExpedicao } from '../../src/servicos/expedicao.js'
import { blockDrops, ID } from '../../src/servicos/blocks.js'
const solo = { modo: 'survival', sala: false, teste: false }
const picareta = { kind: 'pickaxe', tier: 4 }

function partida() {
  const recorde = { pontuar: vi.fn(), iniciar: vi.fn(), invalidar: vi.fn() }
  const exp = criarExpedicao(recorde)
  function minerar(chave, editado = false, ferramenta = picareta) {
    exp.extrair(chave, editado, blockDrops(ID[chave], ferramenta))
  }
  return { exp, recorde, minerar }
}

it('a primeira coleta válida de cada família pontua uma vez por mundo novo', () => {
  const { exp, recorde, minerar } = partida()
  minerar('dirt')
  expect(recorde.pontuar).not.toHaveBeenCalled()
  exp.iniciar(solo)
  minerar('grassBlock')
  minerar('dirt')
  minerar('oakLog')
  minerar('birchLog')
  minerar('stone')
  minerar('stone')
  expect(recorde.pontuar.mock.calls).toEqual([[10], [40], [90]])
  exp.iniciar(solo)
  minerar('dirt')
  expect(recorde.pontuar).toHaveBeenLastCalledWith(10)
})

it('rejeita construção, queda de areia, pedra sem ferramenta e minérios sem extração', () => {
  const { exp, recorde, minerar } = partida()
  exp.iniciar(solo)
  minerar('sand')
  minerar('gravel')
  minerar('stone', false, null)
  minerar('diamondOre', false, null)
  minerar('ironOre', true)
  minerar('oakLog', true)
  expect(recorde.pontuar).not.toHaveBeenCalled()
  for (const n of [
    'coalOre',
    'copperOre',
    'ironOre',
    'goldOre',
    'redstoneOre',
    'emeraldOre',
    'diamondOre',
  ])
    minerar(n)
  expect(recorde.pontuar.mock.calls).toEqual([[80], [180], [330], [530], [780], [1080], [1480]])
})

it('partida retomada, criativo, sala e sondas não geram pontos e trocar de modo invalida a expedição', () => {
  const { exp, recorde, minerar } = partida()
  for (const condicao of [{ modo: 'creative' }, { sala: true }, { teste: true }]) {
    exp.iniciar({ ...solo, ...condicao })
    minerar('dirt')
  }
  expect(recorde.iniciar).not.toHaveBeenCalled()
  exp.iniciar(solo)
  exp.invalidar()
  minerar('dirt')
  expect(recorde.pontuar).not.toHaveBeenCalled()
})
