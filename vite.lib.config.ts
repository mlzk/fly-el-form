import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
	plugins: [vue()],
	build: {
		outDir: 'lib',
		lib: {
			entry: resolve(__dirname, 'src/index.ts'),
			name: 'FlyElForm',
			formats: ['es', 'umd', 'cjs'],
			fileName: (format) =>
				format === 'cjs' ? 'fly-el-form.cjs' : `fly-el-form.${format}.js`,
		},
		rollupOptions: {
			external: ['vue', 'element-plus'],
			output: {
				globals: {
					vue: 'Vue',
					'element-plus': 'ElementPlus',
				},
				// 确保启用命名导出
				exports: 'named',
			},
		},
		minify: false,
	},
})
