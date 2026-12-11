/**
 * uni-app 原生 <input>/<textarea> 在 vue-tsc 中按 HTML 标签校验。
 * 放宽属性与事件签名，避免 confirm-type / adjust-position / detail 事件被误报。
 */
import type { HTMLAttributes } from 'vue'

declare module '@vue/runtime-dom' {
  interface InputHTMLAttributes extends HTMLAttributes {
    // uni-app
    confirmType?: string
    'confirm-type'?: string
    adjustPosition?: boolean | string
    'adjust-position'?: boolean | string
    autoBlur?: boolean | string
    'auto-blur'?: boolean | string
    placeholderClass?: string
    'placeholder-class'?: string
    password?: boolean | string
    focus?: boolean | string
    // event handlers (uni detail 与 DOM 不完全一致)
    onInput?: (...args: any[]) => any
    onFocus?: (...args: any[]) => any
    onBlur?: (...args: any[]) => any
    onConfirm?: (...args: any[]) => any
    onPaste?: (...args: any[]) => any
    [key: string]: any
  }

  interface TextareaHTMLAttributes extends HTMLAttributes {
    confirmType?: string
    'confirm-type'?: string
    autoHeight?: boolean | string
    'auto-height'?: boolean | string
    focus?: boolean | string
    onInput?: (...args: any[]) => any
    onFocus?: (...args: any[]) => any
    onBlur?: (...args: any[]) => any
    onConfirm?: (...args: any[]) => any
    onLinechange?: (...args: any[]) => any
    [key: string]: any
  }
}

export {}
