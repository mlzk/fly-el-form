# 异步提交与校验

`submit()` 通过事件返回校验结果。`asyncSubmit()` 返回 Promise，不会再触发提交事件。校验失败时读取 `errors`，校验成功后再调用业务保存接口。

```js
async asyncSubmit() {
      const { valid, formValues,errors } = await this.$refs.form.asyncSubmit()
			console.log('校验结果：', valid)
			console.log('表单数据：', formValues)
			console.log('错误信息：', errors)
      ElMessage({
        message: valid ? '校验通过' : '校验失败',
        type: valid ? 'success' : 'error',
      })
    }
```

:::demo

```vue
<template>
  <div class="select-group-demo">
    <fly-el-form
      ref="form"
      :form="formConfig"
      @submit="handleSubmit"
    />
		<el-button @click="asyncSubmit">异步提交</el-button>
  </div>
</template>

<script>
import { ElMessage } from 'element-plus'

export default {
  name: 'SelectGroupDemo',
  data() {
    return {
      formConfig: [
        {
          name: 'text',
          type: 'el-input',
          key: 'text',
          required: true,
        }
      ]
    }
  },
  methods: {
    handleSubmit(formData) {
      console.log('表单数据：', formData)
    },
		async asyncSubmit() {
      const { valid, formValues,errors } = await this.$refs.form.asyncSubmit()
			console.log('校验结果：', valid)
			console.log('表单数据：', formValues)
			console.log('错误信息：', errors)
      ElMessage({
        message: valid ? '校验通过' : '校验失败',
        type: valid ? 'success' : 'error',
      })
    }
  }
  }
</script>
```	

:::