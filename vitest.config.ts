import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { conditionalCompilationPlugin } from './tests/plugins/conditional-compilation.ts'

const __dirname = fileURLToPath(new URL('.', import.meta.url))

/**
 * 按平台创建测试配置
 * - H5（默认）：运行 tests/ 下除 tests/mp 以外的全部用例
 * - 小程序平台（如 MP-WEIXIN）：运行 tests/mp 和两端共享的表单、列表交互用例
 *   （见 vitest.mp.config.ts / pnpm test:mp）
 */
export function createVitestConfig(platform = process.env.UNI_PLATFORM || 'H5') {
  const isH5 = platform.toUpperCase() === 'H5'
  return defineConfig({
    plugins: [vue(), conditionalCompilationPlugin(platform)],
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: ['./tests/setup.ts'],
      env: { UNI_PLATFORM: platform },
      include: isH5
        ? ['**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}']
        : [
            'tests/mp/**/*.{test,spec}.ts',
            'tests/components/See{Form,Select,Table,TableRegressions,TableVirtualBug,Tree}.test.ts',
            'tests/hooks/use{Table*,Tree}.test.ts'
          ],
      exclude: [
        'node_modules',
        'dist',
        '.idea',
        '.git',
        '.cache',
        'unpackage',
        ...(process.env.SEE_PERF === '1' ? [] : ['scripts/perf/**']),
        ...(isH5 ? ['tests/mp/**'] : [])
      ]
    },
    resolve: {
      alias: {
        '@': resolve(__dirname, './'),
        '@/uni_modules': resolve(__dirname, './uni_modules')
      }
    }
  })
}

export default createVitestConfig()
