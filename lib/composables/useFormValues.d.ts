import { type Ref, type InjectionKey } from 'vue';
import type { FormValues } from '../components/fly-el-form/types';
export declare const FormValuesSymbol: InjectionKey<Ref<FormValues>>;
export declare function useFormValues<T extends FormValues = FormValues>(): Ref<T>;
