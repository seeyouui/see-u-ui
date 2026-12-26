import { ref, shallowRef, type Ref } from 'vue'
import type { ToastOptions, ToastType, ToastPosition } from './type'
import { t } from '../../locale'

/**
 * Toast 管理器（单例）
 * @description 管理全局 Toast 实例和队列
 */
class ToastManager {
  /** 当前显示状态 */
  readonly show: Ref<boolean> = ref(false)
  /** 当前消息 */
  readonly message: Ref<string> = ref('')
  /** 当前类型 */
  readonly type: Ref<ToastType> = ref('default')
  /** 当前图标 */
  readonly icon: Ref<string> = ref('')
  /** 当前时长 */
  readonly duration: Ref<number> = ref(2000)
  /** 当前位置 */
  readonly position: Ref<ToastPosition> = ref('center')
  /** 是否显示遮罩 */
  readonly isOverlay: Ref<boolean> = ref(false)

  /** 当前激活实例 id（仅该实例响应命令式调用，避免多实例重复弹出） */
  readonly activeId: Ref<number> = ref(0)

  /** 连续调用时 show 可能一直为 true，每次显示都发布一个独立快照。 */
  readonly currentOptions = shallowRef<ToastOptions | null>(null)
  /** 自动关闭定时器 */
  private timer: ReturnType<typeof setTimeout> | null = null
  /** 已挂载实例 id 栈（后进先出，最新挂载的为激活实例） */
  private instanceStack: number[] = []
  /** 实例 id 自增计数 */
  private idSeed = 0

  /**
   * 注册组件实例，返回唯一 id，并将其设为激活实例
   */
  register(previous = this.currentOptions.value): number {
    // 清除宿主创建前的旧提示，保留兄弟组件在本轮 mounted 发出的新提示。
    if (this.currentOptions.value === previous) this.destroy()
    const id = ++this.idSeed
    this.instanceStack.push(id)
    this.activeId.value = id
    return id
  }

  /**
   * 注销组件实例，激活实例回退到栈中上一个
   * @param id 实例 id
   */
  unregister(id: number) {
    const idx = this.instanceStack.lastIndexOf(id)
    if (idx === -1) return
    this.instanceStack.splice(idx, 1)
    if (this.activeId.value !== id) return
    this.destroy()
    this.activeId.value = this.instanceStack[this.instanceStack.length - 1] ?? 0
  }

  /**
   * 清除定时器
   */
  private clearTimer() {
    if (this.timer) {
      clearTimeout(this.timer)
      this.timer = null
    }
  }

  /**
   * 显示 Toast
   * @param options Toast 选项
   */
  showWithOptions(options: ToastOptions) {
    // 清除之前的定时器
    this.clearTimer()

    // 更新状态
    this.message.value = options.message || ''
    this.type.value = options.type || 'default'
    this.icon.value = options.icon || ''
    this.duration.value = options.duration ?? 2000
    this.position.value = options.position || 'center'
    this.isOverlay.value = options.isOverlay ?? false
    this.currentOptions.value = { ...options }

    // 显示
    this.show.value = true

    // 自动关闭（duration > 0 时）
    if (this.duration.value > 0) {
      this.timer = setTimeout(() => {
        this.hide()
      }, this.duration.value)
    }
  }

  /**
   * 隐藏 Toast
   */
  hide() {
    const onClose = this.currentOptions.value?.onClose
    this.destroy()
    onClose?.()
  }

  /**
   * 显示默认 Toast
   * @param message 消息文字
   * @param duration 显示时长
   */
  toast(message: string, duration?: number) {
    this.showWithOptions({ message, type: 'default', duration })
  }

  /**
   * 显示成功 Toast
   * @param message 消息文字
   * @param duration 显示时长
   */
  success(message: string, duration?: number) {
    this.showWithOptions({ message, type: 'success', duration })
  }

  /**
   * 显示错误 Toast
   * @param message 消息文字
   * @param duration 显示时长
   */
  error(message: string, duration?: number) {
    this.showWithOptions({ message, type: 'error', duration })
  }

  /**
   * 显示警告 Toast
   * @param message 消息文字
   * @param duration 显示时长
   */
  warning(message: string, duration?: number) {
    this.showWithOptions({ message, type: 'warning', duration })
  }

  /**
   * 显示信息 Toast
   * @param message 消息文字
   * @param duration 显示时长
   */
  info(message: string, duration?: number) {
    this.showWithOptions({ message, type: 'info', duration })
  }

  /**
   * 显示加载中 Toast
   * @param message 消息文字
   */
  loading(message = t('loading')) {
    this.showWithOptions({ message, type: 'loading', duration: 0, isOverlay: true })
  }

  /**
   * 销毁管理器
   */
  destroy() {
    this.clearTimer()
    this.show.value = false
    this.currentOptions.value = null
  }
}

/** 全局单例 Toast 管理器 */
export const toastManager = new ToastManager()
