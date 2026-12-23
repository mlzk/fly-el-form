import { type VNode } from 'vue';
import { type FieldContext } from './renderField';
import type { FormSchema, FormValues } from './types';
interface Context extends FieldContext {
    content: FormSchema;
    rules: FormValues;
    loading: boolean;
    reset: () => void;
    submit: () => void;
}
interface Options {
    model: string;
    status: string;
    formProps: FormValues;
    formEvents: FormValues;
    formItemProps: FormValues;
    formColProps: FormValues;
    formRowProps: FormValues;
    footerRowProps: FormValues;
    action: string[];
    actionProps: FormValues;
    inlineBlock: boolean;
    showFooter: boolean;
}
export declare function renderForm(props: Options, ctx: Context): VNode<import("vue").RendererNode, import("vue").RendererElement, {
    [key: string]: any;
}>;
export {};
