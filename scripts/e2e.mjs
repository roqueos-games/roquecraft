// Cópia de roqueos-games/jogo-sdk v0.11.0, src/e2e-navegador.mjs. Não edite aqui: mude lá, com
// teste, e copie de novo. Roda no gate (yarn verificar) e na esteira Jenkins.
// `jogo e2e`: o jogo (ou app) aberto num Chromium de verdade, no gate (desde 0.11.0).
//
// Sobe o `yarn dev` do repo numa porta livre, abre a página no Chromium do Playwright sem
// janela com `window.__ROS_E2E__` semeado antes de qualquer script, espera a raiz montar e
// reprova se:
//   - a página lançou erro (pageerror) ou escreveu erro no console;
//   - um pedido à própria origem falhou ou voltou 4xx/5xx;
//   - a raiz não ganhou filho visível a tempo (o mount não aconteceu);
//   - a tela ficou vazia (a foto tem cor de menos para ter algo desenhado).
// Em cada viewport grava uma foto em artifacts/e2e/<viewport>.png, a prova do que rodou.
//
// Este arquivo é autocontido de propósito (só módulos do node e o Playwright do próprio
// repo): os jogos pinam versões diferentes do SDK (v0.3.0 até v0.10.0-rc.4 e SHAs soltos), e
// subir o SDK de um jogo muda o runtime dele dentro do RoqueOS. O e2e é ferramenta de gate,
// não de runtime, então cada jogo leva uma cópia em scripts/e2e.mjs, idêntica a esta, e roda
// `node scripts/e2e.mjs`. A cópia diz de qual versão do SDK veio; o teste daqui é o que prova
// que o comando reprova o que tem de reprovar (test/e2e.test.js).
//
// Uso: node scripts/e2e.mjs [--url=http://…] [--raiz=#jogo] [--segundos=3] [--saida=artifacts/e2e]

import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { createRequire } from 'node:module'
import { homedir, platform } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export const VIEWPORTS = Object.freeze([
  Object.freeze({ nome: 'desktop', viewport: { width: 1280, height: 800 } }),
  Object.freeze({
    nome: 'celular',
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  }),
])

/** Menos cores que isto numa foto é tela vazia: fundo liso, talvez um degradê. */
export const CORES_MINIMAS = 12

export function lerOpcoes(argv) {
  const opcoes = { raiz: '#jogo', segundos: 3, saida: 'artifacts/e2e' }
  for (const arg of argv) {
    const m = /^--(url|raiz|segundos|saida)=(.+)$/.exec(arg)
    if (!m) throw new Error(`e2e: opção desconhecida ${arg}`)
    opcoes[m[1]] = m[1] === 'segundos' ? Number(m[2]) : m[2]
  }
  if (!(opcoes.segundos >= 0)) throw new Error('e2e: --segundos precisa ser um número >= 0')
  return opcoes
}

async function playwrightDoRepo(raiz) {
  const require = createRequire(join(raiz, 'package.json'))
  for (const nome of ['playwright', '@playwright/test', 'playwright-core']) {
    try {
      const modulo = await import(pathToFileURL(require.resolve(nome)).href)
      return modulo.chromium ? modulo : modulo.default
    } catch {
      // tenta o próximo
    }
  }
  throw new Error('e2e: falta o Playwright no repo (devDependency playwright)')
}

/**
 * O agente Linux da esteira traz o Chromium de uma versão do Playwright (/ms-playwright); um
 * repo que pina outra versão não acha o "seu" e cai aqui: usa o mais novo que houver na pasta.
 */
export function chromiumDisponivel(pasta) {
  if (!pasta || !existsSync(pasta)) return null
  const candidatos = readdirSync(pasta)
    .map((nome) => /^(chromium_headless_shell|chromium)-(\d+)$/.exec(nome))
    .filter(Boolean)
    .sort((a, b) => Number(b[2]) - Number(a[2]) || (a[1] === 'chromium_headless_shell' ? -1 : 1))
  const executaveis = (tipo) =>
    tipo === 'chromium_headless_shell'
      ? [
          'chrome-headless-shell-linux64/chrome-headless-shell',
          'chrome-linux/headless_shell',
          'chrome-headless-shell-mac-arm64/chrome-headless-shell',
          'chrome-headless-shell-mac-x64/chrome-headless-shell',
        ]
      : [
          'chrome-linux64/chrome',
          'chrome-linux/chrome',
          'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing',
          'chrome-mac/Chromium.app/Contents/MacOS/Chromium',
        ]
  for (const [nome, tipo] of candidatos) {
    for (const rel of executaveis(tipo)) {
      const caminho = join(pasta, nome, rel)
      if (existsSync(caminho)) return caminho
    }
  }
  return null
}

