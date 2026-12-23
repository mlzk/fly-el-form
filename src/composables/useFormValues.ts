import { inject, type Ref, type InjectionKey } from 'vue'
import type { FormValues } from '../components/fly-el-form/types'
export const FormValuesSymbol: InjectionKey<Ref<FormValues>> =
	Symbol('formValues')
export function useFormValues<T extends FormValues = FormValues>() {
	const values = inject(FormValuesSymbol)
	if (!values) throw new Error('useFormValues must be used within FlyElForm')
	return values as Ref<T>
}
