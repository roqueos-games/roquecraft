// Janelas de um segundo rejeitam um quadro ruim isolado. A recuperação
// deliberadamente lenta evita oscilar entre níveis de qualidade.
export function criarAjusteDeEfeitos() {
  let nivel = 0
  let tempo = 0
  let quadros = 0
  let saldo = 0
  return (ms, habilitado, jogando) => {
    if (!habilitado || !jogando || ms <= 0 || ms > 1000) {
      tempo = quadros = saldo = 0
      if (!habilitado) nivel = 0
      return nivel
    }
    tempo += ms
    quadros++
    if (tempo >= 1000) {
      const media = tempo / quadros
      tempo = quadros = 0
      if (media > 22) saldo = Math.min(0, saldo) - 1
      else if (media < 18) saldo = Math.max(0, saldo) + 1
      else saldo = 0
      if (saldo <= -3 || saldo >= 15) {
        nivel = Math.max(0, Math.min(3, nivel + (saldo < 0 ? 1 : -1)))
        saldo = 0
      }
    }
    return nivel
  }
}

// Preservar um pixel por ponto CSS em telas comuns. Nas de alta densidade
// reduzir o excesso de pixels só após o primeiro corte de efeitos.
export function densidadeDaCena(original, nivel) {
  if (nivel < 2 || original <= 1) return original
  return Math.max(1, original * (nivel === 2 ? 0.85 : 0.75))
}
