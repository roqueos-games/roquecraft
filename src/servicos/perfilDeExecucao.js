// Somente no gancho E2E. Os intervalos medem a CPU e eventuais esperas
// pelo driver. Não representam a duração de um comando na GPU.
export function criarPerfilDeExecucao(relogio = () => performance.now()) {
  let origem, anterior, marcos, fases, bytes, malhas
  function iniciar() {
    origem = anterior = relogio()
    marcos = {}
    fases = {}
    bytes = malhas = 0
  }
  iniciar()
  function marco(nome) {
    marcos[nome] ??= relogio() - origem
  }
  function etapa(nome, chamadas = 0) {
    const fim = relogio()
    const fase = (fases[nome] ??= {
      n: 0,
      tempos: new Float32Array(512),
      chamadas: new Uint32Array(512),
    })
    const i = fase.n++ % fase.tempos.length
    fase.tempos[i] = fim - anterior
    fase.chamadas[i] = chamadas
    anterior = fim
  }
  function malha(msg) {
    malhas++
    for (const tipo of ['opaque', 'transparent', 'cutout']) {
      if (!msg[tipo]?.count) continue
      marco('primeiraMalha')
      for (const v of Object.values(msg[tipo])) if (ArrayBuffer.isView(v)) bytes += v.byteLength
    }
  }
  function resumo() {
    const custos = {}
    for (const [nome, f] of Object.entries(fases)) {
      const n = Math.min(f.n, f.tempos.length)
      const amostra = f.tempos.slice(0, n).sort()
      custos[nome] = {
        n,
        msP95: amostra[Math.ceil(n * 0.95) - 1],
        chamadasMedias: f.chamadas.reduce((a, b) => a + b, 0) / n,
      }
    }
    return { marcos: { ...marcos }, custos, bytesDeMalha: bytes, malhas }
  }
  return {
    iniciar,
    marco,
    quadro: (agora) => {
      anterior = agora
    },
    etapa,
    malha,
    resumo,
  }
}
