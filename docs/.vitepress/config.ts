import { defineConfig } from 'vitepress'
import { demoblockPlugin, demoblockVitePlugin } from 'vitepress-theme-demoblock'
import sidebar from './configs/sidebar'
// https://vitepress.dev/reference/site-config
export default defineConfig({
	title: 'Fly-El-Form',
	description: 'Vue 3 和 Element Plus 配置式表单',
	markdown: {
		config: (md) => {
			md.use(demoblockPlugin)
		},
	},
	vite: {
		plugins: [demoblockVitePlugin()],
	},
	base: process.env.BASE || '/',
	transformHead({ siteData }) {
		return [
			['link', { rel: 'icon', type: 'image/svg+xml', href: siteData.base + 'logo.svg' }],
		]
	},
	themeConfig: {
		outline: { label: '本页目录' },
		docFooter: { prev: '上一页', next: '下一页' },
		sidebarMenuLabel: '目录',
		returnToTopLabel: '回到顶部',
		// https://vitepress.dev/reference/default-theme-config
		nav: [
			{ text: '主页', link: '/' },
			{ text: 'API', link: '/api/', activeMatch: '^/api/' },
			{
				text: '指南',
				link: '/guide/mode',
				activeMatch: '^/guide/',
			},
			{
				text: '示例',
				link: '/examples/linked-fields',
				activeMatch: '^/examples/',
			},
		],

		sidebar,

		socialLinks: [
			{ icon: 'github', link: 'https://github.com/mlzk/fly-el-form' },
		],
		footer: {
			message: 'Released under the MIT License.',
			copyright: 'Copyright © 2024-present flycat',
		},
	},
})
