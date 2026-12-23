# 数据源

## 简单数据

将静态选项放入 `source.data`。默认使用 `label` 和 `value`，也可以通过 `showName` 和 `showValue` 指定其他键名。

```js
;[
	{
		key: 'key',
		type: 'el-select',
		name: '名称',
		requiredType: 'number',
		source: {
			data: [
				{
					label: 'Es',
					value: 1,
				},
				{
					label: 'Kibana',
					value: 2,
				},
			],
		},
		required: true,
	},
]
```
### 示例
:::demo

```vue
<template>
	<fly-el-form
		class="my-edit-form"
		model="form"
		:form-props="formProps"
		:form="originData"
		@submit="handleSubmit"
		:show-footer="true"
		enable-spin
	/>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
const originData: any = ref(null)
originData.value = [
	{
		key: 'key',
		type: 'el-select',
		name: '名称',
		requiredType: 'number',
		source: {
			data: [
				{
					label: 'Es',
					value: 1,
				},
				{
					label: 'Kibana',
					value: 2,
				},
			],
		},
		required: true,
	},
]

const formProps = ref({
	labelPosition: 'top',
})

const handleSubmit = (form: any) => {
	console.log('handleSubmit')
	console.log(form)
}
const handleReset = () => {
	console.log('handleReset')
}
</script>
```

:::

## 接口数据

配置 `source.requestFunction` 后，组件会在初始化时请求数据。接口返回对象时，用 `handle` 取出选项数组。请求失败时监听 `source-error`，再用 `updateRequestSource(key)` 重试。

[完整参数表](../api/#source) · [自动联动与失败重试](../examples/linked-fields)

### 示例
:::demo

```vue
<template>
	<fly-el-form
		class="my-edit-form"
		model="form"
		:form-props="formProps"
		:form="originData"
		@submit="handleSubmit"
		:show-footer="true"
		enable-spin
	/>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
const originData: any = ref(null)
// 模拟接口
const mockApiRequest = async (params) => {
	return new Promise((resolve) => {
		setTimeout(() => {
			resolve({
				data: [
					{
						label: 'Es',
						value: 1,
					},
					{
						label: 'Kibana',
						value: 2,
					},
				],
			})
		})
	})
}
originData.value = [
	{
		name: '所属流程',
		type: 'el-select',
		key: 'type',
		required: true,
		requiredType: 'number',
		source: {
			requestFunction: mockApiRequest,
			handle: (res) => {
				return res.data
			},
		},
	},
]

const formProps = ref({
	inline: true,
	labelPosition: 'top',
})

const handleSubmit = (form: any) => {
	console.log('handleSubmit')
	console.log(form)
}
const handleReset = () => {
	console.log('handleReset')
}
</script>
```

:::

## 联动数据源

以下示例保留手动指定刷新目标的写法。需要程序回填也能刷新时，请参考[自动联动示例](../examples/linked-fields)。

::: warning

上游字段的 `effectKeys` 指定用户操作时要刷新的目标字段。下游字段的 `source.effectKeys` 指定请求需要的表单值。自定义 `onUpdate:modelValue` 会在内部更新后执行。

下游字段可设置 `source.autoRefresh: true`，主动监听依赖值。此时无需在上游配置 `effectKeys`。程序回填、重置和外部模型更新也会在依赖值变化时触发刷新，已选值不会自动清空。该选项默认关闭。

:::
示例

```js
[
	{
		name: '产品系列',
		type: 'el-select',
		key: 'product',
		required: true,
		requiredType: 'number',
		effectKeys: ['type'],
		componentProps: {
			clearable: true,
		},
		source: {
			data: [
				{
					label: '类型一',
					value: 1,
				},
				{
					label: '类型二',
					value: 2,
				},
			],
		},
	},
	{
		name: '所属流程',
		type: 'el-select',
		key: 'type',
		required: true,
		requiredType: 'number',
		source: {
			effectKeys: ['product'],
			requestFunction: mockApiRequest,
			effectKeysHandle: ({ params, formValues, sourceData, effectKeys }) => {
				// 可以访问整个表单的值
				console.log('formValues:', formValues)
				// 可以访问所有数据源
				console.log('sourceData:', sourceData)
				// 可以访问当前影响的键值 通过sourceData[key] 获取对应的数据源
				console.log('effectKeys:', effectKeys)
				// 可以基于这些信息进行更复杂的参数处理
				return {
					...params,
					// 添加额外的处理逻辑
					extraParam: 'custom_value'
				}
			},
			handle: (res) => {
				return res.data
			},
		},
	},
]

```
### 示例
:::demo

```vue
<template>
	<fly-el-form
		class="my-edit-form"
		model="form"
		:form-props="formProps"
		:form="originData"
		@submit="handleSubmit"
		:show-footer="true"
		enable-spin
	/>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
const originData: any = ref(null)
// 模拟接口
const mockApiRequest = async (params) => {
	return new Promise((resolve) => {
		setTimeout(() => {
			let data = []
			let key = params.product
			if (key === 1) {
				data = [
					{
						label: '类型一1',
						value: 1,
					},
					{
						label: '类型一2',
						value: 2,
					},
				]
			} else if (key === 2) {
				data = [
					{
						label: '类型二-1',
						value: 3,
					},
					{
						label: '类型二-2',
						value: 4,
					},
				]
			}
			resolve({
				data,
			})
		})
	})
}
originData.value = [
	{
		name: '产品系列',
		type: 'el-select',
		key: 'product',
		required: true,
		requiredType: 'number',
		effectKeys: ['type'],
		componentProps: {
			clearable: true,
		},
		source: {
			data: [
				{
					label: '类型一',
					value: 1,
				},
				{
					label: '类型二',
					value: 2,
				},
			],
		},
	},
	{
		name: '所属流程',
		type: 'el-select',
		key: 'type',
		required: true,
		requiredType: 'number',
		source: {
			effectKeys: ['product'],
			requestFunction: mockApiRequest,
			effectKeysHandle: ({ params, formValues, sourceData, effectKeys }) => {
				// 可以访问整个表单的值
				console.log('formValues:', formValues)
				// 可以访问所有数据源
				console.log('sourceData:', sourceData)
				// 可以访问当前影响的键值
				console.log('effectKeys:', effectKeys)
				// 可以基于这些信息进行更复杂的参数处理
				return {
					...params,
					// 添加额外的处理逻辑
					extraParam: 'custom_value'
				}
			},
			handle: (res) => {
				return res.data
			},
		},
	},
]

const formProps = ref({
	labelPosition: 'top',
})

const handleSubmit = (form: any) => {
	console.log('handleSubmit')
	console.log(form)
}
const handleReset = () => {
	console.log('handleReset')
}
</script>
```

:::
