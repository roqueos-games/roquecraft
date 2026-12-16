// yarn dev --host 127.0.0.1 --port 5179 e node qa/qualidade-visual.mjs
// A mesma câmera em três horários e um giro sem água em tela.
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const pasta = 'qa-out/qualidade-visual'
await mkdir(pasta, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const pagina = await browser.newPage({ viewport: { width: 1440, height: 900 }, locale: 'pt-BR' })
  const erros = []
  pagina.on('pageerror', (e) => erros.push(e.message))
  pagina.on('console', (msg) => {
    if (/GL_INVALID|GLSL|SHADER ERROR|feedback loop|context lost/i.test(msg.text()))
      erros.push(msg.text())
  })
  await pagina.addInitScript(() => {
    window.__ROS_E2E__ = { roquecraftSeed: 942457 }
  })
  await pagina.goto('http://127.0.0.1:5179/')
  await pagina.waitForFunction(() => window.__roquecraft?.state.ready, null, { timeout: 90000 })
  const entrada = await pagina.evaluate(() => performance.now())
  await pagina.screenshot({ path: pasta + '/entrada.png' })
  await pagina.locator('.ros-roquecraft__play').click()
  // Chrome sem janela pode recusar a trava. Preservar a prova do aviso e
  // ocultar só a camada HTML para avaliar a cena, sem simular sucesso do gesto.
  await pagina.waitForTimeout(300)
  const ponteiroTravado = await pagina.evaluate(() => !!document.pointerLockElement)
  if (!ponteiroTravado)
    await pagina.addStyleTag({ content: '.ros-roquecraft__play{display:none !important}' })
  await pagina.evaluate(async () => {
    const q = window.__roquecraft
    if (!q.aguaVisual().reflexo.disponivel) await q.setQuality('high')
    q.teleport(-258.5, 79, -773.5)
    q.look(0, -0.38)
    if (!(await q.waitChunks(3))) throw new Error('Terreno incompleto')
  })
  await pagina.waitForTimeout(12000)
  const cenas = []
  for (const [nome, hora, pitch, chuva] of [
    ['dia', 6000, -0.38, 0],
    ['ceu', 6000, 1.5, 0],
    ['entardecer', 11800, -0.38, 0],
    ['noite', 18000, -0.38, 0],
    ['chuva', 6000, -0.38, 1],
  ]) {
    await pagina.evaluate(
      ({ hora, pitch, chuva }) => {
        const q = window.__roquecraft
        q.setTime(hora)
        q.look(0, pitch)
        q.climaQA({ chuva })
      },
      { hora, pitch, chuva },
    )
    await pagina.waitForTimeout(3500)
    const dados = await pagina.evaluate(async () => {
      const q = window.__roquecraft
      const intervalos = []
      let anterior
      for (let i = 0; i < 121; i++) {
        const agora = await new Promise((resolve) => requestAnimationFrame(resolve))
        if (i) intervalos.push(agora - anterior)
        anterior = agora
      }
      const { drawCalls, triangles, quality, usingWorker } = q.state
      const { reflexo, refracao } = q.aguaVisual()
      const ms = intervalos.slice().sort((a, b) => a - b)
      return {
        quality,
        usingWorker,
        drawCalls,
        triangles,
        reflexo: reflexo.ativo,
        refracao: refracao.ativa,
        p50: ms[59],
        p95: ms[113],
        acima100: ms.filter((v) => v > 100).length,
        intervalos,
      }
    })
    await pagina.screenshot({ path: pasta + '/' + nome + '.png' })
    cenas.push({ nome, ...dados })
    console.log(nome, dados.quality, dados.drawCalls, dados.reflexo, dados.p95)
  }
  async function ajustar(ativo) {
    await pagina.evaluate(() => window.__roquecraft.openPause())
    await pagina.getByRole('button', { name: 'Ajustes', exact: true }).click()
    await pagina.getByLabel('Ajustar efeitos para manter a fluidez').setChecked(ativo)
    await pagina.getByLabel('Mostrar desempenho').setChecked(ativo)
    if (ativo) await pagina.screenshot({ path: pasta + '/ajustes.png' })
    await pagina.locator('.rc-pause__btn').click()
    await pagina.getByRole('button', { name: 'Continuar', exact: true }).click()
  }
  await ajustar(true)
  await pagina.getByText(/CPU p95/).waitFor()
  await pagina.waitForTimeout(15000)
  const automatico = await pagina.evaluate(() => window.__roquecraft.aguaVisual())
  await pagina.screenshot({ path: pasta + '/automatico.png' })
  await ajustar(false)
  await pagina.waitForFunction(() => window.__roquecraft.aguaVisual().reducao === 0)
  console.log('automático', automatico.reducao)
  // A troca reutiliza o canvas. Um perfil precisa reconstruir o terreno
  // sem perder o contexto ou reutilizar uma textura liberada no anterior.
  for (const perfil of ['low', 'medium', 'high', 'ultra']) {
    await pagina.evaluate(async (qualidade) => {
      const jogo = window.__roquecraft
      await jogo.setQuality(qualidade)
      if (!(await jogo.waitChunks(1))) throw new Error('Troca sem terreno')
    }, perfil)
    await pagina.waitForFunction(
      (q) =>
        window.__roquecraft.state.quality === q &&
        window.__roquecraft.state.sections > 0 &&
        window.__roquecraft.state.drawCalls > 0,
      perfil,
    )
    console.log('perfil', perfil)
  }
  await writeFile(
    pasta + '/resultado.json',
    JSON.stringify({ entrada, ponteiroTravado, cenas, automatico, erros }, null, 2),
  )
  assert.deepEqual(erros, [])
  for (const cena of cenas) {
    assert.equal(cena.reflexo, cena.nome !== 'ceu', cena.nome)
    assert.equal(cena.refracao, cena.nome !== 'ceu', cena.nome)
    assert.ok(cena.usingWorker)
  }
} finally {
  await browser.close()
}
