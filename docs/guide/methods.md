# 表单方法

通过 `ref` 获取表单实例。首次挂载时，`v-model` 优先于字段的 `value`。在下面的示例中，先修改名称，再依次试用局部更新、整体回填和重置。

| 目标 | 方法 | 对其他字段的影响 |
| --- | --- | --- |
| 只改数量 | `patchFormValues({ count: 3 })` | 保留当前名称 |
| 换一条记录 | `setFormValues({ count: 8 })` | 名称恢复到初始值 |
| 撤销编辑 | `reset()` | 恢复初始名称和数量 0，清除校验提示 |
| 只改名称 | `setKeyValue('name', '新名称')` | 保留当前数量 |

:::demo

```vue
<template>
  <div>
    <FlyElForm ref="editor" v-model="values" :form="fields" :show-footer="false"
      :form-props="{ labelPosition: 'top' }" @submit="onSubmit" />
    <el-space wrap>
      <el-button @click="editor.patchFormValues({ count: 3 })">局部更新</el-button>
      <el-button @click="editor.setFormValues({ count: 8 })">整体回填</el-button>
      <el-button @click="editor.reset()">重置</el-button>
      <el-button @click="editor.getComponentRefByKey('name')?.focus()">聚焦名称</el-button>
      <el-button type="primary" @click="editor.submit()">提交</el-button>
    </el-space>
    <p>当前值：{{ values.name || '未填写' }} × {{ values.count }}</p>
    <p v-if="result" role="status">上次提交：{{ result }}</p>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const editor = ref(null)
const values = ref({ name: '笔记本', count: 0 })
const result = ref('')
const fields = [
  { key: 'name', name: '名称', type: 'el-input', required: true },
  { key: 'count', name: '数量', type: 'el-input-number', value: 0 },
]
function onSubmit({ valid, formValues }) {
  result.value = valid ? JSON.stringify(formValues) : '请检查必填字段'
}
</script>
```

:::

## 读取与校验

`getFormValues()` 返回当前响应式对象。调用 `getFormRef()` 可访问底层 ElForm。字段被隐藏或删除后，`getComponentRefByKey(key)` 返回 `null`。

- 需要监听提交事件时，调用 `submit()`。
- 需要在当前函数里判断结果时，使用 `await editor.value.asyncSubmit()`。它不会再触发提交事件。
- 只清除错误提示时，调用 `clearValidate()`。传入字段名或字段名数组可以限定范围。

## 更新选项

```js
// 覆盖选项，不改当前字段值
await editor.value.updateSource([
  { key: 'city', value: [{ label: '杭州', value: '杭州' }] },
])
// 使用已配置的 requestFunction 再次请求
await editor.value.updateRequestSource('city')
```

[体验数据源联动与重试](../examples/linked-fields) · [全部实例方法](../api/#method)
