import { resolve } from 'node:path'
import { compile } from 'sass-embedded'
import { afterAll, beforeAll, expect, it } from 'vitest'

const style = document.createElement('style')
const root = document.createElement('div')

beforeAll(() => {
  // jsdom 不会把 SVG 的 fill 属性映射为 CSS，用零优先级规则模拟浏览器的默认行为。
  style.textContent = ':where(path[fill="none"]) { fill: none }\n' + compile(resolve(__dirname, '../../uni_modules/see-u-ui/theme.scss')).css
  document.head.append(style)
  root.innerHTML = `
    <div class="uni-page-head">
      <div class="uni-page-head-btn">
        <svg><path d="M20 25L11 16L20 7" fill="none" stroke="#888" stroke-width="2"/></svg>
      </div>
      <svg><path fill="#888"/></svg>
    </div>`
  document.body.append(root)
})

afterAll(() => {
  root.remove()
  style.remove()
})

it.each(['dark', 'light'])('keeps the H5 back arrow unfilled in the %s theme', (theme) => {
  root.className = `see-theme-${theme}`
  const [back, solid] = root.querySelectorAll('path')
  const color = getComputedStyle(root.querySelector('.uni-page-head')).color
  expect(getComputedStyle(back).fill).toBe('none')
  expect(['currentcolor', color]).toContain(getComputedStyle(back).stroke)
  expect(['currentcolor', color]).toContain(getComputedStyle(solid).fill)
})
