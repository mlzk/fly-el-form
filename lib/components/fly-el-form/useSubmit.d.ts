import type { useFormState } from './useFormState';
import type { FormValues, SubmitResult } from './types';
export declare function useSubmit(state: ReturnType<typeof useFormState>, sourceData: FormValues, props: {
    model: string;
    singleStepErrorTip: boolean;
}, emit: (result: SubmitResult) => void): {
    submit: () => Promise<void>;
    asyncSubmit: () => Promise<SubmitResult>;
};
