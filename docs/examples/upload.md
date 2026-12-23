# 文件上传

上传字段使用 `el-upload`，模型值是文件列表。下面的示例只在浏览器中模拟上传，不发送文件。试着选择文件、移除单项、回填已有文件，再重置表单。

## 基础上传与回填

:::demo

```vue
<template>
  <div>
    <FlyElForm ref="editor" v-model="model" :form="fields" :show-footer="false"
      :form-props="{ labelPosition: 'top' }" />
    <el-space wrap>
      <el-button @click="fill">回填已有文件</el-button>
      <el-button @click="editor.reset()">重置</el-button>
      <el-button type="primary" @click="check">校验文件</el-button>
    </el-space>
    <p role="status">已选 {{ model.files.length }} 个文件。{{ message }}</p>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const editor = ref(null)
const model = ref({ files: [] })
const message = ref('')
watch(() => model.value.files, () => { message.value = '' }, { deep: true })

const fields = [{
  type: 'el-upload', key: 'files', name: '附件', required: true,
  componentProps: {
    multiple: true,
    httpRequest: async ({ file }) => ({ name: file.name }),
  },
  uploadSlots: {
    trigger: h => h('button', { type: 'button', class: 'el-button' }, '选择文件'),
    tip: h => h('div', { class: 'el-upload__tip' }, '仅本地模拟，可多选'),
  },
}]

function fill() {
  editor.value.patchFormValues({
    files: [{ name: '使用说明.pdf', uid: 1, status: 'success' }],
  })
}
async function check() {
  const { valid } = await editor.value.asyncSubmit()
  message.value = valid ? '校验通过' : '请至少选择一个文件'
}
</script>
```

:::

## 图片与拖拽上传

图片列表可设置 `listType: 'picture-card'`。拖拽时将 `drag` 设为真，并在默认插槽内提示操作。这里同样使用本地模拟。

:::demo

```vue
<template>
  <FlyElForm :form="fields" :show-footer="false"
    :form-props="{ labelPosition: 'top' }" />
</template>

<script setup>
const httpRequest = async ({ file }) => ({ name: file.name })
const fields = [
  {
    type: 'el-upload', key: 'images', name: '图片预览', value: [],
    componentProps: { listType: 'picture-card', accept: 'image/*', httpRequest },
    uploadSlots: { default: h => h('span', '选择图片') },
  },
  {
    type: 'el-upload', key: 'attachments', name: '拖拽上传', value: [],
    componentProps: { drag: true, multiple: true, httpRequest },
    uploadSlots: { default: h => h('span', '拖入文件或点击选择') },
  },
]
</script>
```

:::

## 自定义上传方法

真实项目可以用 `componentProps.action` 指定上传地址，或通过 `componentProps.httpRequest` 自定义请求。返回 Promise 时由 ElUpload 处理成功和失败，避免再手动调用一次回调。

```js
async function httpRequest({ file }) {
  const body = new FormData()
  body.append('file', file)
  const response = await fetch('/api/files', { method: 'POST', body })
  if (!response.ok) throw new Error('上传失败')
  return response.json()
}
```

将示例中的路径和字段名替换为业务接口约定。保存业务数据前，检查文件状态并按接口要求提取文件 ID 或 URL。必填校验只检查列表是否有值。

## 自定义文件列表项

`file` 插槽收到的是作用域对象，通过 `scope.file` 访问文件。替换默认列表项后，需要自行提供所需的操作按钮。

```js
const uploadSlots = {
  file: ({ file }, h) => h('span', file.name + ' · ' + file.status),
  tip: h => h('small', '请在上传完成后保存'),
}
```

[上传插槽参数](../api/#uploadslots) · [表单方法](../guide/methods)
