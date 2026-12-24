---
layout: home

hero:
  name: Vuetique UI
  text: 开箱即用的 Vue 3 组件库
  tagline: 45+ 个常用组件都已配好样式、交互和中文文档。复制示例就能用，表单校验、无障碍和深色模式不用自己从零搭；想换风格时，改一个主色就能让整套组件一起换肤。
  image:
    light: /logo.png
    dark: /logo-dark.png
    alt: Vuetique UI
  actions:
    - theme: brand
      text: 开始使用
      link: /guide/getting-started
    - theme: alt
      text: 浏览组件
      link: /components/
    - theme: alt
      text: 看看换肤效果
      link: /guide/theming

features:
  - icon:
      src: /icons/layers.svg
      width: 24
      height: 24
      wrap: true
    title: 45+ 组件，复制即用
    details: 按钮、输入框、表格、弹窗、菜单等常用组件都带完整示例，复制代码就能跑起来。
    link: /components/
  - icon:
      src: /icons/blocks.svg
      width: 24
      height: 24
      wrap: true
    title: 表单校验不用自己拼
    details: 用 Form 和 FormField 组合字段，标签、必填星号、错误提示会自动关联和显示。
    link: /components/form
  - icon:
      src: /icons/palette.svg
      width: 24
      height: 24
      wrap: true
    title: 一套设计变量
    details: 颜色、圆角、间距都集中在设计令牌里，想统一微调外观，改一个变量就行。
    link: /guide/tokens
  - icon:
      src: /icons/toggle.svg
      width: 24
      height: 24
      wrap: true
    title: 改一个主色，整套换肤
    details: 传入一个品牌色，自动生成亮色和暗色两套配色，运行时也能一键切换。
    link: /guide/theming
  - icon:
      src: /icons/bolt.svg
      width: 24
      height: 24
      wrap: true
    title: 默认皮肤开箱即用
    details: 自带清爽的 管理后台风格默认主题，亮色、暗色、三档尺寸和常用语义色都已配好。
    link: /skins/default
  - icon:
      src: /icons/shield.svg
      width: 24
      height: 24
      wrap: true
    title: 键盘和读屏友好
    details: 组件按无障碍规范实现键盘操作和语义标签，并经过自动化无障碍检查。
    link: /guide/what-is-vuetique
---

<HomeShowcase />