function pastaDosNavegadores() {
  if (process.env.PLAYWRIGHT_BROWSERS_PATH) return process.env.PLAYWRIGHT_BROWSERS_PATH
  return platform() === 'darwin'
    ? join(homedir(), 'Library/Caches/ms-playwright')
    : join(homedir(), '.cache/ms-playwright')
}

async function abrirChromium(chromium, registrar) {
  // SwiftShader precisa do aviso explícito desde o Chrome 137 para servir WebGL sem placa.
  const args = ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader']
  try {
    return await chromium.launch({ args })
  } catch (erro) {
    const executavel = chromiumDisponivel(pastaDosNavegadores())
    if (!executavel || !/Executable doesn't exist|browserType\.launch/.test(String(erro))) {
      throw erro
    }
    registrar(`Chromium do Playwright do repo ausente; usando ${executavel}`)
    return chromium.launch({ args, executablePath: executavel })
  }
}

function portaLivre() {
  return new Promise((ok, falha) => {
    const s = createServer()
    s.unref()
    s.on('error', falha)
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address()
      s.close(() => ok(port))
    })
  })
}

async function esperarServidor(url, servidor, ms = 90000) {
  const fim = Date.now() + ms
  while (Date.now() < fim) {
    if (servidor && servidor.exitCode !== null) {
      throw new Error(`e2e: o yarn dev saiu com código ${servidor.exitCode} antes de servir`)
    }
    try {
      const r = await fetch(url)
      if (r.ok) return
    } catch {
      // ainda subindo
    }
    await new Promise((ok) => setTimeout(ok, 300))
  }
  throw new Error(`e2e: o servidor de desenvolvimento não respondeu em ${url}`)
}

function derrubar(servidor) {
  if (!servidor || servidor.exitCode !== null) return
  try {
    // Grupo inteiro: o yarn sobe o vite como filho, e matar só o yarn deixa o vite na porta.
    process.kill(-servidor.pid, 'SIGTERM')
  } catch {
    // já saiu
  }
}

/** Cores distintas numa foto PNG, contadas no próprio navegador (sem dependência de imagem). */
async function contarCores(contexto, png) {
  const pagina = await contexto.newPage()
  try {
    return await pagina.evaluate(async (dados) => {
      const img = new Image()
      img.src = `data:image/png;base64,${dados}`
      await img.decode()
      const tela = document.createElement('canvas')
      tela.width = img.naturalWidth
      tela.height = img.naturalHeight
      const ctx = tela.getContext('2d')
      ctx.drawImage(img, 0, 0)
      const { data } = ctx.getImageData(0, 0, tela.width, tela.height)
      const cores = new Set()
      // Amostra em grade: basta para separar "algo desenhado" de "fundo liso".
      const passo = 4 * 7
      for (let i = 0; i < data.length && cores.size < 4096; i += passo) {
        cores.add((data[i] << 16) | (data[i + 1] << 8) | data[i + 2])
      }
      return cores.size
    }, png.toString('base64'))
  } finally {
    await pagina.close()
  }
}

/**
 * Roda o e2e. Devolve { ok, base, viewports: [{ nome, erros, cores, foto }] }.
 * `url` usa um servidor já de pé; sem ela, sobe o `yarn dev` do repo numa porta livre.
 */
