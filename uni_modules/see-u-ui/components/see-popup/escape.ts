// H5 可见弹层共用一个 Escape 监听。同层级 Teleport 按 body 内的实际顺序绘制。
interface PopupLayer {
  zIndex: number
  element: HTMLElement | null
  onEscape: () => void
}

const layers = new Set<PopupLayer>()

function handleKeydown(event: KeyboardEvent) {
  if (event.key !== 'Escape' || event.defaultPrevented || event.repeat) return
  let top: PopupLayer | undefined
  let topElement: HTMLElement | undefined
  for (const layer of layers) {
    if (top && layer.zIndex < top.zIndex) continue
    const element = layer.element
    if (!element?.isConnected) continue
    if (top && layer.zIndex === top.zIndex && topElement) {
      const order = element.compareDocumentPosition(topElement)
      if (order & Node.DOCUMENT_POSITION_FOLLOWING) continue
    }
    top = layer
    topElement = element
  }
  top?.onEscape()
}

export function registerLayer(layer: PopupLayer) {
  if (!layers.size) document.addEventListener('keydown', handleKeydown)
  layers.delete(layer)
  layers.add(layer)
}

export function unregisterLayer(layer: PopupLayer) {
  if (layers.delete(layer) && !layers.size) document.removeEventListener('keydown', handleKeydown)
}
