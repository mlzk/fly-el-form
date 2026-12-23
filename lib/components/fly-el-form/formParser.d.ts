import type { FormSchema, FormValues } from './types';
export declare const requireTypes: Record<string, string>;
export declare function owns(obj: object, key: string): boolean;
export declare function parseForm(form: FormSchema): {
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
};