export async function rodarE2E(
  raizDoRepo,
  {
    url,
    raiz = '#jogo',
    segundos = 3,
    saida = 'artifacts/e2e',
    montagem = 30000,
    viewports = VIEWPORTS,
    log = console.log,
  } = {},
) {
  const pastaRepo = resolve(raizDoRepo)
  const { chromium } = await playwrightDoRepo(pastaRepo)

  let servidor
  let base = url
  if (!base) {
    const porta = await portaLivre()
    base = `http://127.0.0.1:${porta}/`
    servidor = spawn(
      'yarn',
      ['-s', 'dev', '--port', String(porta), '--strictPort', '--host', '127.0.0.1'],
      { cwd: pastaRepo, stdio: ['ignore', 'ignore', 'inherit'], detached: true },
    )
  }
  const pastaSaida = resolve(pastaRepo, saida)
  mkdirSync(pastaSaida, { recursive: true })
  const resultado = { ok: true, base, viewports: [] }
  let navegador
  try {
    await esperarServidor(base, servidor)
    navegador = await abrirChromium(chromium, log)
    const origem = new URL(base).origin
    for (const vp of viewports) {
      const { nome, ...opcoes } = vp
      const contexto = await navegador.newContext({ locale: 'pt-BR', ...opcoes })
      await contexto.addInitScript(() => {
        window.__ROS_E2E__ = window.__ROS_E2E__ || {}
      })
      const page = await contexto.newPage()
      const erros = []
      page.on('pageerror', (e) => erros.push(`pageerror: ${e.message ?? e}`))
      page.on('console', (m) => {
        if (m.type() === 'error') erros.push(`console.error: ${m.text()}`)
      })
      page.on('requestfailed', (r) => {
        if (r.url().startsWith(origem)) {
          erros.push(`pedido falhou: ${r.url()} (${r.failure()?.errorText ?? '?'})`)
        }
      })
      page.on('response', (r) => {
        if (r.url().startsWith(origem) && r.status() >= 400) {
          erros.push(`HTTP ${r.status()}: ${r.url()}`)
        }
      })

      let montou = true
      try {
        await page.goto(base, { waitUntil: 'load', timeout: 60000 })
        await page.waitForFunction(
          (seletor) => {
            const el = document.querySelector(seletor)
            if (!el) return false
            return [...el.querySelectorAll('*')].some((filho) => {
              const r = filho.getBoundingClientRect()
              return r.width > 0 && r.height > 0
            })
          },
          raiz,
          { timeout: montagem },
        )
      } catch (e) {
        montou = false
        erros.push(
          `não montou: ${raiz} sem filho visível (${String(e.message ?? e).split('\n')[0]})`,
        )
      }
      if (montou) await page.waitForTimeout(segundos * 1000)

      const png = await page.screenshot()
      const foto = join(pastaSaida, `${nome}.png`)
      writeFileSync(foto, png)
      const cores = await contarCores(contexto, png)
      if (cores < CORES_MINIMAS) {
        erros.push(`tela vazia: ${cores} cor(es) na foto (mínimo ${CORES_MINIMAS})`)
      }
      await contexto.close()
      resultado.viewports.push({ nome, erros, cores, foto })
      if (erros.length) resultado.ok = false
    }
  } finally {
    if (navegador) await navegador.close()
    derrubar(servidor)
  }
  writeFileSync(join(pastaSaida, 'resultado.json'), `${JSON.stringify(resultado, null, 2)}\n`)
  return resultado
}

/** Imprime o resultado e devolve o código de saída. */
export function relatar(resultado, log = console.log) {
  for (const v of resultado.viewports) {
    log(
      `${v.erros.length ? 'REPROVOU' : 'ok      '}  ${v.nome.padEnd(8)} ${v.cores} cores  ${v.foto}`,
    )
    for (const e of v.erros.slice(0, 20)) log(`          ${e.slice(0, 300)}`)
  }
  log(resultado.ok ? '\nok, o e2e passou.' : '\no e2e reprovou.')
  return resultado.ok ? 0 : 1
}

// Rodado direto (a cópia em scripts/e2e.mjs de cada jogo): node scripts/e2e.mjs [opções]
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const opcoes = lerOpcoes(process.argv.slice(2))
    const r = await rodarE2E(process.cwd(), opcoes)
    process.exit(relatar(r))
  } catch (erro) {
    console.error(erro?.message ?? erro)
    process.exit(1)
  }
}
