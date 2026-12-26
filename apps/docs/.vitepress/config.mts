import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitepress'

// 顶栏版本徽标跟随 @vuetique/ui 的 package.json，避免发版后忘记同步
const uiVersion = JSON.parse(
  readFileSync(new URL('../../../packages/ui/package.json', import.meta.url), 'utf8')
).version

const BASE = '/vuetique-ui/'

export default defineConfig({
  base: BASE,
  vite: {
    define: {
      __VUETIQUE_VERSION__: JSON.stringify(uiVersion)
    },
    resolve: {
      alias: {
        '@images': fileURLToPath(new URL('../demo-assets/', import.meta.url))
      }
    }
  },
  title: 'Vuetique UI',
  description: '开箱即用的 Vue 3 组件库：45+ 组件、中文文档、完整示例，支持一键换主题色',
  lang: 'zh-CN',
  cleanUrls: true,
  head: [
    ['link', { rel: 'icon', type: 'image/png', href: `${BASE}favicon.png` }],
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    [
      'link',
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Public+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500;1,600;1,700&display=swap'
      }
    ],
    ['meta', { name: 'theme-color', content: '#7367F0' }],
    ['meta', { name: 'og:type', content: 'website' }],
    ['meta', { name: 'og:title', content: 'Vuetique UI' }],
    ['meta', { name: 'og:description', content: '基于 Vue 3 的无头组件内核 + 默认皮肤' }]
  ],
  themeConfig: {
    logo: { light: '/logo.png', dark: '/logo-dark.png', alt: 'Vuetique UI' },
    nav: [
      { text: '指南', link: '/guide/getting-started', activeMatch: '/guide/' },
      { text: '组件', link: '/components/', activeMatch: '/components/' },
      { text: '皮肤', link: '/skins/default', activeMatch: '/skins/' }
    ],
    socialLinks: [{ icon: 'github', link: 'https://github.com/wangliang01/vuetique-ui' }],
    sidebar: {
      '/guide/': [
        {
          text: '入门引导',
          items: [
            { text: '介绍', link: '/guide/what-is-vuetique' },
            { text: '快速上手', link: '/guide/getting-started' }
          ]
        },
        {
          text: '架构与设计',
          items: [
            { text: '实现原理', link: '/guide/internals' },
            { text: '主题', link: '/guide/theming' },
            { text: '设计令牌', link: '/guide/tokens' }
          ]
        }
      ],
      '/components/': [
        {
          text: '入门与总览',
          items: [{ text: '组件总览', link: '/components/' }]
        },
        {
          text: '表单输入',
          items: [
            { text: 'Btn 按钮', link: '/components/button' },
            { text: 'BtnToggle 按钮组', link: '/components/btn-toggle' },
            { text: 'TextField 文本输入框', link: '/components/text-field' },
            { text: 'Textarea 多行文本框', link: '/components/textarea' },
            { text: 'FileInput 文件选择框', link: '/components/file-input' },
            { text: 'OtpInput 验证码输入', link: '/components/otp-input' },
            { text: 'Checkbox 复选框', link: '/components/checkbox' },
            { text: 'RadioGroup 单选组', link: '/components/radiogroup' },
            { text: 'Switch 开关', link: '/components/switch' },
            { text: 'Slider 滑杆', link: '/components/slider' },
            { text: 'RangeSlider 区间滑杆', link: '/components/range-slider' },
            { text: 'Rating 评分', link: '/components/rating' }
          ]
        },
        {
          text: '选择器',
          items: [
            { text: 'Select 选择器', link: '/components/select' },
            { text: 'Autocomplete 自动补全', link: '/components/autocomplete' },
            { text: 'Combobox 组合框', link: '/components/combobox' },
            { text: 'ColorPicker 颜色选择', link: '/components/color-picker' },
            { text: 'DatePicker 日期选择器', link: '/components/date-picker' },
            { text: 'TimePicker 时间选择器', link: '/components/time-picker' },
            { text: 'DateInput 日期输入', link: '/components/date-input' }
          ]
        },
        {
          text: '表单校验与配置',
          items: [
            { text: 'Form 表单校验', link: '/components/form' },
            { text: 'FormField 表单字段', link: '/components/formfield' },
            { text: 'FormLayout 表单布局', link: '/components/form-layout' },
            { text: 'FormValidation 表单校验', link: '/components/form-validation' },
            { text: 'FormWizard Icons 图标向导', link: '/components/form-wizard-icons' },
            { text: 'FormWizard Numbered 数字向导', link: '/components/form-wizard-numbered' },
            { text: 'CustomInput 自定义选择', link: '/components/custom-input' },
            { text: 'Label / Input / Field', link: '/components/label-input-field' },
            { text: 'ConfigProvider 全局配置', link: '/components/config-provider' }
          ]
        },
        {
          text: '布局与容器',
          items: [
            { text: 'Grid 栅格布局', link: '/components/grid' },
            { text: 'Layout 布局与顶栏', link: '/components/layout' },
            { text: 'Card 卡片', link: '/components/card' },
            { text: 'Divider 分割线', link: '/components/divider' },
            { text: 'Icon 图标', link: '/components/icon' },
            { text: 'Img 图片与 Responsive', link: '/components/img' },
            { text: 'NavigationDrawer 导航抽屉与面包屑', link: '/components/navigation-drawer' },
            { text: 'SlideGroup 滑动组', link: '/components/slide-group' }
          ]
        },
        {
          text: '数据展示',
          items: [
            { text: 'Avatar 头像', link: '/components/avatar' },
            { text: 'Badge 徽标', link: '/components/badge' },
            { text: 'Chip 标签', link: '/components/chip' },
            { text: 'List 列表', link: '/components/list' },
            { text: 'Table 表格', link: '/components/table' },
            { text: 'DataTable 数据表', link: '/components/data-table' },
            { text: 'Timeline 时间线', link: '/components/timeline' },
            { text: 'ExpansionPanel 折叠面板', link: '/components/expansion-panel' },
            { text: 'Tabs 标签页与窗口', link: '/components/tabs' },
            { text: 'Carousel 轮播', link: '/components/carousel' },
            { text: 'Pagination 分页', link: '/components/pagination' }
          ]
        },
        {
          text: '反馈与提示',
          items: [
            { text: 'Alert 提示', link: '/components/alert' },
            { text: 'Snackbar 短消息', link: '/components/snackbar' },
            { text: 'SkeletonLoader 骨架屏', link: '/components/skeleton-loader' },
            { text: 'Progress 进度', link: '/components/progress' }
          ]
        },
        {
          text: '浮层与菜单',
          items: [
            { text: 'Menu 菜单', link: '/components/menu' },
            { text: 'Dialog 对话框', link: '/components/dialog' },
            { text: 'Tooltip 悬浮提示', link: '/components/tooltip' }
          ]
        },
        {
          text: '动效',
          items: [{ text: 'Transitions 过渡', link: '/components/transitions' }]
        }
      ],
      '/skins/': [
        {
          text: '皮肤方案',
          items: [{ text: '默认皮肤', link: '/skins/default' }]
        },
        {
          text: '相关文档',
          items: [
            { text: '主题', link: '/guide/theming' },
            { text: '设计令牌', link: '/guide/tokens' }
          ]
        }
      ]
    },
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
          modal: {
            noResultsText: '没有找到相关结果',
            resetButtonTitle: '清除查询条件',
            footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' }
          }
        }
      }
    },
    outline: { level: [2, 3], label: '本页目录' },
    docFooter: { prev: '上一页', next: '下一页' },
    returnToTopLabel: '回到顶部',
    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    sidebarMenuLabel: '菜单',
    lastUpdated: false,
    footer: {
      message: 'Vue 3 组件库 · 45+ 组件开箱即用 · 支持一键换肤',
      copyright: 'Vuetique UI'
    }
  }
})
