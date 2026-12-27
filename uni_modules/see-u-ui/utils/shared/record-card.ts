import { computed } from 'vue'
import { useI18n } from '../../locale'

type ActionName<Props> = {
  [K in keyof Props]: K extends `${infer Name}Text` ? Name : never
}[keyof Props] &
  string

// 默认使用动作名作为按钮和文字的修饰符。如有区别，在卡片的状态分支里显式指定。
type Button<K> = K | [K, 'primary' | 'plain' | 'button-only' | 'named-primary']
const kebab = (name: string) => name.replace(/[A-Z]/g, (letter) => '-' + letter.toLowerCase())

interface CardProps {
  status: string
  isDisabled: boolean
}

/** 状态文案沿用各卡片的 statusXxx 语言键。 */
function useCardState<P extends CardProps>(
  props: P,
  emit: (event: 'onClick') => void,
  namespace: string,
  statuses: readonly string[],
  fallback: P['status']
) {
  const { t } = useI18n()
  const resolvedStatus = computed<P['status']>(() => (statuses.includes(props.status) ? props.status : fallback))
  const statusText = computed(() => {
    const status = resolvedStatus.value
    return t(namespace + '.status' + status[0].toUpperCase() + status.slice(1))
  })
  const handleClick = () => {
    if (!props.isDisabled) emit('onClick')
  }
  return { t, resolvedStatus, statusText, handleClick }
}

/** 单按钮卡片以按钮文案表为状态清单。 */
export function useSingleActionCard<P extends CardProps & { buttonText: string }>(
  props: P,
  emit: { (event: 'onClick'): void; (event: 'onAction', status: P['status']): void },
  namespace: string,
  fallback: P['status'],
  labels: Record<P['status'], string>,
  disabled: readonly P['status'][] = []
) {
  const state = useCardState(props, emit, namespace, Object.keys(labels), fallback)
  const { t, resolvedStatus } = state
  const resolvedButton = computed(() => props.buttonText || t(namespace + '.' + labels[resolvedStatus.value]))
  const canAct = computed(() => !props.isDisabled && !disabled.includes(resolvedStatus.value))
  const handleAction = () => {
    if (canAct.value) emit('onAction', resolvedStatus.value)
  }
  return { ...state, resolvedButton, canAct, handleAction }
}

/** 状态清单须覆盖完整联合类型。多按钮卡片以首个状态作为非法输入的回退值。 */
export function useRecordCard<P extends CardProps, S extends P['status']>(
  props: P,
  emit: (event: 'onClick') => void,
  namespace: string,
  statuses: readonly [S, ...S[]] & ([P['status']] extends [S] ? unknown : never)
) {
  const state = useCardState(props, emit, namespace, statuses, statuses[0])
  const { resolvedStatus, t } = state

  /** 模板和公开方法共用同一份状态、角色规则。隐藏按钮不禁用公开方法。 */
  function useActions<K extends ActionName<P>>(
    handlers: Record<K, (status: P['status']) => void>,
    select: (status: P['status']) => Button<K>[],
    labels?: Partial<Record<K, () => string>>
  ) {
    const base = 'see-' + kebab(namespace) + '__button'
    const choices = computed(() => select(resolvedStatus.value))
    const buttons = computed(() =>
      choices.value.map((choice) => {
        const [id, variant] = typeof choice === 'string' ? [choice] : choice
        const primary = variant === 'primary' || variant === 'named-primary'
        const mod = variant === 'plain' ? '' : primary ? 'primary' : kebab(id)
        const custom = props[(id + 'Text') as keyof P] as string
        return {
          id,
          label: custom || t(namespace + '.' + (labels?.[id]?.() ?? id)),
          buttonClass: (mod ? base + '--' + mod : '') + (variant === 'named-primary' ? ' ' + base + '--' + kebab(id) : ''),
          textClass: mod && variant !== 'button-only' ? base + '-text--' + mod : ''
        }
      })
    )
    const run = (id: K) => {
      if (props.isDisabled || !choices.value.some((choice) => (typeof choice === 'string' ? choice : choice[0]) === id)) return
      handlers[id](resolvedStatus.value)
    }
    return { buttons, run }
  }

  return { ...state, useActions }
}

export function useCardCopy<K extends string>(
  props: { isCopyable: boolean; isDisabled: boolean; copyText: string } & Record<K, string | number>,
  emit: (event: 'onCopy', value: string) => void,
  code: K,
  label: () => string
) {
  const resolvedCopy = computed(() => props.copyText || label())
  const canCopy = computed(() => props.isCopyable && !!props[code] && !props.isDisabled)
  const handleCopy = () => {
    if (!canCopy.value) return
    const data = String(props[code])
    uni.setClipboardData({ data, success: () => emit('onCopy', data) })
  }
  return { resolvedCopy, canCopy, handleCopy }
}
