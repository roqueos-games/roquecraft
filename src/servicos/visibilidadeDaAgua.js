import { Frustum, Matrix4 } from 'three'

// Os vértices das seções estão em coordenadas de mundo. A esfera inclui
// também vidro e gelo, por segurança. Basta uma seção para manter os passes.
export function criarTesteDaAgua() {
  const volume = new Frustum()
  const matriz = new Matrix4()
  return (camera, grupo) => {
    if (!grupo.visible || !grupo.children.length) return false
    camera.updateMatrixWorld()
    volume.setFromProjectionMatrix(
      matriz.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    )
    for (const malha of grupo.children) {
      if (!malha.visible) continue
      const esfera = malha.geometry.boundingSphere
      if (!esfera || volume.intersectsSphere(esfera)) return true
    }
    return false
  }
}
