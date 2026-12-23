---
title: API 参考
pageClass: fly-api
---

# API 参考

`form` 定义字段结构，`v-model` 保存当前值，`ref` 用于回填、校验和刷新选项。以下说明对应本地源码 **0.0.34**，已发布版本可能不包含所有功能。

[字段配置](#form) · [数据源](#source) · [实例方法](#method) · [提交结果](#events) · [交互示例](../examples/linked-fields)

## 组件属性 {#props}

| 属性 | 类型 | 用途与默认值 |
| --- | --- | --- |
| `form` | FormSchema | 必传。由字段、行和标题组成的数组 |
| `v-model` | 对象 | 对应 `modelValue`，默认空对象。初始化时传入值优先于字段默认值 |
| `model` | 字符串 | 默认 `form`。设为 `search` 时使用行内布局和搜索按钮 |
| `status` | 字符串 | 默认 `create`。影响提交文案并传给 `visitable`。设为 `view` 不会自动禁用控件 |
| `strict` | 布尔值 | 默认关闭。开启后只渲染[内置控件](#type) |
| `enableSpin` | 布尔值 | 默认关闭。仅在表单模式下为数据源请求显示[加载遮罩](../examples/enable-spin) |
| `singleStepErrorTip` | 布尔值 | 搜索模式默认汇总校验失败的字段名。开启后只提示第一条错误 |

### 布局与操作

| 属性 | 说明 |
| --- | --- |
| `inlineBlock` | 默认关闭。开启后省略普通字段外层行容器，可配合 `formProps.inline` 使用 |
| `formProps` | 传给 ElForm 的属性。扩展属性 `hideLabel` 可隐藏标签 |
| `formEvents` | 传给 ElForm 的事件，如 `onValidate` |
| `formItemProps` | 所有 ElFormItem 的默认属性，字段级同名配置优先 |
| `formRowProps` | 行及底部按钮行的默认属性，默认 `{ gutter: 10 }` |
| `formColProps` | 行内字段的默认列宽，默认 `{ xs: 24, sm: 12, md: 12, lg: 6 }` |
| `showFooter` | 默认开启。控制表单底部按钮行。搜索模式需传入空的 `action` 数组隐藏按钮 |
| `footerRowProps` | 覆盖底部按钮行属性，默认靠右 |
| `action` | 默认按 `['submit', 'reset']` 的顺序显示按钮 |
| `actionProps` | 按按钮名配置文案、属性和事件，见[按钮配置](#actionprops) |

## 字段配置 {#form}

数据字段需要非空且全表唯一的 `key`，行和标题可省略。替换配置时保留同名字段的当前值，移除已删除字段的数据、规则和引用。[动态配置示例](../examples/update-mechanism)

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `key` | 字符串 | 模型属性名，例如 `quantity` |
| `type` | 字符串 | 组件注册名，例如 `el-input-number`。纯隐藏字段可省略 |
| `name` | 字符串 | 标签文字，也用于生成占位符和校验提示 |
| `value` | 任意值 | 未指定时，数字输入框为 `null`，多选框组为 `[]`，其他字段为 `undefined` |
| `placeholder` | 字符串 | 覆盖自动生成的输入提示 |
| `hidden` | 布尔值 | 为真时不渲染，值仍保留在提交数据中 |
| `visitable` | 函数 | `(status, values) => boolean`，返回真时显示。见[字段控制](../guide/linkage) |
| `required` | 布尔值 | 在自定义规则前添加必填规则 |
| `requiredType` | 字符串 | 指定必填校验的数据类型，不会转换字段值 |
| `rules` | 数组 | 自定义[校验规则](#rules) |
| `source` | 对象 | [静态选项或远程请求](#source) |
| `effectKeys` | 字符串数组 | 用户更新此字段时需要重新请求的目标字段 |

### 组件与插槽

| 字段 | 说明 |
| --- | --- |
| `componentProps` | 控件属性，如 `clearable`。行节点上用于配置 ElRow |
| `componentEvents` | 控件事件，如 `onChange`。自定义 `'onUpdate:modelValue'` 在内部赋值后执行 |
| `formItemProps` | 覆盖当前 ElFormItem 的属性，例如 `labelWidth` |
| `colProps` | 行内字段外层 ElCol 的属性，见[布局示例](../guide/layout) |
| `children` | `el-row` 下的字段或嵌套行 |
| `class` | 字段、行或标题的类名 |
| `style` | 行或标题样式。控件样式用 `componentProps.style` |
| `tips` | 标签旁的提示文字，需要注册 QuestionFilled 图标 |
| `tipLabelProps` | 提示弹层的属性 |
| `slot` | 普通控件的默认插槽，接收 Vue 的 `h` 函数 |
| `optionSlot` | 自定义[选择器](#select)选项内容 |
| `uploadSlots` | [上传控件插槽](#uploadslots) |

## 内置类型 {#type}

下表列出严格模式接受的控件名和默认必填校验类型。自定义组件需全局注册并关闭 `strict`，通过 `modelValue` 和 `update:modelValue` 绑定值。

| 类型 | 控件 |
| --- | --- |
| `string` | el-input、el-autocomplete、el-select、el-select-v2、el-radio-group、el-time-select、el-color-picker |
| `number` | el-input-number、el-rate、el-slider |
| `boolean` | el-switch、el-checkbox、el-radio |
| `array` | el-checkbox-group、el-cascader、el-transfer、el-upload |
| `date` | el-date-picker、el-time-picker |

选择器多选时自动按数组校验，单选返回对象时按对象校验。日期范围、格式化日期和数字选项可用 `requiredType` 指定实际类型。布局节点使用 `el-row`、`Title` 或 `title`。

## 数据源与联动 {#source}

省份字段的 `effectKeys: ['city']` 表示刷新城市。城市字段的 `source.effectKeys: ['province']` 表示请求携带省份。需要程序回填也联动时，在城市数据源上开启 `autoRefresh` 即可。

| source 属性 | 说明 |
| --- | --- |
| `data` | 静态选项数组或分组对象。配置请求时作为初始数据 |
| `requestFunction` | `async (params) => options`，初始化和刷新时调用 |
| `params` | 静态请求参数。同名依赖值会覆盖静态参数 |
| `effectKeys` | 从当前模型读取的参数名数组 |
| `effectKeysHandle` | 有依赖时接收 `{ params, formValues, sourceData, effectKeys }`，返回最终参数 |
| `autoRefresh` | 默认关闭。开启后依赖值变化会刷新选项，包括回填和重置。不会自动清空已选值 |
| `handle` | `(response, params, formValues) => options`，转换响应，支持异步处理 |
| `returnSource` | 将该字段完整数据源放入提交结果的 `sourceData` |

同一字段只有最新请求能写入。手动覆盖或移除字段会使旧响应失效。失败时可监听 `source-error` 并调用 `updateRequestSource(key)` 重试。[体验联动与重试](../examples/linked-fields)

## 选择器 {#select}

| 字段 | 说明 |
| --- | --- |
| `options` | 静态选项数组。选择器优先使用它，需要远程刷新时只配置 `source` |
| `showName` | 普通选择器和单选、多选框组的显示键，默认 `label` |
| `showValue` | 选项值的键名，默认 `value` |
| `optionProps` | 传给普通选项、单选框或多选框的属性 |
| `custom.group` | 普通选择器按组名渲染分组对象 |
| `custom.returnObject` | 普通选择器将选中对象写入模型。要返回全部选项请用 `source.returnSource` |
| `optionSlot` | 普通选择器接收 `(option, h)`，虚拟选择器接收 `(scope, h)`，从 `scope.item` 读取选项 |

```js
const department = {
  type: 'el-select', key: 'department', name: '部门',
  showName: 'name', showValue: 'id',
  custom: { group: true, returnObject: true },
  source: { data: { 技术部: [{ id: 0, name: '前端组' }] } },
  optionSlot: (item, h) => h('strong', item.name),
}
```

[分组选择](../examples/select) · [虚拟选择器](../examples/select-v2) · [提交额外数据](../examples/extra-data)

## 上传插槽 {#uploadslots}

`el-upload` 将文件列表写入字段值。以下渲染函数配置在 `uploadSlots` 下。[查看上传示例](../examples/upload)

| 插槽 | 参数与用途 |
| --- | --- |
| `default` | `(h)`，上传入口。与 trigger 均省略时显示默认按钮 |
| `trigger` | `(h)`，自定义文件选择按钮 |
| `tip` | `(h)`，格式或大小提示 |
| `file` | `(scope, h)`，通过 `scope.file` 访问文件 |
| `fileList` | 透传给底层组件，是否渲染取决于组件版本。自定义单项请使用 `file` |

## 校验规则 {#rules}

`rules` 是规则数组。用 `message` 设置提示，`trigger` 常用 `blur` 或 `change`。可以用 `pattern` 匹配字符串，也可以提供校验函数。

```js
const rules = [{
  trigger: 'blur',
  validator(_rule, value, callback) {
    if (value < 1) return callback(new Error('数量至少为 1'))
    callback()
  },
}]
```

[字段校验示例](../guide/rules) · [Element Plus 表单属性和校验](https://element-plus.org/zh-CN/component/form.html)

## 按钮配置 {#actionprops}

按 `action` 中的名称设置 `actionProps`。为内置按钮提供 `onClick` 会替换默认行为。[表单操作](../guide/action)

```js
const action = ['submit', 'reset', 'preview']
const actionProps = {
  submit: { text: '保存草稿' },
  preview: {
    text: '预览',
    componentProps: { type: 'info' },
    componentEvents: { onClick: () => console.log('预览') },
  },
}
```

## 实例方法 {#method}

用 `<FlyElForm ref="editor" :form="fields" />` 绑定实例，挂载后通过 `editor.value` 调用。

| 方法 | 行为 |
| --- | --- |
| `submit()` | 异步校验，成功或未通过时触发一次 `submit` 事件 |
| `asyncSubmit()` | 返回 `Promise<SubmitResult>`，不触发提交事件 |
| `reset()` | 恢复字段初始值，清除校验提示并触发 `reset` |
| `setFormValues(data)` | 先恢复初始值，再回填已有字段 |
| `patchFormValues(data)` | 只更新传入的已有字段，其余值保持不变 |
| `setKeyValue(key, value)` | 更新一个已有字段 |
| `getFormValues()` | 返回当前响应式模型，直接修改会影响表单 |
| `clearValidate(keys?)` | 清除指定字段或全部校验提示，可传键名或键名数组 |
| `updateSource(items)` | 传入 `[{ key, value }]` 手动覆盖数据源，省略 `value` 时重新请求 |
| `updateRequestSource(keys)` | 重新请求一个或多个字段，接收键名或键名数组 |
| `isSourceLoading(key)` | 返回该字段是否有尚未完成的有效请求 |
| `getFormRef()` | 获取底层 ElForm 实例 |
| `getComponentRefByKey(key)` | 获取字段组件实例，未渲染或已移除时返回 `null` |

整体替换 `v-model` 时，省略的配置字段恢复配置默认值，省略的额外属性会被移除。首次挂载时传入的字段值会作为重置基准。[体验回填与重置](../guide/methods)

## 事件与提交结果 {#events}

| 事件 | 参数 |
| --- | --- |
| `update:modelValue` | 当前模型，用于双向绑定 |
| `submit` | 校验结果对象，结构见下方 |
| `reset` | 无参数 |
| `source-error` | `{ key, error }`，对应请求或数据处理失败的字段和错误 |

`SubmitResult` 包含 `valid` 和 `formValues`。校验未通过时还包含 `errors`。启用 `source.returnSource` 的字段会出现在 `sourceData` 中。提交执行校验，不会自动发送保存请求。

## TypeScript {#typescript}

```ts
import { ref } from 'vue'
import type { FlyElFormInstance, FormSchema, SubmitResult } from 'fly-el-form'

const editor = ref<FlyElFormInstance>()
const fields: FormSchema = [
  { key: 'count', name: '数量', type: 'el-input-number', value: 0 },
]
async function save() {
  if (!editor.value) return
  const result: SubmitResult = await editor.value.asyncSubmit()
  if (result.valid) console.log(result.formValues)
}
```

还可导入 `FormItem`、`FormValues` 和 `Source` 类型。自定义字段组件在 FlyElForm 内调用 `useFormValues<T>()` 可获取当前模型的响应式引用。[自定义组件示例](../examples/custom-component)
