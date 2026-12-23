export type FormValues = Record<string, any>;
export type FormSchema = Array<FormItem | LayoutItem | HiddenItem>;
export type LayoutItem = Omit<FormItem, 'key' | 'type'> & {
    type: 'Title' | 'title' | 'el-row';
    key?: string;
};
export type HiddenItem = Omit<FormItem, 'type'> & {
    hidden: true;
    type?: string;
};
export type Source = NonNullable<FormItem['source']>;
export interface SubmitResult {
    valid: boolean;
    formValues: FormValues;
    sourceData?: FormValues;
    errors?: unknown;
}
export interface FormItem {
    hidden?: boolean;
    name?: string;
    placeholder?: string;
    type: string;
    key: string;
    value?: any;
    rules?: any[];
    required?: boolean;
    requiredType?: string;
    tips?: string;
    tipLabelProps?: Record<string, any>;
    formItemProps?: Record<string, any>;
    visitable?: (status: string, form: FormValues) => boolean;
    props?: Record<string, any>;
    componentProps?: Record<string, any>;
    componentEvents?: Record<string, any>;
    options?: any[];
    optionSlot?: (item: any, h: any) => any;
    optionProps?: Record<string, any>;
    effectKeys?: string[];
    source?: {
        /**
         * 请求函数（用于动态数据源）
         * source.requestFunction(requestParams)
         */
        requestFunction?: (params?: Record<string, any>) => Promise<any>;
        /** 请求静态参数（会与 effectKeys 合并后的参数一起参与请求） */
        params?: Record<string, any>;
        /**
         * 处理函数：将接口返回值 -> 写入 sourceData 的结果
         * handle(res, requestParams, formValues)
         */
        handle?: (res: any, params: Record<string, any>, formValues: Record<string, any>) => any;
        /** 联动请求参数依赖的 form key 列表 */
        effectKeys?: string[];
        /** 依赖值变化时刷新，也适用于程序回填。 */
        autoRefresh?: boolean;
        /**
         * effectKeys 的参数处理函数
         * effectKeysHandle({ params, formValues, sourceData, effectKeys })
         */
        effectKeysHandle?: (args: {
            params: Record<string, any>;
            formValues: Record<string, any>;
            sourceData: Record<string, any>;
            effectKeys: string[];
        }) => Record<string, any>;
        /** 是否把该字段的 sourceData 返回到提交结果中 */
        returnSource?: boolean;
        /** 静态数据源（用于不走 requestFunction 的场景） */
        data?: any[] | Record<string, any[]>;
        [key: string]: any;
    };
    extraData?: {
        keys: string[];
        handler?: (...args: any[]) => any;
    };
    custom?: {
        group?: boolean;
        returnObject?: boolean;
        [key: string]: any;
    };
    uploadSlots?: {
        default?: (h: any) => any;
        trigger?: (h: any) => any;
        tip?: (h: any) => any;
        file?: (file: any, h: any) => any;
        fileList?: (fileList: any[], h: any) => any;
    };
    showName?: string;
    showValue?: string;
    colProps?: Record<string, any>;
    class?: string;
    style?: any;
    slot?: any;
    children?: FormSchema;
}
