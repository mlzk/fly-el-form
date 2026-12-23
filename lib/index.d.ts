import type { App } from 'vue';
import Component from './components/fly-el-form/index.vue';
export { useFormValues } from './composables/useFormValues';
export type { FormSchema, FormItem, FormValues, Source, SubmitResult, } from './components/fly-el-form/types';
export type FlyElFormInstance = InstanceType<typeof Component>;
declare const FlyElForm: typeof Component & {
    install(app: App): void;
};
export default FlyElForm;
