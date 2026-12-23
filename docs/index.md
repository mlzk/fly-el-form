---
layout: home

title: Fly-El-Form
titleTemplate: Vue 3 和 Element Plus 配置式表单

hero:
  name: "Fly-El-Form"
  text: "轻量化表单组件"
  tagline: "用 Vue 3 和 Element Plus 构建表单。通过字段配置管理校验、编辑回填和远程选项联动。"

  image: /logo.svg
  actions:
    - theme: brand
      text: 安装
      link: "#安装"
    - theme: alt
      text: API
      link: /api/
    - theme: alt
      text: 体验联动
      link: /examples/linked-fields


---
## 安装

本站示例运行的是本地 0.0.34 源码。下方命令安装 npm 已发布版本。使用自动联动、局部回填或类型声明前，请核对已安装的版本。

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

## 绑定字段配置

将字段数组传给 `form`，通过 `v-model` 读写表单值。

```vue 
<script setup>
import { ref } from 'vue'
const values = ref({})
const originData = [{ name: '名称', key: 'name', type: 'el-input' }]
</script>
<template>
	<fly-el-form v-model="values" :form="originData" />
</template>

```
## 编辑表单示例
:::demo

```vue
<template>
	<fly-el-form
		model="form"
		:form-props="formProps"
		:form="originData"
		@submit="handleSubmit"
	/>
</template>

<script lang="ts" setup>

import { ref } from 'vue'
const originData: any = ref(null)
originData.value = [
	{
		type: 'el-row',
		children: [
			{
				name: '任务名称',
				type: 'el-input',
				key: 'productBrand',
				required: true,
				colProps: {
					md: 24,
					lg: 24,
					sm: 24,
					xs: 24,
				},
			},
		],
	},
	{
		type: 'el-row',
		children: [
			{
				name: '关联产品',
				type: 'el-select',
				key: 'certificationClientName',
				required: true,
				requiredType:'number',
				source: {
					data: [
						{
							label: '产品一',
							value: 1,
						},
					],
				},
				colProps: {
					md: 12,
					lg: 12,
					sm: 24,
					xs: 24,
				},
			},
			{
				name: '型号',
				type: 'el-input',
				componentProps: {
					disabled: true,
				},
				key: 'certificationClientAddress',
				required: false,
				colProps: {
					md: 12,
					lg: 12,
					sm: 24,
					xs: 24,
				},
			},
		],
	},
]

const formProps = ref({
	labelPosition: 'top',
})

const handleSubmit = (form: any) => {
	console.log(form)
}

</script>
```

:::