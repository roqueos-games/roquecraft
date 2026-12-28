// Só matérias-primas que não caem nem se deslocam por gravidade.
const familias = new Map([
  ['dirt', ['solo', 10]],
  ['grassBlock', ['solo', 10]],
  ...['oakLog', 'birchLog', 'spruceLog', 'jungleLog'].map((madeira) => [madeira, ['madeira', 30]]),
  ['stone', ['pedra', 50]],
  ['coalOre', ['carvao', 80]],
  ['copperOre', ['cobre', 100]],
  ['ironOre', ['ferro', 150]],
  ['goldOre', ['ouro', 200]],
  ['redstoneOre', ['redstone', 250]],
  ['emeraldOre', ['esmeralda', 300]],
  ['diamondOre', ['diamante', 400]],
])

// A expedição dura uma visita a um mundo novo. O save existente não tem como
// provar a procedência dos recursos, uma troca de modo ou a conta de origem.
export function criarExpedicao(recorde) {
  const descobertas = new Set()
  let total = 0
  let ativa = false
  function invalidar() {
    ativa = false
    recorde.invalidar()
  }
  function iniciar({ modo, sala, teste }) {
    invalidar()
    if (modo !== 'survival' || sala || teste) return
    descobertas.clear()
    total = 0
    ativa = true
    recorde.iniciar()
  }
  function extrair(bloco, editado, recursos) {
    if (!ativa || editado || !recursos.some((r) => r.count > 0)) return
    const descoberta = familias.get(bloco)
    if (!descoberta) return
    const [familia, pontos] = descoberta
    if (descobertas.has(familia)) return
    descobertas.add(familia)
    total += pontos
    recorde.pontuar(total)
  }
  return { iniciar, invalidar, extrair }
}
