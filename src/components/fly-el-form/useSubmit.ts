import { ElMessage } from 'element-plus'
import { nextTick } from 'vue'
import type { useFormState } from './useFormState'
import type { FormValues, SubmitResult } from './types'

export function useSubmit(
	state: ReturnType<typeof useFormState>,
	sourceData: FormValues,
	props: { model: string; singleStepErrorTip: boolean },
	emit: (result: SubmitResult) => void,
) {
	async function asyncSubmit(): Promise<SubmitResult> {
		await nextTick()
		const form = state.getFormRef()
		if (!form) throw new Error('FlyElForm is not mounted')
		let valid = false
		let errors: unknown
		try {
			valid = await form.validate()
		} catch (reason) {
			if (reason instanceof Error) throw reason
			errors = reason
			if (props.model === 'search') {
				const fields = (reason ?? {}) as Record<string, { message: string }[]>
				const keys = Object.keys(fields)
				const names = keys.map((key) => state.formKeyAndName.value[key] || key)
				const first = fields[keys[0]]?.[0]?.message
				ElMessage.error(
					props.singleStepErrorTip && first
						? first
						: '请完善' + (names.join('、') || '查询条件'),
				)
			}
		}
		const result: SubmitResult = {
			valid,
			formValues: { ...state.formValues.value },
		}
		if (!valid) result.errors = errors
		const keys = state.needReturnSourceKeys.value
		if (keys.length)
			result.sourceData = Object.fromEntries(
				keys.map((key) => [key, sourceData[key]]),
			)
		return result
	}
	async function submit() {
		const result = await asyncSubmit()
		emit(result)
	}
	return { submit, asyncSubmit }
}
