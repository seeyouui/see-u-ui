import { defineMeta } from '../../utils/shared/define-meta.mjs'

export default defineMeta('see-skeleton-global', {
  title: '全局骨架屏',
  category: '布局组件',
  description: '全局全屏骨架屏，内置导航栏+卡片预设布局，由 useSkeletonGlobal 的 show/hide 控制显隐，可自定义行数、动画与颜色。',
  examples: [
    [
      '组件与 useSkeletonGlobal 从同一份组件库引入，确保共享显隐状态',
      '<template>\n  <see-skeleton-global />\n  <view class="content">页面内容</view>\n</template>\n\n<script setup>\nimport { useSkeletonGlobal } from \'@/uni_modules/see-u-ui\'\nconst { show, hide } = useSkeletonGlobal()\nshow()\n// 数据加载完成后调用 hide()\n</script>'
    ],
    ['自定义骨架', '<see-skeleton-global :rows="6" :animate="true">\n  <view>自定义骨架内容</view>\n</see-skeleton-global>']
  ]
})
