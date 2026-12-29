import { defineComponent, h } from 'vue'

/** Render inline so Teleport/v-show does not hide slot content from the wrapper tree */
export const PopupStub = defineComponent({
  name: 'SeePopup',
  props: {
    show: { type: Boolean, default: false },
    position: { type: String, default: 'bottom' },
    isRound: { type: Boolean, default: true },
    isSafeArea: { type: Boolean, default: true }
  },
  emits: ['update:show', 'onOpen', 'onClose'],
  setup(props, { slots }) {
    return () => (props.show ? h('div', { class: 'stub-popup' }, slots.default ? slots.default() : []) : null)
  }
})
