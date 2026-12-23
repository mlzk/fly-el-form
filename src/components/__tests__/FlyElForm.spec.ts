import { parseForm } from '../fly-el-form/formParser'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { useFormValues } from '../../composables/useFormValues'
import { defineComponent, h, ref, nextTick, reactive } from 'vue'
import ElementPlus from 'element-plus'
import FlyElForm from '../fly-el-form/index.vue'

enableAutoUnmount(afterEach)
const input = (key: string, value?: unknown) => ({
	key,
	type: 'el-input',
	name: key,
	value,
})
function create(form: any[], props = {}) {
	return mount(FlyElForm, {
		props: { form, ...props },
		global: { plugins: [ElementPlus] },
	})
}
function deferred() {
	let resolve!: (value: unknown) => void
	const promise = new Promise((r) => {
		resolve = r
	})
	return { promise, resolve }
}

describe('表单状态', () => {
	it('替换配置时保留输入，删除旧字段、规则和实例，支持 hidden:false', async () => {
		const w = create([input('a'), { ...input('b'), required: true }])
		await w.find('input').setValue('keep')
		expect(w.vm.getComponentRefByKey('b')).toBeTruthy()
		await w.setProps({
			form: [input('a'), { ...input('c', 'new'), hidden: false }],
		})
		expect(w.vm.getFormValues()).toEqual({ a: 'keep', c: 'new' })
		expect(w.vm.rules).not.toHaveProperty('b')
		expect(w.vm.getComponentRefByKey('b')).toBeFalsy()
		expect(w.findAll('input')).toHaveLength(2)
	})
	it('不修改配置，重置嵌套值和隐藏字段，保留 0 和 false', async () => {
		const form = [
			{ key: 'count', type: 'el-input-number', value: 0 },
			{ key: 'flag', hidden: true, value: false },
			{ key: 'data', hidden: true, value: [{ n: 1 }] },
		]
		const w = create(form)
		w.vm.getFormValues().data[0].n = 2
		w.vm.setKeyValue('flag', true)
		w.vm.setKeyValue('count', 3)
		w.vm.reset()
		await nextTick()
		expect(w.vm.getFormValues()).toEqual({
			count: 0,
			flag: false,
			data: [{ n: 1 }],
		})
		expect(form[2].value).toEqual([{ n: 1 }])
		expect(form[0]).not.toHaveProperty('placeholder')
		expect(w.emitted('reset')).toHaveLength(1)
	})
	it('外部替换模型时清除残值，局部更新不重置其他字段', async () => {
		const w = create([input('a', 'default'), input('b')], {
			modelValue: { a: 'old', id: 1 },
		})
		await w.setProps({ modelValue: { b: 'new' } })
		expect(w.vm.getFormValues()).toEqual({ a: 'default', b: 'new' })
		w.vm.patchFormValues({ a: 'patched', missing: true })
		await nextTick()
		expect(w.emitted('update:modelValue')?.at(-1)?.[0]).toEqual({
			a: 'patched',
			b: 'new',
		})
	})
	it('监听嵌套配置变更，自定义更新事件不覆盖内部绑定', async () => {
		const callback = vi.fn()
		const form = reactive([
			{
				type: 'el-row',
				children: [
					{
						...input('q'),
						componentEvents: { 'onUpdate:modelValue': callback },
					},
				],
			},
		])
		const w = create(form)
		await w.find('input').setValue('text')
		expect(w.vm.getFormValues().q).toBe('text')
		expect(callback).toHaveBeenCalledWith('text')
		form[0].children.splice(0)
		await nextTick()
		expect(w.vm.getFormValues()).toEqual({})
	})
	it('校验失败与成功，异步提交不额外触发事件', async () => {
		const w = create([{ ...input('name'), required: true }])
		expect(await w.vm.asyncSubmit()).toMatchObject({
			valid: false,
			errors: { name: expect.any(Array) },
		})
		expect(w.emitted('submit')).toBeUndefined()
		w.vm.setFormValues({ name: 'ok' })
		await w.vm.submit()
		expect(w.emitted('submit')?.[0][0]).toMatchObject({
			valid: true,
			formValues: { name: 'ok' },
		})
	})
})
describe('数据源', () => {
	it('较慢的旧响应不会覆盖新值，远程 returnSource 可提交', async () => {
		const first = deferred()
		const requestFunction = vi
			.fn()
			.mockReturnValueOnce(first.promise)
			.mockResolvedValue(['new'])
		const w = create(
			[{ ...input('q'), source: { requestFunction, returnSource: true } }],
			{ enableSpin: true },
		)
		expect(w.find('.fly-form-spin-overlay').exists()).toBe(true)
		await w.vm.updateRequestSource('q')
		expect(w.vm.isSpinLoading).toBe(false)
		first.resolve(['old'])
		await flushPromises()
		expect((await w.vm.asyncSubmit()).sourceData).toEqual({ q: ['new'] })
	})
	it('配置替换后初始化新数据源，删除字段使旧请求失效', async () => {
		const first = deferred()
		const w = create([
			{ ...input('a'), source: { requestFunction: () => first.promise } },
		])
		await w.setProps({
			form: [{ ...input('b'), source: { requestFunction: async () => [2] } }],
		})
		first.resolve([1])
		await flushPromises()
		expect(w.vm.sourceData).toEqual({ b: [2] })
	})
	it('手动覆盖优先，未知请求不会卡住 loading', async () => {
		const pending = deferred()
		const w = create(
			[{ ...input('a'), source: { requestFunction: () => pending.promise } }],
			{ enableSpin: true },
		)
		await w.vm.updateSource([{ key: 'a', value: [0] }])
		await w.vm.updateRequestSource('missing')
		pending.resolve([1])
		await flushPromises()
		expect(w.vm.sourceData.a).toEqual([0])
		expect(w.vm.isSpinLoading).toBe(false)
	})
})

