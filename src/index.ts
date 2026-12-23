import type { App } from 'vue'
import Component from './components/fly-el-form/index.vue'

export { useFormValues } from './composables/useFormValues'
export type {
	FormSchema,
	FormItem,
	FormValues,
	Source,
	SubmitResult,
} from './components/fly-el-form/types'
export type FlyElFormInstance = InstanceType<typeof Component>

const FlyElForm: typeof Component & { install(app: App): void } = Object.assign(
	Component,
	{
		install(app: App) {
			app.component('FlyElForm', Component)
		},
	},
)

export default FlyElForm
