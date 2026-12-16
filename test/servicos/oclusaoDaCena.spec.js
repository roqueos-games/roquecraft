import { describe, it, expect } from 'vitest'
import { PerspectiveCamera, Scene, DepthTexture } from 'three'
import { SSAOPass } from 'three/examples/jsm/postprocessing/SSAOPass.js'
import { reutilizarProfundidade } from '../../src/servicos/render/oclusaoDaCena.js'

describe('SSAO com profundidade das lentes', () => {
  it('preserva o passe original se não houver textura ou se o shader mudar', () => {
    const passe = new SSAOPass(new Scene(), new PerspectiveCamera(), 32, 32)
    const original = passe.renderOverride
    expect(reutilizarProfundidade(passe, null)).toBe(false)
    passe.ssaoMaterial.fragmentShader = 'void main() {}'
    expect(reutilizarProfundidade(passe, new DepthTexture(32, 32))).toBe(false)
    expect(passe.renderOverride).toBe(original)
    passe.dispose()
  })

  it('usa a câmera atual mesmo sem redimensionar e evita renderizar a cena de novo', () => {
    const camera = new PerspectiveCamera()
    const passe = new SSAOPass(new Scene(), camera, 32, 32)
    const depth = new DepthTexture(32, 32)
    expect(reutilizarProfundidade(passe, depth)).toBe(true)
    camera.far = 321
    camera.fov = 80
    camera.updateProjectionMatrix()
    passe.renderOverride()
    const { fragmentShader, uniforms } = passe.ssaoMaterial
    expect(fragmentShader).toContain('rcNormal(vUv, viewPosition)')
    expect(uniforms.tDepth.value).toBe(depth)
    expect(uniforms.tNormal.value).toBeNull()
    expect(uniforms.cameraFar.value).toBe(321)
    expect(uniforms.cameraInverseProjectionMatrix.value).toEqual(camera.projectionMatrixInverse)
    passe.dispose()
    depth.dispose()
  })
})
