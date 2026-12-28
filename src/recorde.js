// Não promover a marca da galeria. Ela pode ser de outro perfil neste aparelho.
// Só uma conquista desta sessão ou uma pendência do titular chega ao Pódio.
export function criarRecorde(host, avisar) {
  let conta = null
  let titular = null
  const uid = () => host.identidade.atual().uid
  const valido = (n) => Number.isSafeInteger(n) && n > 0
  const ativa = (c) => conta === c && c.uid === uid()
  const valor = (c) => {
    const salvo = Number(host.armazenamento.ler(c.chave))
    return Math.max(c.pendente, valido(salvo) ? salvo : 0)
  }
  function invalidar() {
    titular = null
  }
  const parar = host.identidade.aoMudar(() => {
    if (uid() !== conta?.uid) {
      invalidar()
      conta = null
    }
  })

  function confirmar(c, marca) {
    c.melhor = Math.max(c.melhor, marca)
    host.armazenamento.gravar('best', String(c.melhor))
    if (c.pendente <= marca) c.pendente = 0
    const salvo = Number(host.armazenamento.ler(c.chave))
    if (valido(salvo) && salvo <= marca) host.armazenamento.apagar(c.chave)
  }

  async function enviar(c) {
    if (!ativa(c) || c.enviando) return
    const best = valor(c)
    if (!valido(best)) return
    c.enviando = true
    try {
      if ((await host.placar.salvar({ best })) && ativa(c)) confirmar(c, best)
    } catch {
      // O próximo evento online ou a próxima partida desta conta retoma a marca.
    } finally {
      c.enviando = false
      if (ativa(c) && valor(c) > best) void enviar(c)
    }
  }

  async function carregar(c) {
    try {
      const remoto = await host.placar.carregar()
      if (ativa(c) && valido(remoto?.best)) confirmar(c, remoto.best)
    } catch {
      // Uma leitura indisponível não impede uma nova conquista.
    }
    if (ativa(c)) void enviar(c)
  }

  function iniciar() {
    titular = uid()
    if (!titular) return
    if (conta?.uid === titular) {
      void enviar(conta)
      return
    }
    conta = {
      uid: titular,
      chave: 'podio-pendente:v1:' + titular,
      melhor: 0,
      pendente: 0,
      enviando: false,
    }
    const pendente = valor(conta)
    if (valido(pendente)) conta.melhor = pendente
    void carregar(conta)
  }

  function pontuar(pontos) {
    const c = conta
    if (!titular || !c || !ativa(c) || !valido(pontos) || pontos <= Math.max(c.melhor, valor(c)))
      return
    c.melhor = pontos
    c.pendente = pontos
    host.armazenamento.gravar('best', String(pontos))
    host.armazenamento.gravar(c.chave, String(pontos))
    void enviar(c)
    avisar(pontos)
  }

  const retomar = () => {
    if (conta) void enviar(conta)
  }
  window.addEventListener('online', retomar)
  function fechar() {
    invalidar()
    conta = null
    parar()
    window.removeEventListener('online', retomar)
  }
  return { iniciar, pontuar, invalidar, fechar }
}
