# 表单事件

| 事件名称 | 说明         | 回调参数 |
| :------- | :----------- | :------- |
| submit   | 表单提交事件 | formData |
| update:modelValue | 回传当前模型 | 表单数据对象 |
| source-error | 当前数据源请求或处理失败 | { key, error } |
| reset    | 表单重置事件 |          |


## submit

调用 `submit()` 后，无论校验是否通过，都会触发一次事件。`asyncSubmit()` 直接返回结果，不触发该事件。校验失败时结果包含 `errors`，设置了 `source.returnSource` 时包含对应的 `sourceData`。

```js
function handleSubmit({ valid, formValues, errors, sourceData }) {
  if (!valid) return
  console.log(formValues, sourceData)
}
```

## source-error

监听 `@source-error="handleSourceError"` 获取失败字段和错误。请求被后续请求替代、被手动赋值覆盖或字段已删除时，旧响应不会再写入，也不会触发错误事件。

## reset

表单触发重置时的回调函数，无参数

### 示例
:::demo

```vue
<template>
	<FlyElForm
		model="search"
		:form="originData"
		@submit="handleSubmit"
		@reset="handleReset"
	/>
</template>
<script setup lang="ts">
import { ref } from 'vue'

const originData = ref([
	{
		name: 'formItemName',
		type: 'el-input',
		key: 'formItemName',
		required: true,
		value: '',
		style: {
			width: '300px',
		}
	},
])

const handleSubmit = (form) => {
	console.log('handleSubmit')
	console.log('form', form)
}
const handleReset = () => {
	console.log('handleReset')
}
</script>
```

:::