// Intervalo do navegador independente do teto de física. Apenas QA e o painel opcional guardam amostras.
export function criarRitmoDeQuadros(medir = false, capacidade = 2048) {
  let anterior = null
  let indice = 0
  let total = 0
  const tempos = medir && new Float64Array(capacidade)
  const trabalho = medir && new Float64Array(capacidade)

  function reiniciar() {
    anterior = null
    indice = total = 0
  }
  function avancar(agora) {
    const intervalo = anterior === null ? 0 : Math.max(0, agora - anterior)
    anterior = agora
    return intervalo
  }
  function registrar(intervalo, cpu) {
    if (!medir || !intervalo) return
    tempos[indice] = intervalo
    trabalho[indice] = cpu
    indice = (indice + 1) % capacidade
    total++
  }
  function resumo() {
    if (!medir || !total) return null
    const n = Math.min(total, capacidade)
    const ms = tempos.slice(0, n).sort()
    const cpu = trabalho.slice(0, n).sort()
    const p = (valores, fracao) => valores[Math.ceil(n * fracao) - 1]
    return {
      n,
      total,
      p50: p(ms, 0.5),
      p95: p(ms, 0.95),
      p99: p(ms, 0.99),
      cpuP95: p(cpu, 0.95),
      acima50: ms.filter((v) => v > 50).length,
      acima100: ms.filter((v) => v > 100).length,
    }
  }
  return { reiniciar, avancar, registrar, resumo }
}
