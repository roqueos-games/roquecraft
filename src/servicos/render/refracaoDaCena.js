// A primeira seção transparente vê a cor opaca do quadro atual. A cópia
// reduzida precisa de outro alvo para a água não ler a própria escrita.
export function copiarFundo(renderer, destino, quad, resolucao) {
  const origem = renderer.getRenderTarget()
  if (!origem || origem === destino || origem.samples > 0) return false
  const entrada = quad.material.uniforms.tDiffuse
  try {
    renderer.setRenderTarget(destino)
    entrada.value = origem.texture
    quad.render(renderer)
    // gl_FragCoord usa pixels do alvo, inclusive em telas Retina.
    resolucao.set(Math.floor(origem.width), Math.floor(origem.height))
    return true
  } finally {
    entrada.value = null
    renderer.setRenderTarget(origem)
  }
}
