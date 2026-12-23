import {
	computed,
	nextTick,
	provide,
	ref,
	shallowRef,
	watch,
	toRaw,
	type ShallowRef,
} from 'vue'
import type { FormInstance } from 'element-plus'
import { FormValuesSymbol } from '../../composables/useFormValues'
import { parseForm, owns } from './formParser'
import type { FormSchema, FormValues } from './types'

// 只复制数据容器。文件、组件实例等保留原型和身份。
function snapshot(value: any, seen = new WeakMap<object, any>()): any {
	if (value instanceof Date) return new Date(value.getTime())
	if (!value || typeof value !== 'object') return value
	if (seen.has(value)) return seen.get(value)
	if (
		!Array.isArray(value) &&
		Object.getPrototypeOf(value) !== Object.prototype
	)
		return value
	const copy = Array.isArray(value) ? new Array(value.length) : { ...value }
	seen.set(value, copy)
	for (const key of Object.keys(value)) copy[key] = snapshot(value[key], seen)
	return copy
}

export type FormElementRef = ShallowRef<FormInstance | undefined>
export function useFormState(
	props: { form: FormSchema; modelValue: FormValues },
	emitModel: (value: FormValues) => void,
) {
	const schema = shallowRef(parseForm(props.form))
	const FlyFormRef: FormElementRef = shallowRef()
	const formValues = ref<FormValues>({
		...snapshot(schema.value.defaults),
		...props.modelValue,
	})
	const initial = snapshot(formValues.value)
	provide(FormValuesSymbol, formValues)
	const clearValidate = (keys?: string | string[]) =>
		nextTick(() => FlyFormRef.value?.clearValidate(keys))
	function replace(next: FormValues) {
		const values = formValues.value
		for (const key of Object.keys(values))
			if (!owns(next, key)) delete values[key]
		Object.assign(values, next)
	}
	watch(
		() => props.form,
		(form) => {
			const previous = schema.value.defaults
			const next = parseForm(form)
			for (const key of Object.keys(previous)) {
				if (!owns(next.defaults, key)) {
					delete formValues.value[key]
					delete initial[key]
				}
			}
			for (const [key, value] of Object.entries(next.defaults)) {
				if (!owns(previous, key)) {
					if (!owns(formValues.value, key))
						formValues.value[key] = snapshot(value)
					initial[key] = snapshot(formValues.value[key])
				} else if (!Object.is(previous[key], value))
					initial[key] = snapshot(value)
			}
			schema.value = next
			clearValidate()
		},
		{ deep: true },
	)

	// 父级回传上次发出的模型时，不要覆盖同一轮渲染期间发生的新输入。
	const emitted = new WeakSet<FormValues>()
	watch(
		() => props.modelValue ?? {},
		(model) => {
			if (emitted.delete(toRaw(model))) return
			const values = formValues.value
			if (
				Object.keys(model).length === Object.keys(values).length &&
				Object.keys(model).every(
					(key) =>
						owns(values, key) &&
						Object.is(toRaw(values[key]), toRaw(model[key])),
				)
			)
				return
			replace({ ...snapshot(schema.value.defaults), ...model })
		},
		{ deep: true },
	)
	watch(
		formValues,
		(values) => {
			const payload = { ...values }
			emitted.add(payload)
			emitModel(payload)
		},
		{
			deep: true,
			immediate: true,
		},
	)

	function patchFormValues(data: FormValues) {
		for (const [key, value] of Object.entries(data)) {
			if (owns(formValues.value, key)) formValues.value[key] = value
		}
	}
	function restore() {
		for (const key of Object.keys(schema.value.defaults))
			formValues.value[key] = snapshot(initial[key])
		return clearValidate()
	}
	function setFormValues(data: FormValues) {
		if (!data || typeof data !== 'object') return
		const done = restore()
		patchFormValues(data)
		return done
	}
	return {
		schema,
		FlyFormRef,
		formValues,
		restore,
		clearValidate,
		patchFormValues,
		setFormValues,
		setKeyValue: (key: string, value: unknown) =>
			patchFormValues({ [key]: value }),
		getFormRef: (): FormInstance | undefined => FlyFormRef.value,
		getFormValues: () => formValues.value,
		rules: computed(() => schema.value.rules),
		formContent: computed(() => schema.value.content),
		formKeyAndName: computed(() => schema.value.names),
		needReturnSourceKeys: computed(() => schema.value.returnKeys),
	}
}
