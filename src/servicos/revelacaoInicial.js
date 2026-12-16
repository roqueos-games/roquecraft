import { SECTION_HEIGHT, toChunkCoord } from './constants.js'

// A colisão chega antes da malha. Só medir depois de desenhar a seção do chão
// evita contar quadros de céu vazio como se fossem o custo normal do mundo.
// O teto deixa entrar máquinas lentas e mundos sem piso na seção esperada.
export function prepararRevelacao(malhas, jogador, limiteMs = 900) {
  const cx = toChunkCoord(Math.floor(jogador.x))
  const cz = toChunkCoord(Math.floor(jogador.z))
  const sy = Math.floor((Math.ceil(jogador.y) - 1) / SECTION_HEIGHT)
  const chave = `${cx},${sy},${cz}`
  let anterior = null
  let estaveis = 0
  let liberar
  const pronta = new Promise((resolve) => {
    liberar = resolve
  })
  const alarme = setTimeout(encerrar, limiteMs)
  function encerrar() {
    clearTimeout(alarme)
    liberar()
  }
  function desenhou(agora) {
    if (!malhas.has(chave)) {
      anterior = null
      estaveis = 0
      return
    }
    const intervalo = anterior === null ? 0 : agora - anterior
    anterior = agora
    // Até o perfil de 30 fps precisa de margem para a cadência do navegador.
    estaveis = intervalo > 0 && intervalo <= 40 ? estaveis + 1 : 0
    if (estaveis >= 3) encerrar()
  }
  return { pronta, desenhou, encerrar }
}
