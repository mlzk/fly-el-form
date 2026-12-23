import { type VNodeRef } from 'vue';
import type { FormItem, FormValues } from './types';
export interface FieldContext {
    values: FormValues;
    sourceData: FormValues;
    strict: boolean;
    setComponentRef: (key: string) => VNodeRef;
    refreshLinked: (keys: string[], changedKey: string) => void;
}
export declare function renderField(item: FormItem, ctx: FieldContext): import("vue").VNode<import("vue").RendererNode, import("vue").RendererElement, {
    [key: string]: any;
}>;
