// No Ultra as lentes já guardam a profundidade da cena. Reaproveitá-la
// evita repassar todos os chunks ao MeshNormalMaterial do SSAOPass.
// Na borda de um bloco, escolher o vizinho mais próximo em profundidade
// de cada eixo evita misturar a normal da frente com a do fundo.
const normal = `
  vec3 rcVizinho(vec2 uv) {
    float z = getDepth(uv);
    return getViewPosition(uv, z, getViewZ(z));
  }
  vec3 rcNormal(vec2 uv, vec3 centro) {
    vec2 pixel = 1.0 / resolution;
    vec3 l = centro - rcVizinho(uv - vec2(pixel.x, 0.0));
    vec3 r = rcVizinho(uv + vec2(pixel.x, 0.0)) - centro;
    vec3 b = centro - rcVizinho(uv - vec2(0.0, pixel.y));
    vec3 t = rcVizinho(uv + vec2(0.0, pixel.y)) - centro;
    vec3 n = cross(abs(l.z) < abs(r.z) ? l : r, abs(b.z) < abs(t.z) ? b : t);
    return dot(n,n) > 1e-20 ? normalize(n) : vec3(0.0, 0.0, 1.0);
  }
`

export function reutilizarProfundidade(passe, profundidade) {
  const material = passe.ssaoMaterial
  const fonte = material?.fragmentShader
  const leitura = 'getViewNormal( vUv )'
  // Se o Three mudar a interface, preservar o SSAO original por inteiro.
  if (!profundidade || !fonte?.includes(leitura) || !fonte.includes('void main()') ||
      !fonte.includes('vec3 viewPosition =') || !passe.renderOverride) return false
  material.fragmentShader = fonte.replace('void main()', normal + '\nvoid main()')
    .replace(leitura, 'rcNormal(vUv, viewPosition)')
  const u = material.uniforms
  u.tDepth.value = profundidade
  u.tNormal.value = null
  // O Three usa estes três métodos exclusivamente no passe de normais.
  // Manter os passes originais de amostragem, desfoque e composição.
  passe.overrideVisibility = passe.restoreVisibility = () => {}
  passe.renderOverride = () => {
    const c = passe.camera
    u.cameraNear.value = c.near
    u.cameraFar.value = c.far
    u.cameraProjectionMatrix.value.copy(c.projectionMatrix)
    u.cameraInverseProjectionMatrix.value.copy(c.projectionMatrixInverse)
  }
  return true
}
