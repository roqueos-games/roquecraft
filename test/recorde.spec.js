import { afterEach, describe, expect, it, vi } from 'vitest'
import { criarHostFalso } from '@roqueos-games/jogo-sdk/host-falso'
import { criarRecorde } from '../src/recorde.js'
import manifesto from '../jogo.json'

let jogo
afterEach(() => jogo?.fechar())
function preparar(uid = 'jogador') {
  const host = criarHostFalso({ jogoId: manifesto.id, uid })
  const salvar = vi.spyOn(host.placar, 'salvar')
  const avisar = vi.fn()
  jogo = criarRecorde(host, avisar)
  return { host, salvar, avisar }
}

describe('Pódio da conta', () => {
  it('publica o máximo de uma partida legítima sem reaproveitar o best da galeria', async () => {
    const { host, salvar, avisar } = preparar()
    expect(manifesto.entraNoPodio).toBe(true)
    expect(manifesto.recorde).toEqual({ chave: 'best', maiorEMelhor: true })
    host.armazenamento.gravar('best', '9999')
    host.placar.carregar = async () => ({ best: 80 })
    jogo.iniciar()
    await Promise.resolve()
    jogo.pontuar(80)
    jogo.pontuar(47)
    jogo.pontuar(NaN)
    jogo.pontuar(0)
    expect(salvar).not.toHaveBeenCalled()
    jogo.pontuar(110)
    jogo.pontuar(110)
    expect(salvar).toHaveBeenCalledExactlyOnceWith({ best: 110 })
    expect(avisar).toHaveBeenCalledExactlyOnceWith(110)
    expect(host.armazenamento.ler('best')).toBe('110')
  })

  it('troca de titular invalida a tentativa, inclusive se a primeira conta voltar', () => {
    const { host, salvar } = preparar()
    jogo.iniciar()
    host.disparar('identidade', { uid: 'outro' })
    host.disparar('identidade', { uid: 'jogador' })
    jogo.pontuar(10)
    expect(salvar).not.toHaveBeenCalled()
  })

  it('entrar na conta no meio da partida não transfere uma conquista de convidado', () => {
    const { host, salvar } = preparar(null)
    jogo.iniciar()
    host.disparar('identidade', { uid: 'outro' })
    jogo.pontuar(50)
    expect(salvar).not.toHaveBeenCalled()
  })

  it('conserva o maior avanço enquanto a gravação anterior aguarda', async () => {
    const { salvar } = preparar()
    const salvo = Promise.withResolvers()
    salvar.mockReturnValueOnce(salvo.promise)
    jogo.iniciar()
    jogo.pontuar(10)
    jogo.pontuar(20)
    jogo.pontuar(50)
    expect(salvar).toHaveBeenCalledExactlyOnceWith({ best: 10 })
    salvo.resolve(true)
    await vi.waitFor(() => expect(salvar).toHaveBeenLastCalledWith({ best: 50 }))
    expect(salvar).toHaveBeenCalledTimes(2)
  })

  it('retoma pela conta certa após falha e remove o ouvinte ao desmontar', async () => {
    const { host, salvar } = preparar()
    salvar.mockResolvedValueOnce(false)
    jogo.iniciar()
    await Promise.resolve()
    jogo.pontuar(40)
    await Promise.resolve()
    jogo.fechar()
    window.dispatchEvent(new Event('online'))
    host.disparar('identidade', { uid: 'outro' })
    jogo = criarRecorde(host, vi.fn())
    jogo.iniciar()
    await Promise.resolve()
    expect(salvar).toHaveBeenCalledTimes(1)
    host.disparar('identidade', { uid: 'jogador' })
    jogo.iniciar()
    await vi.waitFor(() => expect(salvar).toHaveBeenCalledTimes(2))
    expect(salvar).toHaveBeenLastCalledWith({ best: 40 })
    window.dispatchEvent(new Event('online'))
    expect(salvar).toHaveBeenCalledTimes(2)
  })
})
