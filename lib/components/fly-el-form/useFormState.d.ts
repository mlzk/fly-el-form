import { type ShallowRef } from 'vue';
import type { FormInstance } from 'element-plus';
import type { FormSchema, FormValues } from './types';
export type FormElementRef = ShallowRef<FormInstance | undefined>;
export declare function useFormState(props: {
    form: FormSchema;
    modelValue: FormValues;
}, emitModel: (value: FormValues) => void): {
    schema: ShallowRef<{
        defaults: FormValues;
        rules: Record<string, any[]>;
        names: Record<string, string>;
        sources: Map<string, {
            [key: string]: any;
            requestFunction?: (params?: Record<string, any>) => Promise<any>;
            params?: Record<string, any>;
            handle?: (res: any, params: Record<string, any>, formValues: Record<string, any>) => any;
            effectKeys?: string[];
            autoRefresh?: boolean;
            effectKeysHandle?: (args: {
                params: Record<string, any>;
                formValues: Record<string, any>;
                sourceData: Record<string, any>;
                effectKeys: string[];
            }) => Record<string, any>;
            returnSource?: boolean;
            data?: any[] | Record<string, any[]>;
        }>;
        returnKeys: string[];
        content: FormSchema;
    }, {
        defaults: FormValues;
        rules: Record<string, any[]>;
        names: Record<string, string>;
        sources: Map<string, {
            [key: string]: any;
            requestFunction?: (params?: Record<string, any>) => Promise<any>;
            params?: Record<string, any>;
            handle?: (res: any, params: Record<string, any>, formValues: Record<string, any>) => any;
            effectKeys?: string[];
            autoRefresh?: boolean;
            effectKeysHandle?: (args: {
                params: Record<string, any>;
                formValues: Record<string, any>;
                sourceData: Record<string, any>;
                effectKeys: string[];
            }) => Record<string, any>;
            returnSource?: boolean;
            data?: any[] | Record<string, any[]>;
        }>;
        returnKeys: string[];
        content: FormSchema;
    }>;
    FlyFormRef: FormElementRef;
    formValues: import("vue").Ref<FormValues, FormValues>;
    restore: () => Promise<void | undefined>;
    clearValidate: (keys?: string | string[]) => Promise<void | undefined>;
    patchFormValues: (data: FormValues) => void;
    setFormValues: (data: FormValues) => Promise<void | undefined> | undefined;
    setKeyValue: (key: string, value: unknown) => void;
    getFormRef: () => FormInstance | undefined;
    getFormValues: () => FormValues;
    rules: import("vue").ComputedRef<Record<string, any[]>>;
    formContent: import("vue").ComputedRef<FormSchema>;
    formKeyAndName: import("vue").ComputedRef<Record<string, string>>;
    needReturnSourceKeys: import("vue").ComputedRef<string[]>;
};
