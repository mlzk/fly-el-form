import { type PropType, type ComponentPublicInstance } from 'vue';
import type { FormSchema, FormValues, SubmitResult } from './types';
export { useFormValues } from '../../composables/useFormValues';
declare const _default: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    modelValue: {
        type: PropType<FormValues>;
        default: () => {};
    };
    model: {
        type: StringConstructor;
        default: string;
    };
    singleStepErrorTip: {
        type: BooleanConstructor;
        default: boolean;
    };
    inlineBlock: {
        type: BooleanConstructor;
        default: boolean;
    };
    enableSpin: {
        type: BooleanConstructor;
        default: boolean;
    };
    /**
     * 表单数据
     */
    form: {
        type: PropType<FormSchema>;
        required: true;
    };
    /**
     * 表单状态
     */
    status: {
        type: StringConstructor;
        default: string;
    };
    /**
     * 表单配置
     */
    formProps: {
        type: PropType<FormValues>;
        default: () => {};
    };
    /**
     * 表单事件
     */
    formEvents: {
        type: PropType<FormValues>;
        default: () => {};
    };
    /**表单项配置 */
    formItemProps: {
        type: PropType<FormValues>;
        default: () => {};
    };
    /**表单row配置 */
    formRowProps: {
        type: PropType<FormValues>;
        default: () => {
            gutter: number;
        };
    };
    /**表单col配置 */
    formColProps: {
        type: PropType<FormValues>;
        default: () => {
            xs: number;
            sm: number;
            md: number;
            lg: number;
        };
    };
    showFooter: {
        type: BooleanConstructor;
        default: boolean;
    };
    footerRowProps: {
        type: PropType<FormValues>;
        default: () => {};
    };
    action: {
        type: PropType<string[]>;
        default: () => string[];
    };
    actionProps: {
        type: PropType<FormValues>;
        default: () => {};
    };
    strict: {
        type: BooleanConstructor;
        default: boolean;
    };
}>, {
    reset: () => Promise<void | undefined>;
    getComponentRefByKey: (key: string) => Element | ComponentPublicInstance | null;
    renderContent: () => import("vue").VNode<import("vue").RendererNode, import("vue").RendererElement, {
        [key: string]: any;
    }>;
    submit: () => Promise<void>;
    asyncSubmit: () => Promise<SubmitResult>;
    sourceData: FormValues;
    isSpinLoading: import("vue").ComputedRef<boolean>;
    isSourceLoading: (key: string) => boolean;
    refreshLinked: (keys: string[], changedKey: string) => void;
    updateSource: (updates: {
        key: string;
        value?: unknown;
    }[]) => Promise<void>;
    updateRequestSource: (keys?: string | string[]) => Promise<void>;
    schema: import("vue").ShallowRef<{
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
    FlyFormRef: import("./useFormState").FormElementRef;
    formValues: import("vue").Ref<FormValues, FormValues>;
    restore: () => Promise<void | undefined>;
    clearValidate: (keys?: string | string[]) => Promise<void | undefined>;
    patchFormValues: (data: FormValues) => void;
    setFormValues: (data: FormValues) => Promise<void | undefined> | undefined;
    setKeyValue: (key: string, value: unknown) => void;
    getFormRef: () => import("element-plus").FormInstance | undefined;
    getFormValues: () => FormValues;
    rules: import("vue").ComputedRef<Record<string, any[]>>;
    formContent: import("vue").ComputedRef<FormSchema>;
    formKeyAndName: import("vue").ComputedRef<Record<string, string>>;
    needReturnSourceKeys: import("vue").ComputedRef<string[]>;
}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    'update:modelValue': (_values: FormValues) => true;
    submit: (_result: SubmitResult) => true;
    reset: () => true;
    'source-error': (_event: {
        key: string;
        error: unknown;
    }) => true;
}, string, import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    modelValue: {
        type: PropType<FormValues>;
        default: () => {};
    };
    model: {
        type: StringConstructor;
        default: string;
    };
    singleStepErrorTip: {
        type: BooleanConstructor;
        default: boolean;
    };
    inlineBlock: {
        type: BooleanConstructor;
        default: boolean;
    };
    enableSpin: {
        type: BooleanConstructor;
        default: boolean;
    };
    /**
     * 表单数据
     */
    form: {
        type: PropType<FormSchema>;
        required: true;
    };
    /**
     * 表单状态
     */
    status: {
        type: StringConstructor;
        default: string;
    };
    /**
     * 表单配置
     */
    formProps: {
        type: PropType<FormValues>;
        default: () => {};
    };
    /**
     * 表单事件
     */
    formEvents: {
        type: PropType<FormValues>;
        default: () => {};
    };
    /**表单项配置 */
    formItemProps: {
        type: PropType<FormValues>;
        default: () => {};
    };
    /**表单row配置 */
    formRowProps: {
        type: PropType<FormValues>;
        default: () => {
            gutter: number;
        };
    };
    /**表单col配置 */
    formColProps: {
        type: PropType<FormValues>;
        default: () => {
            xs: number;
            sm: number;
            md: number;
            lg: number;
        };
    };
    showFooter: {
        type: BooleanConstructor;
        default: boolean;
    };
    footerRowProps: {
        type: PropType<FormValues>;
        default: () => {};
    };
    action: {
        type: PropType<string[]>;
        default: () => string[];
    };
    actionProps: {
        type: PropType<FormValues>;
        default: () => {};
    };
    strict: {
        type: BooleanConstructor;
        default: boolean;
    };
}>> & Readonly<{
    onReset?: (() => any) | undefined;
    onSubmit?: ((_result: SubmitResult) => any) | undefined;
    "onUpdate:modelValue"?: ((_values: FormValues) => any) | undefined;
    "onSource-error"?: ((_event: {
        key: string;
        error: unknown;
    }) => any) | undefined;
}>, {
    formItemProps: FormValues;
    model: string;
    modelValue: FormValues;
    singleStepErrorTip: boolean;
    inlineBlock: boolean;
    enableSpin: boolean;
    status: string;
    formProps: FormValues;
    formEvents: FormValues;
    formRowProps: FormValues;
    formColProps: FormValues;
    showFooter: boolean;
    footerRowProps: FormValues;
    action: string[];
    actionProps: FormValues;
    strict: boolean;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
export default _default;
