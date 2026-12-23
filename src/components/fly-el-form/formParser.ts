import type { FormItem, FormSchema, FormValues, Source } from './types'
export const requireTypes: Record<string, string> = {
	'el-select-v2': 'string',
	'el-transfer': 'array',
	'el-upload': 'array',
	'el-time-picker': 'date',
	'el-autocomplete': 'string',
	'el-input': 'string',
	'el-input-number': 'number',
	'el-radio': 'boolean',
	'el-radio-group': 'string',
	'el-checkbox': 'boolean',
	'el-checkbox-group': 'array',
	'el-switch': 'boolean',
	'el-select': 'string', // 默认
	'el-time-select': 'string',
	'el-date-picker': 'date', // 默认
	'el-cascader': 'array',
	'el-rate': 'number',
	'el-slider': 'number',
	'el-color-picker': 'string',
}
export function owns(obj: object, key: string) {
	return Object.prototype.hasOwnProperty.call(obj, key)
}

function validation(item: FormItem) {
	const rules = [...(item.rules || [])]
	if (item.required) {
		const select = ['el-select', 'el-select-v2'].includes(item.type)
		const type =
			item.requiredType ??
			(select && item.componentProps?.multiple
				? 'array'
				: select && item.custom?.returnObject
					? 'object'
					: requireTypes[item.type] || 'string')
		rules.unshift({
			required: true,
			message: promptFor(item),
			trigger: 'change',
			type,
		})
	}
	return rules
}

function promptFor(item: FormItem) {
	return (
		(['el-input', 'el-input-number'].includes(item.type)
			? '请填写'
			: '请选择') + (item.name ?? '')
	)
}

const emptySource: Source = Object.freeze({})

export function parseForm(form: FormSchema) {
	const defaults: FormValues = {}
	const rules: Record<string, any[]> = {}
	const names: Record<string, string> = {}
	const sources = new Map<string, Source>()
	const returnKeys: string[] = []
	function visit(items: FormSchema): FormSchema {
		return items.map((item) => {
			if (item.type === 'el-row')
				return { ...item, children: visit(item.children ?? []) }
			if (item.type === 'title' || item.type === 'Title') return { ...item }
			if (!item.type && !item.hidden)
				throw new Error('form item type is required.')
			const key = item.key
			if (typeof key !== 'string' || !key.trim() || key === '__proto__')
				throw new Error('form item key is required.')
			if (owns(defaults, key))
				throw new Error('Duplicate form item key: ' + key)
			const field: FormItem = { ...item, key, type: item.type ?? 'el-input' }
			defaults[key] = owns(field, 'value')
				? field.value
				: field.type === 'el-input-number'
					? null
					: field.type === 'el-checkbox-group'
						? []
						: undefined
			names[key] = field.name ?? key
			const fieldRules = validation(field)
			if (fieldRules.length) rules[key] = fieldRules
			sources.set(key, field.source ?? emptySource)
			if (field.source?.returnSource) returnKeys.push(key)
			field.placeholder ??= promptFor(field)
			return field
		})
	}
	const content = visit(form ?? [])
	return { defaults, rules, names, sources, returnKeys, content }
}
