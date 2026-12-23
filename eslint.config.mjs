import vue from 'eslint-plugin-vue'
import vueTs from '@vue/eslint-config-typescript'
import skipFormatting from '@vue/eslint-config-prettier/skip-formatting'

export default [
  { ignores: ['**/dist/**', 'lib/**', 'docs/.vitepress/cache/**'] },
  ...vue.configs['flat/recommended'],
  ...vueTs(),
  skipFormatting,
  {
    rules: {
      'no-var': 'error',
      'vue/multi-word-component-names': 'off',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      // 组件透传的第三方属性和事件允许动态值。
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },
]
