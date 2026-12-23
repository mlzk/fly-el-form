# 自动联动与失败重试

先选择省份，再选择城市。点击「回填浙江」模拟打开编辑记录，城市选项会随省份更新。点击「模拟失败」后再重试，观察加载状态和错误提示。示例使用本地模拟数据，无需后端。

:::demo

```vue
<template>
  <div>
    <FlyElForm ref="editor" v-model="values" :form="fields"
      :show-footer="false" :form-props="{ labelPosition: 'top' }"
      @source-error="onError" />
    <el-space wrap>
      <el-button @click="fill">回填浙江</el-button>
      <el-button @click="reload(true)">模拟失败</el-button>
      <el-button type="primary" @click="reload(false)">重试</el-button>
      <el-button @click="editor.reset()">重置</el-button>
    </el-space>
    <p role="status">{{ editor?.isSourceLoading('city') ? '正在加载城市…' : message }}</p>
    <p>当前选择：{{ values.province }} / {{ values.city || '未选城市' }}</p>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const editor = ref(null)
const values = ref({ province: '江苏', city: '' })
const message = ref('')
const cities = { 江苏: ['南京', '苏州'], 浙江: ['杭州', '宁波'] }
const option = value => ({ label: value, value })
let failNext = false

const fields = [
  {
    key: 'province', name: '省份', type: 'el-select',
    options: Object.keys(cities).map(option),
    componentEvents: { onChange: () => editor.value.setKeyValue('city', '') },
  },
  {
    key: 'city', name: '城市', type: 'el-select',
    source: {
      effectKeys: ['province'],
      autoRefresh: true,
      async requestFunction({ province }) {
        const fail = failNext
        failNext = false
        message.value = ''
        await new Promise(resolve => setTimeout(resolve, 500))
        if (fail) throw new Error('城市加载失败，请点击重试')
        return (cities[province] || []).map(option)
      },
      handle(rows) {
        message.value = '已加载 ' + rows.length + ' 个城市'
        return rows
      },
    },
  },
]

function fill() {
  editor.value.patchFormValues({ province: '浙江', city: '杭州' })
}
function reload(fail) {
  failNext = fail
  editor.value.updateRequestSource('city')
}
function onError({ error }) {
  message.value = error.message
}
</script>
```

:::

## 什么时候清空城市

`autoRefresh` 只刷新选项。上例通过省份控件的 `onChange` 清空城市，因此用户切换省份时需要重新选择。程序回填直接写入两个字段，保留记录中的城市。

## 如何处理慢请求

同一字段连续加载时，组件只采用最后一次请求的结果。旧请求仍可能在网络层完成。可以用 `isSourceLoading('city')` 查看当前请求状态，或用 [enableSpin](./enable-spin) 显示整张表单的加载遮罩。

[查看数据源参数](../api/#source) · [比较回填方法](../guide/methods)
