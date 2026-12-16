// Um recorte por troca de item. As duas faces e as bordas compartilham
// textura, material e uma única malha. Não há trabalho extra por quadro.
import * as THREE from 'three'

export const CORTE_ALPHA_ITEM = 0.5

export function volumeDoItem(imagem) {
  const lado = Math.min(64, imagem.naturalWidth || 24)
  const tela = document.createElement('canvas')
  tela.width = tela.height = lado
  const ctx = tela.getContext('2d')
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(imagem, 0, 0, lado, lado)
  const pixels = ctx.getImageData(0, 0, lado, lado).data
  const cheio = (x, y) =>
    x >= 0 &&
    x < lado &&
    y >= 0 &&
    y < lado &&
    pixels[4 * (y * lado + x) + 3] >= CORTE_ALPHA_ITEM * 255
  let esquerda = lado,
    direita = 0,
    topo = lado,
    fundo = 0
  for (let y = 0; y < lado; y++)
    for (let x = 0; x < lado; x++)
      if (cheio(x, y)) {
        esquerda = Math.min(esquerda, x)
        direita = Math.max(direita, x + 1)
        topo = Math.min(topo, y)
        fundo = y + 1
      }
  if (!fundo) return new THREE.PlaneGeometry(0.15, 0.15).translate(0, 0.075, 0)
  // Apoio no trecho inferior do objeto. Um galho diagonal fica preso
  // pelos dedos mesmo quando o centro da imagem é transparente.
  const linha = fundo - 1 - Math.floor((fundo - topo) * 0.12)
  let soma = 0,
    n = 0
  for (let x = esquerda; x < direita; x++)
    if (cheio(x, linha)) {
      soma += x + 0.5
      n++
    }
  const centro = n ? soma / n : (esquerda + direita) / 2
  const passo = 0.146 / Math.max(direita - esquerda, fundo - topo)
  const z = Math.min(0.019, (direita - esquerda) * passo * 0.16)
  const vertices = [],
    uv = [],
    indices = []
  function face(a, b, c, d, cor) {
    const inicio = vertices.length / 3
    for (const [x, y, h] of [a, b, c, d]) {
      vertices.push((x - centro) * passo, (linha + 0.5 - y) * passo, h)
      uv.push((cor?.[0] ?? x) / lado, 1 - (cor?.[1] ?? y) / lado)
    }
    indices.push(inicio, inicio + 1, inicio + 2, inicio, inicio + 2, inicio + 3)
  }
  // As faces usam a imagem inteira. Na borda, cada parede amostra
  // o centro do pixel opaco adjacente para evitar vazamento de cor.
  for (let y = topo; y < fundo; y++)
    for (let x = esquerda; x < direita; x++) {
      if (!cheio(x, y)) continue
      const cor = [x + 0.5, y + 0.5]
      const aresta = (a, b, c, d) => face([a, b, z], [c, d, z], [c, d, -z], [a, b, -z], cor)
      if (!cheio(x - 1, y)) aresta(x, y + 1, x, y)
      if (!cheio(x + 1, y)) aresta(x + 1, y, x + 1, y + 1)
      if (!cheio(x, y - 1)) aresta(x, y, x + 1, y)
      if (!cheio(x, y + 1)) aresta(x + 1, y + 1, x, y + 1)
    }
  face([0, 0, z], [0, lado, z], [lado, lado, z], [lado, 0, z])
  face([lado, 0, -z], [lado, lado, -z], [0, lado, -z], [0, 0, -z])
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}
