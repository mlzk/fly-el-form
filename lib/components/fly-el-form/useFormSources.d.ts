import { type Ref } from 'vue';
import type { FormValues, Source } from './types';
type Update = {
    key: string;
    value?: unknown;
};
export declare function useFormSources(schema: Ref<{
    sources: Map<string, Source>;
}>, values: Ref<FormValues>, props: {
    model: string;
    enableSpin: boolean;
}, onError: (key: string, error: unknown) => void): {
    sourceData: FormValues;
    isSpinLoading: import("vue").ComputedRef<boolean>;
    isSourceLoading: (key: string) => boolean;
    refreshLinked: (keys: string[], changedKey: string) => void;
    updateSource: (updates: Update[]) => Promise<void>;
    updateRequestSource: (keys?: string | string[]) => Promise<void>;
};
export {};