describe('组件集成', () => {
	it('两个下拉框同一轮修改，分别携带依赖参数并刷新', async () => {
		const a = vi.fn().mockResolvedValue([])
		const b = vi.fn().mockResolvedValue([])
		const w = create([
			{ key: 'first', type: 'el-select', effectKeys: ['a'] },
			{ key: 'second', type: 'el-select', effectKeys: ['b'] },
			{
				...input('a'),
				source: {
					requestFunction: a,
					effectKeys: ['first'],
					params: { id: 1 },
				},
			},
			{ ...input('b'), source: { requestFunction: b, effectKeys: ['second'] } },
		])
		const selects = w.findAllComponents({ name: 'ElSelect' })
		selects[0].vm.$emit('update:modelValue', 0)
		selects[1].vm.$emit('update:modelValue', 'B')
		await flushPromises()
		expect(a).toHaveBeenLastCalledWith({ id: 1, first: 0 })
		expect(b).toHaveBeenLastCalledWith({ second: 'B' })
	})
	it('请求失败可观察、可重试，挂起期间回填不丢失', async () => {
		const error = new Error('offline')
		const requestFunction = vi
			.fn()
			.mockRejectedValueOnce(error)
			.mockResolvedValue([1])
		const w = create([{ ...input('a'), source: { requestFunction } }], {
			enableSpin: true,
		})
		expect(w.vm.isSourceLoading('a')).toBe(true)
		w.vm.setFormValues({ a: 'edited' })
		await flushPromises()
		expect(w.emitted('source-error')?.[0]).toEqual([{ key: 'a', error }])
		expect(w.vm.isSourceLoading('a')).toBe(false)
		await w.vm.updateSource([{ key: 'a' }])
		expect(w.vm.getFormValues().a).toBe('edited')
		expect(w.vm.sourceData.a).toEqual([1])
	})
	it('修改布局不会重复请求，修改参数会刷新，保留手动设置的选项', async () => {
		const requestFunction = vi.fn().mockResolvedValue([])
		const field = reactive({
			...input('a'),
			source: { params: { page: 1 }, requestFunction },
		})
		const w = create([field, input('b')])
		await w.vm.updateSource([{ key: 'b', value: [1] }])
		field.name = 'new'
		await nextTick()
		expect(requestFunction).toHaveBeenCalledTimes(1)
		expect(w.vm.sourceData.b).toEqual([1])
		field.source.params.page = 2
		await flushPromises()
		expect(requestFunction).toHaveBeenCalledTimes(2)
		expect(requestFunction).toHaveBeenLastCalledWith({ page: 2 })
	})
	it('搜索模式不会修改调用方的 formProps 或显示遮罩', async () => {
		const formProps = Object.freeze({ inline: false })
		const w = create(
			[{ ...input('a'), source: { requestFunction: async () => [] } }],
			{ model: 'search', formProps, enableSpin: true },
		)
		expect(w.find('form').classes()).toContain('el-form--inline')
		expect(w.vm.isSpinLoading).toBe(false)
		expect(w.text()).toContain('搜索')
	})
	it('日期输入、单选值 0 和上传列表可回写', async () => {
		const success = vi.fn()
		const w = create([
			{ key: 'date', type: 'el-date-picker' },
			{
				key: 'pick',
				type: 'el-radio-group',
				showValue: 'id',
				options: [{ id: 0, label: 'zero' }],
			},
			{
				key: 'file',
				type: 'el-upload',
				componentProps: { action: '#' },
				componentEvents: { 'on-success': success },
			},
		])
		const date = new Date(2026, 0, 1)
		w.findComponent({ name: 'ElDatePicker' }).vm.$emit(
			'update:modelValue',
			date,
		)
		expect(w.findComponent({ name: 'ElRadio' }).props('value')).toBe(0)
		const upload = w.findComponent({ name: 'ElUpload' })
		const files = [{ name: 'abc', uid: 1 }]
		upload.props('onSuccess')({}, files[0], files)
		await nextTick()
		expect(success).toHaveBeenCalledOnce()
		expect(w.vm.getFormValues()).toMatchObject({ date, file: files })
		upload.vm.$emit('update:fileList', [])
		expect(w.vm.getFormValues().file).toEqual([])
	})
	it('动态新增的请求使用同一批新增字段的默认值', async () => {
		const requestFunction = vi.fn().mockResolvedValue([])
		const w = create([])
		await w.setProps({
			form: [
				input('p', 'initial'),
				{ ...input('q'), source: { effectKeys: ['p'], requestFunction } },
			],
		})
		expect(requestFunction).toHaveBeenCalledWith({ p: 'initial' })
	})
	it('同一行外和行内的重复字段都会报错', () => {
		expect(() =>
			parseForm([input('a'), { type: 'el-row', children: [input('a')] }]),
		).toThrow('Duplicate form item key: a')
	})
})

