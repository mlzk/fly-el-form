# Fly-El-Form

基于 Vue 3 和 Element Plus 的配置式表单组件，支持字段联动、远程选项、编辑回填和异步校验。

[使用文档](https://mlzk.github.io/fly-el-form/)

## 安装

```bash
npm install fly-el-form element-plus @element-plus/icons-vue
```

## Vue 3 全局注册

```ts
import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import { QuestionFilled } from '@element-plus/icons-vue'
import FlyElForm from 'fly-el-form'
import 'element-plus/dist/index.css'
import 'fly-el-form/lib/style.css'
import App from './App.vue'

const app = createApp(App)
app.component('QuestionFilled', QuestionFilled)
app.use(ElementPlus).use(FlyElForm).mount('#app')
```

## 示例

```vue
<script setup lang="ts">
import { ref } from 'vue'
import type { FormSchema, FlyElFormInstance } from 'fly-el-form'

const editor = ref<FlyElFormInstance>()
const values = ref({ name: '', count: 0 })
const fields: FormSchema = [
  { key: 'name', name: '名称', type: 'el-input', required: true },
  { key: 'count', name: '数量', type: 'el-input-number', value: 0 },
]
</script>

<template>
  <FlyElForm ref="editor" v-model="values" :form="fields" />
  <button type="button" @click="editor?.patchFormValues({ count: 1 })">数量设为 1</button>
</template>
```

## 本地开发

使用 pnpm 安装依赖后，运行 `pnpm dev` 查看示例。运行 `pnpm test:unit --run` 和 `pnpm type-check` 验证修改。运行 `pnpm build:lib` 生成 JS、CSS 和类型声明。UMD 脚本需要先加载 Vue 和 Element Plus。

## 当前源码的行为变更

- 字段的 key 必须非空且在整个表单中唯一。行和标题无需 key。替换配置会保留同名字段当前值，并移除已删除字段。
- 整体替换 v-model 会按新对象和配置默认值重建数据。只想更新部分字段时使用 `patchFormValues`。
- `reset` 恢复初始值，包括隐藏字段。首次挂载时传入的模型值优先于配置默认值。`setFormValues` 先恢复再回填。
- `source.autoRefresh` 默认为关闭。开启后，`source.effectKeys` 的变化会刷新选项，包括通过程序修改的值。请求失败可监听 `source-error`。
