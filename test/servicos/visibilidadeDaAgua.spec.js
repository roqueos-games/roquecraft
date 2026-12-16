import { it, expect } from 'vitest'
import { PerspectiveCamera, Group, Mesh, BoxGeometry } from 'three'
import { criarTesteDaAgua } from '../../src/servicos/visibilidadeDaAgua.js'
it('dispensa os passes em terra seca e retoma no próprio quadro do giro ou da edição', () => {
  const visivel = criarTesteDaAgua()
  const camera = new PerspectiveCamera(70, 1, 0.1, 100)
  const grupo = new Group()
  expect(visivel(camera, grupo)).toBe(false)
  const g = new BoxGeometry().translate(0, 0, 10)
  g.computeBoundingSphere()
  const agua = new Mesh(g)
  grupo.add(agua)
  expect(visivel(camera, grupo)).toBe(false)
  camera.rotation.y = Math.PI
  expect(visivel(camera, grupo)).toBe(true)
  grupo.visible = false
  expect(visivel(camera, grupo)).toBe(false)
  grupo.visible = true
  grupo.remove(agua)
  expect(visivel(camera, grupo)).toBe(false)
  grupo.add(agua)
  expect(visivel(camera, grupo)).toBe(true)
})
