import { h, resolveComponent, type VNodeRef } from 'vue'
import { owns, requireTypes } from './formParser'
import type { FormItem, FormValues } from './types'

export interface FieldContext {
	values: FormValues
	sourceData: FormValues
	strict: boolean
	setComponentRef: (key: string) => VNodeRef
	refreshLinked: (keys: string[], changedKey: string) => void
}
function options(item: FormItem, rows: any[], type: string) {
	if (!Array.isArray(rows)) return []
	return rows.map((row) => {
		const id = row[item.showValue || 'value']
		const label = row[item.showName || 'label']
		return h(
			resolveComponent(type),
			{
				key: id,
				value: item.custom?.returnObject ? row : id,
				...(type === 'el-option' ? { label } : {}),
				disabled: row.disabled,
				...item.optionProps,
			},
			{ default: () => (item.optionSlot ? item.optionSlot(row, h) : label) },
		)
	})
}
function select(item: FormItem, attrs: FormValues, data: any) {
	if (item.custom?.returnObject) attrs.valueKey = item.showValue || 'value'
	if (item.type === 'el-select-v2') {
		attrs.options = Array.isArray(data) ? data : []
		return h(
			resolveComponent(item.type),
			attrs,
			item.optionSlot
				? { default: (scope: any) => item.optionSlot!(scope, h) }
				: undefined,
		)
	}
	return h(resolveComponent(item.type), attrs, {
		default: () =>
			item.custom?.group
				? Object.entries(data).map(([label, rows]) =>
						h(
							resolveComponent('el-option-group'),
							{ key: label, label },
							{ default: () => options(item, rows as any[], 'el-option') },
						),
					)
				: options(item, data, 'el-option'),
	})
}
function upload(
	item: FormItem,
	attrs: FormValues,
	update: (value: unknown) => void,
) {
	const slots: Record<string, (scope?: any) => unknown> = {}
	for (const name of ['default', 'trigger', 'tip'] as const) {
		const slot = item.uploadSlots?.[name]
		if (slot) slots[name] = () => slot(h)
	}
	if (item.uploadSlots?.file)
		slots.file = (scope: any) => item.uploadSlots!.file!(scope, h)
	if (item.uploadSlots?.fileList)
		slots.fileList = (scope: any) => item.uploadSlots!.fileList!(scope, h)
	if (!slots.default && !slots.trigger)
		slots.default = () =>
			h(
				resolveComponent('el-button'),
				{ type: 'primary' },
				{ default: () => '点击上传' },
			)
	const list = Array.isArray(attrs.modelValue) ? attrs.modelValue : []
	// ElUpload 会同步回传 fileList，已规范化的数组必须保持引用稳定。
	const fileList = list.some((file: unknown) => typeof file === 'string')
		? list.map((file: any, i: number) =>
				typeof file === 'string'
					? { name: file, url: file, uid: -1 - i }
					: file,
			)
		: list
	const onSuccess = attrs.onSuccess ?? attrs['on-success']
	const onUpdate = attrs['onUpdate:fileList'] ?? attrs['onUpdate:file-list']
	return h(
		resolveComponent(item.type),
		{
			ref: attrs.ref,
			fileList,
			...item.componentProps,
			...item.componentEvents,
			'onUpdate:fileList': (files: any[]) => {
				update(files)
				onUpdate?.(files)
			},
			onSuccess: (response: any, file: any, files: any[]) => {
				update(Array.isArray(files) ? files : [...fileList, file])
				onSuccess?.(response, file, files)
			},
		},
		slots,
	)
}
export function renderField(item: FormItem, ctx: FieldContext) {
	const { key, type } = item
	if (ctx.strict && !owns(requireTypes, type))
		return h(
			'span',
			{ style: { color: 'red' } },
			"Unaccepted component types '" + type + "'",
		)
	const data = ctx.sourceData[key] ?? []
	const attrs: FormValues = {
		ref: ctx.setComponentRef(key),
		modelValue: ctx.values[key],
		placeholder: item.placeholder,
		...(type === 'el-cascader' ? { options: data } : {}),
		...(['el-transfer', 'AutoComplete'].includes(type) ? { data } : {}),
		...item.componentProps,
		...item.componentEvents,
	}
	const customUpdate = attrs['onUpdate:modelValue']
	function update(value: unknown) {
		ctx.values[key] = value
		if (item.effectKeys?.length) ctx.refreshLinked(item.effectKeys, key)
		customUpdate?.(value)
	}
	attrs['onUpdate:modelValue'] = update
	switch (type) {
		case 'el-select':
		case 'el-select-v2':
			return select(item, attrs, item.options ?? data)
		case 'el-checkbox-group':
		case 'el-radio-group':
			return h(resolveComponent(type), attrs, {
				default: () =>
					options(
						item,
						data.length ? data : (item.options ?? []),
						type === 'el-radio-group' ? 'el-radio' : 'el-checkbox',
					),
			})
		case 'el-upload':
			return upload(item, attrs, update)
		default:
			return h(
				resolveComponent(type),
				attrs,
				item.slot ? { default: () => item.slot(h) } : undefined,
			)
	}
}
