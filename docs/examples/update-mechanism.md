# 动态更新表单结构

先填写名称，再点「添加备注」。同名字段会保留输入。填写备注后移除它，再次添加时会使用配置中的默认值。观察下方模型即可确认旧值是否已移除。

:::demo

```vue
<template>
  <div>
    <el-button @click="toggle">{{ fields.length === 1 ? '添加备注' : '移除备注' }}</el-button>
    <FlyElForm v-model="model" :form="fields" :show-footer="false"
      :form-props="{ labelPosition: 'top' }" />
    <p>当前模型：{{ JSON.stringify(model) }}</p>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const model = ref({})
const name = { key: 'name', type: 'el-input', name: '名称', value: '' }
const note = { key: 'note', type: 'el-input', name: '备注', value: '待确认' }
const fields = ref([name])

function toggle() {
  fields.value = fields.value.length === 1 ? [name, note] : [name]
}
</script>
```

:::

## 选择更新方式

- **字段增删**。替换 `form` 数组或修改响应式配置中的 `children`。不需要给整个组件更换 `:key`。
- **暂时隐藏**。用 `hidden` 或 `visitable` 保留字段值。直接删除配置会移除字段值、校验规则、数据源和组件引用。
- **只改值**。用 `patchFormValues` 更新已有字段。若刚刚添加字段，先 `await nextTick()` 等待新配置生效，再调用实例方法。
- **更新选项**。静态选项可修改响应式 `source.data`，远程选项用 `updateRequestSource(key)` 重新获取。

[查看表单方法](../guide/methods) · [查看字段控制](../guide/linkage)