it('可选自动联动同时支持用户输入与程序回填，避免重复触发', async () => {
	const requestFunction = vi.fn().mockResolvedValue([])
	const w = create([
		{ ...input('a'), effectKeys: ['b'] },
		{
			...input('b'),
			source: { requestFunction, effectKeys: ['a'], autoRefresh: true },
		},
	])
	await w.find('input').setValue('one')
	await flushPromises()
	expect(requestFunction).toHaveBeenCalledTimes(2)
	w.vm.patchFormValues({ a: 'two' })
	await flushPromises()
	expect(requestFunction).toHaveBeenCalledTimes(3)
	expect(requestFunction).toHaveBeenLastCalledWith({ a: 'two' })
})

it('真实父子 v-model 往返和自定义组件注入同步，替换日期时保留新值', async () => {
	const model = ref<Record<string, any>>({ date: new Date(2026, 1, 1) })
	const fields = [
		input('text', 'start'),
		{ key: 'date', hidden: true as const },
		{ key: 'extra', type: 'custom-preview' },
	]
	const preview = defineComponent({
		setup() {
			const values = useFormValues<{ text: string }>()
			return () => h('span', { class: 'preview' }, values.value.text)
		},
	})
	const w = mount(
		{
			setup: () => () =>
				h(FlyElForm, {
					form: fields,
					modelValue: model.value,
					'onUpdate:modelValue': (values) => {
						model.value = values
					},
				}),
		},
		{
			global: {
				plugins: [ElementPlus],
				components: { CustomPreview: preview },
			},
		},
	)
	await w.find('input').setValue('changed')
	expect(model.value.text).toBe('changed')
	expect(w.find('.preview').text()).toBe('changed')
	model.value.text = 'parent'
	await nextTick()
	expect(w.find('.preview').text()).toBe('parent')
	const date = new Date(2026, 2, 1)
	model.value = { date }
	await nextTick()
	expect(w.find('.preview').text()).toBe('start')
	expect(w.findComponent(FlyElForm).vm.getFormValues().date).toEqual(date)
})
