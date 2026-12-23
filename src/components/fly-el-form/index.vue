<script lang="ts">
import {
	defineComponent,
	type PropType,
	type ComponentPublicInstance,
} from 'vue'
import type { FormSchema, FormValues, SubmitResult } from './types'
import { useFormState } from './useFormState'
import { useFormSources } from './useFormSources'
import { useSubmit } from './useSubmit'
import { renderForm } from './renderForm'
export { useFormValues } from '../../composables/useFormValues'

export default defineComponent({
	name: 'FlyElForm',
	props: {
		// 双向绑定
		modelValue: {
			type: Object as PropType<FormValues>,
			default: () => ({}),
		},
		// 模式 默认form表单模式 search为搜索条模式
		model: {
			type: String,
			default: 'form',
		},
		// 是否启用单步错误提示 如果有多个未通过的表单项，只会依次提示第一个未通过的表单项
		singleStepErrorTip: {
			type: Boolean,
			default: false,
		},
		// 行内换行模式
		inlineBlock: {
			type: Boolean,
			default: false,
		},
		// 是否启用表单加载旋转动画（仅 form 模式启用）
		enableSpin: {
			type: Boolean,
			default: false,
		},
		/**
		 * 表单数据
		 */
		form: {
			type: Array as PropType<FormSchema>,
			required: true,
		},
		/**
		 * 表单状态
		 */
		status: {
			type: String,
			default: 'create',
		},
		/**
		 * 表单配置
		 */
		formProps: {
			type: Object as PropType<FormValues>,
			default: () => ({}),
		},
		/**
		 * 表单事件
		 */
		formEvents: {
			type: Object as PropType<FormValues>,
			default: () => ({}),
		},
		/**表单项配置 */
		formItemProps: {
			type: Object as PropType<FormValues>,
			default: () => ({}),
		},
		/**表单row配置 */
		formRowProps: {
			type: Object as PropType<FormValues>,
			default: () => {
				return {
					gutter: 10,
				}
			},
		},
		/**表单col配置 */
		formColProps: {
			type: Object as PropType<FormValues>,
			default: () => {
				return {
					xs: 24,
					sm: 12,
					md: 12,
					lg: 6,
				}
			},
		},
		// 是否展示表单底部
		showFooter: {
			type: Boolean,
			default: true,
		},
		footerRowProps: {
			type: Object as PropType<FormValues>,
			default: () => ({}),
		},
		// 表单操作按钮
		action: {
			type: Array as PropType<string[]>,
			default: () => {
				return ['submit', 'reset']
			},
		},
		// 表单操作按钮配置
		actionProps: {
			type: Object as PropType<FormValues>,
			default: () => ({}),
		},
		// 严格模式只接受内置的表单项
		strict: {
			type: Boolean,
			default: false,
		},
	},

	emits: {
		'update:modelValue': (_values: FormValues) => true,
		submit: (_result: SubmitResult) => true,
		reset: () => true,
		'source-error': (_event: { key: string; error: unknown }) => true,
	},
	setup(props, { emit }) {
		const state = useFormState(props, (values) =>
			emit('update:modelValue', values),
		)
		const sources = useFormSources(
			state.schema,
			state.formValues,
			props,
			(key, error) => emit('source-error', { key, error }),
		)
		const actions = useSubmit(state, sources.sourceData, props, (result) =>
			emit('submit', result),
		)
		const refs = new Map<string, Element | ComponentPublicInstance>()
		const setComponentRef =
			(key: string) => (el: Element | ComponentPublicInstance | null) => {
				if (el) refs.set(key, el)
				else refs.delete(key)
			}
		function reset() {
			const done = state.restore()
			emit('reset')
			return done
		}
		return {
			...state,
			...sources,
			...actions,
			reset,
			getComponentRefByKey: (key: string) => refs.get(key) ?? null,
			renderContent: () =>
				renderForm(props, {
					values: state.formValues.value,
					content: state.formContent.value,
					rules: state.rules.value,
					sourceData: sources.sourceData,
					loading: sources.isSpinLoading.value,
					strict: props.strict,
					setComponentRef,
					refreshLinked: sources.refreshLinked,
					reset,
					submit: actions.submit,
				}),
		}
	},
	render() {
		return this.renderContent()
	},
})
</script>

<style lang="scss" src="./styles.scss"></style>
