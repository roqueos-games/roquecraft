// Em paisagem um telefone ultrapassa 768 px. O ponteiro principal pode ser
// um mouse conectado, por isso consultamos também os demais dispositivos.
// A consulta única mantém a mesma resposta no boot e ao girar o aparelho.
import { onUnmounted, ref } from 'vue'

export const CONSULTA_DE_CELULAR = '(max-width: 768px), (any-pointer: coarse), (pointer: coarse)'

/** A resposta de agora, sem reatividade. Sem `matchMedia` (jsdom cru), não é celular. */
export function ehTelaDeCelular(janela = globalThis.window) {
  if (!janela || typeof janela.matchMedia !== 'function') return false
  return janela.matchMedia(CONSULTA_DE_CELULAR).matches === true
}

/**
 * A resposta reativa, para o `setup` de um componente. Solta o ouvinte quando o
 * componente desmonta. O nome é o do RoqueOS, para o componente não mudar.
 * @returns {{ isMobile: import('vue').Ref<boolean> }}
 */
export function useMobileViewport(janela = globalThis.window) {
  const isMobile = ref(false)
  if (!janela || typeof janela.matchMedia !== 'function') return { isMobile }

  const lista = janela.matchMedia(CONSULTA_DE_CELULAR)
  isMobile.value = lista.matches === true
  const aoMudar = (e) => {
    isMobile.value = e.matches === true
  }
  if (typeof lista.addEventListener === 'function') {
    lista.addEventListener('change', aoMudar)
    onUnmounted(() => lista.removeEventListener('change', aoMudar))
  } else if (typeof lista.addListener === 'function') {
    // Safari antes do 14 e WebView antigo só têm a API velha.
    lista.addListener(aoMudar)
    onUnmounted(() => lista.removeListener(aoMudar))
  }
  return { isMobile }
}
