(function(global, factory) {
  typeof exports === "object" && typeof module !== "undefined" ? factory(exports, require("vue"), require("element-plus")) : typeof define === "function" && define.amd ? define(["exports", "vue", "element-plus"], factory) : (global = typeof globalThis !== "undefined" ? globalThis : global || self, factory(global.FlyElForm = {}, global.Vue, global.ElementPlus));
})(this, function(exports2, vue, elementPlus) {
  "use strict";
  const FormValuesSymbol = Symbol("formValues");
  function useFormValues() {
    const values = vue.inject(FormValuesSymbol);
    if (!values) throw new Error("useFormValues must be used within FlyElForm");
    return values;
  }
  const requireTypes = {
    "el-select-v2": "string",
    "el-transfer": "array",
    "el-upload": "array",
    "el-time-picker": "date",
    "el-autocomplete": "string",
    "el-input": "string",
    "el-input-number": "number",
    "el-radio": "boolean",
    "el-radio-group": "string",
    "el-checkbox": "boolean",
    "el-checkbox-group": "array",
    "el-switch": "boolean",
    "el-select": "string",
    // 默认
    "el-time-select": "string",
    "el-date-picker": "date",
    // 默认
    "el-cascader": "array",
    "el-rate": "number",
    "el-slider": "number",
    "el-color-picker": "string"
  };
  function owns(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }
  function validation(item) {
    var _a, _b;
    const rules = [...item.rules || []];
    if (item.required) {
      const select2 = ["el-select", "el-select-v2"].includes(item.type);
      const type = item.requiredType ?? (select2 && ((_a = item.componentProps) == null ? void 0 : _a.multiple) ? "array" : select2 && ((_b = item.custom) == null ? void 0 : _b.returnObject) ? "object" : requireTypes[item.type] || "string");
      rules.unshift({
        required: true,
        message: promptFor(item),
        trigger: "change",
        type
      });
    }
    return rules;
  }
  function promptFor(item) {
    return (["el-input", "el-input-number"].includes(item.type) ? "请填写" : "请选择") + (item.name ?? "");
  }
  const emptySource = Object.freeze({});
  function parseForm(form) {
    const defaults = {};
    const rules = {};
    const names = {};
    const sources = /* @__PURE__ */ new Map();
    const returnKeys = [];
    function visit(items) {
      return items.map((item) => {
        var _a;
        if (item.type === "el-row")
          return { ...item, children: visit(item.children ?? []) };
        if (item.type === "title" || item.type === "Title") return { ...item };
        if (!item.type && !item.hidden)
          throw new Error("form item type is required.");
        const key = item.key;
        if (typeof key !== "string" || !key.trim() || key === "__proto__")
          throw new Error("form item key is required.");
        if (owns(defaults, key))
          throw new Error("Duplicate form item key: " + key);
        const field = { ...item, key, type: item.type ?? "el-input" };
        defaults[key] = owns(field, "value") ? field.value : field.type === "el-input-number" ? null : field.type === "el-checkbox-group" ? [] : void 0;
        names[key] = field.name ?? key;
        const fieldRules = validation(field);
        if (fieldRules.length) rules[key] = fieldRules;
        sources.set(key, field.source ?? emptySource);
        if ((_a = field.source) == null ? void 0 : _a.returnSource) returnKeys.push(key);
        field.placeholder ?? (field.placeholder = promptFor(field));
        return field;
      });
    }
    const content = visit(form ?? []);
    return { defaults, rules, names, sources, returnKeys, content };
  }
  function snapshot(value, seen = /* @__PURE__ */ new WeakMap()) {
    if (value instanceof Date) return new Date(value.getTime());
    if (!value || typeof value !== "object") return value;
    if (seen.has(value)) return seen.get(value);
    if (!Array.isArray(value) && Object.getPrototypeOf(value) !== Object.prototype)
      return value;
    const copy = Array.isArray(value) ? new Array(value.length) : { ...value };
    seen.set(value, copy);
    for (const key of Object.keys(value)) copy[key] = snapshot(value[key], seen);
    return copy;
  }
  function useFormState(props, emitModel) {
    const schema = vue.shallowRef(parseForm(props.form));
    const FlyFormRef = vue.shallowRef();
    const formValues = vue.ref({
      ...snapshot(schema.value.defaults),
      ...props.modelValue
    });
    const initial = snapshot(formValues.value);
    vue.provide(FormValuesSymbol, formValues);
    const clearValidate = (keys) => vue.nextTick(() => {
      var _a;
      return (_a = FlyFormRef.value) == null ? void 0 : _a.clearValidate(keys);
    });
    function replace(next) {
      const values = formValues.value;
      for (const key of Object.keys(values))
        if (!owns(next, key)) delete values[key];
      Object.assign(values, next);
    }
    vue.watch(
      () => props.form,
      (form) => {
        const previous = schema.value.defaults;
        const next = parseForm(form);
        for (const key of Object.keys(previous)) {
          if (!owns(next.defaults, key)) {
            delete formValues.value[key];
            delete initial[key];
          }
        }
        for (const [key, value] of Object.entries(next.defaults)) {
          if (!owns(previous, key)) {
            if (!owns(formValues.value, key))
              formValues.value[key] = snapshot(value);
            initial[key] = snapshot(formValues.value[key]);
          } else if (!Object.is(previous[key], value))
            initial[key] = snapshot(value);
        }
        schema.value = next;
        clearValidate();
      },
      { deep: true }
    );
    const emitted = /* @__PURE__ */ new WeakSet();
    vue.watch(
      () => props.modelValue ?? {},
      (model) => {
        if (emitted.delete(vue.toRaw(model))) return;
        const values = formValues.value;
        if (Object.keys(model).length === Object.keys(values).length && Object.keys(model).every(
          (key) => owns(values, key) && Object.is(vue.toRaw(values[key]), vue.toRaw(model[key]))
        ))
          return;
        replace({ ...snapshot(schema.value.defaults), ...model });
      },
      { deep: true }
    );
    vue.watch(
      formValues,
      (values) => {
        const payload = { ...values };
        emitted.add(payload);
        emitModel(payload);
      },
      {
        deep: true,
        immediate: true
      }
    );
    function patchFormValues(data) {
      for (const [key, value] of Object.entries(data)) {
        if (owns(formValues.value, key)) formValues.value[key] = value;
      }
    }
    function restore() {
      for (const key of Object.keys(schema.value.defaults))
        formValues.value[key] = snapshot(initial[key]);
      return clearValidate();
    }
    function setFormValues(data) {
      if (!data || typeof data !== "object") return;
      const done = restore();
      patchFormValues(data);
      return done;
    }
    return {
      schema,
      FlyFormRef,
      formValues,
      restore,
      clearValidate,
      patchFormValues,
      setFormValues,
      setKeyValue: (key, value) => patchFormValues({ [key]: value }),
      getFormRef: () => FlyFormRef.value,
      getFormValues: () => formValues.value,
      rules: vue.computed(() => schema.value.rules),
      formContent: vue.computed(() => schema.value.content),
      formKeyAndName: vue.computed(() => schema.value.names),
      needReturnSourceKeys: vue.computed(() => schema.value.returnKeys)
    };
  }
  function useFormSources(schema, values, props, onError) {
    const sourceData = vue.reactive({});
    const pending = vue.reactive(/* @__PURE__ */ new Map());
    const isSpinLoading = vue.computed(
      () => props.model === "form" && props.enableSpin && pending.size > 0
    );
    function refreshLinked(keys, changedKey) {
      const targets = keys.filter((key) => {
        var _a;
        const source = schema.value.sources.get(key);
        return !((source == null ? void 0 : source.autoRefresh) && ((_a = source.effectKeys) == null ? void 0 : _a.includes(changedKey)));
      });
      if (targets.length) void updateRequestSource(targets);
    }
    const isSourceLoading = (key) => pending.has(key);
    async function load(key) {
      const source = schema.value.sources.get(key);
      if (!(source == null ? void 0 : source.requestFunction)) return;
      const token = Symbol(key);
      pending.set(key, token);
      try {
        const {
          requestFunction,
          handle,
          effectKeys = [],
          effectKeysHandle
        } = source;
        let params = { ...source.params };
        for (const name of effectKeys) params[name] = values.value[name];
        if (effectKeys.length && effectKeysHandle)
          params = effectKeysHandle({
            params,
            formValues: values.value,
            sourceData,
            effectKeys
          });
        const response = await requestFunction(params);
        if (pending.get(key) !== token) return;
        const data = handle ? await handle(response, params, values.value) : response;
        if (pending.get(key) === token) sourceData[key] = data;
      } catch (error) {
        if (pending.get(key) === token) onError(key, error);
      } finally {
        if (pending.get(key) === token) pending.delete(key);
      }
    }
    async function updateRequestSource(keys = []) {
      await Promise.all(
        [...new Set(Array.isArray(keys) ? keys : [keys])].map(load)
      );
    }
    async function updateSource(updates) {
      if (!Array.isArray(updates)) return;
      const reload = /* @__PURE__ */ new Set();
      for (const entry of updates) {
        if (!entry || !schema.value.sources.has(entry.key)) continue;
        if (owns(entry, "value")) {
          reload.delete(entry.key);
          pending.delete(entry.key);
          sourceData[entry.key] = entry.value;
        } else reload.add(entry.key);
      }
      await updateRequestSource([...reload]);
    }
    const subscriptions = /* @__PURE__ */ new Map();
    function refresh(key, source) {
      pending.delete(key);
      sourceData[key] = source.data ?? [];
      if (source.requestFunction) void load(key);
    }
    vue.watch(
      schema,
      ({ sources }) => {
        for (const [key, sub] of subscriptions) {
          if (sources.get(key) === sub.source) continue;
          sub.stop();
          subscriptions.delete(key);
          pending.delete(key);
          delete sourceData[key];
        }
        for (const [key, source] of sources) {
          if (subscriptions.has(key)) continue;
          const stop = vue.watch(
            () => source.autoRefresh ? [
              source,
              ...(source.effectKeys ?? []).map((key2) => values.value[key2])
            ] : source,
            () => refresh(key, source),
            { deep: true }
          );
          subscriptions.set(key, { source, stop });
          refresh(key, source);
        }
      },
      { immediate: true }
    );
    vue.onScopeDispose(() => {
      pending.clear();
      for (const sub of subscriptions.values()) sub.stop();
    });
    return {
      sourceData,
      isSpinLoading,
      isSourceLoading,
      refreshLinked,
      updateSource,
      updateRequestSource
    };
  }
  function useSubmit(state, sourceData, props, emit) {
    async function asyncSubmit() {
      var _a, _b;
      await vue.nextTick();
      const form = state.getFormRef();
      if (!form) throw new Error("FlyElForm is not mounted");
      let valid = false;
      let errors;
      try {
        valid = await form.validate();
      } catch (reason) {
        if (reason instanceof Error) throw reason;
        errors = reason;
        if (props.model === "search") {
          const fields = reason ?? {};
          const keys2 = Object.keys(fields);
          const names = keys2.map((key) => state.formKeyAndName.value[key] || key);
          const first = (_b = (_a = fields[keys2[0]]) == null ? void 0 : _a[0]) == null ? void 0 : _b.message;
          elementPlus.ElMessage.error(
            props.singleStepErrorTip && first ? first : "请完善" + (names.join("、") || "查询条件")
          );
        }
      }
      const result = {
        valid,
        formValues: { ...state.formValues.value }
      };
      if (!valid) result.errors = errors;
      const keys = state.needReturnSourceKeys.value;
      if (keys.length)
        result.sourceData = Object.fromEntries(
          keys.map((key) => [key, sourceData[key]])
        );
      return result;
    }
    async function submit() {
      const result = await asyncSubmit();
      emit(result);
    }
    return { submit, asyncSubmit };
  }
  function options(item, rows, type) {
    if (!Array.isArray(rows)) return [];
    return rows.map((row) => {
      var _a;
      const id = row[item.showValue || "value"];
      const label2 = row[item.showName || "label"];
      return vue.h(
        vue.resolveComponent(type),
        {
          key: id,
          value: ((_a = item.custom) == null ? void 0 : _a.returnObject) ? row : id,
          ...type === "el-option" ? { label: label2 } : {},
          disabled: row.disabled,
          ...item.optionProps
        },
        { default: () => item.optionSlot ? item.optionSlot(row, vue.h) : label2 }
      );
    });
  }
  function select(item, attrs, data) {
    var _a;
    if ((_a = item.custom) == null ? void 0 : _a.returnObject) attrs.valueKey = item.showValue || "value";
    if (item.type === "el-select-v2") {
      attrs.options = Array.isArray(data) ? data : [];
      return vue.h(
        vue.resolveComponent(item.type),
        attrs,
        item.optionSlot ? { default: (scope) => item.optionSlot(scope, vue.h) } : void 0
      );
    }
    return vue.h(vue.resolveComponent(item.type), attrs, {
      default: () => {
        var _a2;
        return ((_a2 = item.custom) == null ? void 0 : _a2.group) ? Object.entries(data).map(
          ([label2, rows]) => vue.h(
            vue.resolveComponent("el-option-group"),
            { key: label2, label: label2 },
            { default: () => options(item, rows, "el-option") }
          )
        ) : options(item, data, "el-option");
      }
    });
  }
  function upload(item, attrs, update) {
    var _a, _b, _c;
    const slots = {};
    for (const name of ["default", "trigger", "tip"]) {
      const slot = (_a = item.uploadSlots) == null ? void 0 : _a[name];
      if (slot) slots[name] = () => slot(vue.h);
    }
    if ((_b = item.uploadSlots) == null ? void 0 : _b.file)
      slots.file = (scope) => item.uploadSlots.file(scope, vue.h);
    if ((_c = item.uploadSlots) == null ? void 0 : _c.fileList)
      slots.fileList = (scope) => item.uploadSlots.fileList(scope, vue.h);
    if (!slots.default && !slots.trigger)
      slots.default = () => vue.h(
        vue.resolveComponent("el-button"),
        { type: "primary" },
        { default: () => "点击上传" }
      );
    const list = Array.isArray(attrs.modelValue) ? attrs.modelValue : [];
    const fileList = list.some((file) => typeof file === "string") ? list.map(
      (file, i) => typeof file === "string" ? { name: file, url: file, uid: -1 - i } : file
    ) : list;
    const onSuccess = attrs.onSuccess ?? attrs["on-success"];
    const onUpdate = attrs["onUpdate:fileList"] ?? attrs["onUpdate:file-list"];
    return vue.h(
      vue.resolveComponent(item.type),
      {
        ref: attrs.ref,
        fileList,
        ...item.componentProps,
        ...item.componentEvents,
        "onUpdate:fileList": (files) => {
          update(files);
          onUpdate == null ? void 0 : onUpdate(files);
        },
        onSuccess: (response, file, files) => {
          update(Array.isArray(files) ? files : [...fileList, file]);
          onSuccess == null ? void 0 : onSuccess(response, file, files);
        }
      },
      slots
    );
  }
  function renderField(item, ctx) {
    const { key, type } = item;
    if (ctx.strict && !owns(requireTypes, type))
      return vue.h(
        "span",
        { style: { color: "red" } },
        "Unaccepted component types '" + type + "'"
      );
    const data = ctx.sourceData[key] ?? [];
    const attrs = {
      ref: ctx.setComponentRef(key),
      modelValue: ctx.values[key],
      placeholder: item.placeholder,
      ...type === "el-cascader" ? { options: data } : {},
      ...["el-transfer", "AutoComplete"].includes(type) ? { data } : {},
      ...item.componentProps,
      ...item.componentEvents
    };
    const customUpdate = attrs["onUpdate:modelValue"];
    function update(value) {
      var _a;
      ctx.values[key] = value;
      if ((_a = item.effectKeys) == null ? void 0 : _a.length) ctx.refreshLinked(item.effectKeys, key);
      customUpdate == null ? void 0 : customUpdate(value);
    }
    attrs["onUpdate:modelValue"] = update;
    switch (type) {
      case "el-select":
      case "el-select-v2":
        return select(item, attrs, item.options ?? data);
      case "el-checkbox-group":
      case "el-radio-group":
        return vue.h(vue.resolveComponent(type), attrs, {
          default: () => options(
            item,
            data.length ? data : item.options ?? [],
            type === "el-radio-group" ? "el-radio" : "el-checkbox"
          )
        });
      case "el-upload":
        return upload(item, attrs, update);
      default:
        return vue.h(
          vue.resolveComponent(type),
          attrs,
          item.slot ? { default: () => item.slot(vue.h) } : void 0
        );
    }
  }
  function label(item) {
    return vue.h("span", { class: "fly-form-item-tips" }, [
      item.name,
      vue.h(
        vue.resolveComponent("el-popover"),
        {
          placement: "top-start",
          title: "提示",
          width: 200,
          trigger: "hover",
          ...item.tipLabelProps
        },
        {
          reference: () => vue.h(
            vue.resolveComponent("el-icon"),
            { class: "fly-form-item-tips-icon" },
            { default: () => vue.h(vue.resolveComponent("QuestionFilled")) }
          ),
          default: () => item.tips
        }
      )
    ]);
  }
  function footer(props, ctx) {
    const search = props.model === "search";
    const buttons = () => props.action.map((key) => {
      const custom = props.actionProps[key];
      const submit = key === "submit";
      if (!submit && key !== "reset" && !custom) return null;
      const text = submit ? search ? "搜索" : props.status === "create" ? "保存" : "修改" : "重置";
      return vue.h(
        vue.resolveComponent("el-button"),
        {
          key,
          type: submit ? "primary" : "default",
          ...custom == null ? void 0 : custom.componentProps,
          onClick: submit ? ctx.submit : key === "reset" ? ctx.reset : void 0,
          ...custom == null ? void 0 : custom.componentEvents
        },
        { default: () => (custom == null ? void 0 : custom.text) ?? text }
      );
    });
    if (search) return buttons();
    if (props.showFooter)
      return vue.h(
        vue.resolveComponent("el-row"),
        {
          ...props.formRowProps,
          class: "fly-form-footer",
          justify: "end",
          ...props.footerRowProps
        },
        { default: buttons }
      );
  }
  function renderForm(props, ctx) {
    const search = props.model === "search";
    const row = vue.resolveComponent("el-row");
    function renderItems(items, inRow = false) {
      const nodes = [];
      for (const item of items) {
        if (item.hidden || item.visitable && !item.visitable(props.status, ctx.values))
          continue;
        if (item.type === "el-row") {
          nodes.push(
            vue.h(
              row,
              {
                ...props.formRowProps,
                ...item.componentProps,
                key: item.key,
                class: ["fly-form-row", item.class],
                style: item.style
              },
              { default: () => renderItems(item.children ?? [], true) }
            )
          );
        } else if (item.type === "Title" || item.type === "title") {
          nodes.push(
            vue.h(row, item.componentProps ?? {}, {
              default: () => vue.h(
                "h3",
                { class: ["fly-form-title", item.class], style: item.style },
                typeof item.slot === "function" ? item.slot(vue.h) : item.slot ?? item.name
              )
            })
          );
        } else {
          const field = item;
          const renderItem = () => vue.h(
            vue.resolveComponent("el-form-item"),
            {
              key: field.key,
              prop: field.key,
              label: field.name,
              class: ["fly-form-item", field.class],
              ...props.formItemProps,
              ...field.formItemProps
            },
            {
              ...field.tips ? { label: () => label(field) } : {},
              default: () => renderField(field, ctx)
            }
          );
          if (inRow)
            nodes.push(
              vue.h(
                vue.resolveComponent("el-col"),
                { ...props.formColProps, ...field.colProps, key: field.key },
                { default: renderItem }
              )
            );
          else if (search || props.inlineBlock) nodes.push(renderItem());
          else
            nodes.push(
              vue.h(
                row,
                { key: field.key, class: "fly-form-row" },
                { default: renderItem }
              )
            );
        }
      }
      return nodes;
    }
    const form = vue.h(
      vue.resolveComponent("ElForm"),
      {
        ref: "FlyFormRef",
        model: ctx.values,
        rules: ctx.rules,
        ...props.formProps,
        ...search ? { inline: true } : {},
        ...props.formProps.hideLabel ? { labelPosition: "top" } : {},
        ...props.formEvents
      },
      { default: () => [...renderItems(ctx.content), footer(props, ctx)] }
    );
    return vue.h(
      "div",
      {
        class: [
          "fly-form",
          props.formProps.class,
          {
            "fly-form-hide-label": props.formProps.hideLabel,
            "fly-search": search
          }
        ]
      },
      [
        form,
        ctx.loading ? vue.h("div", { class: "fly-form-spin-overlay" }, [
          vue.h("div", { class: "fly-form-spin-spinner" })
        ]) : null
      ]
    );
  }
  const _sfc_main = vue.defineComponent({
    name: "FlyElForm",
    props: {
      // 双向绑定
      modelValue: {
        type: Object,
        default: () => ({})
      },
      // 模式 默认form表单模式 search为搜索条模式
      model: {
        type: String,
        default: "form"
      },
      // 是否启用单步错误提示 如果有多个未通过的表单项，只会依次提示第一个未通过的表单项
      singleStepErrorTip: {
        type: Boolean,
        default: false
      },
      // 行内换行模式
      inlineBlock: {
        type: Boolean,
        default: false
      },
      // 是否启用表单加载旋转动画（仅 form 模式启用）
      enableSpin: {
        type: Boolean,
        default: false
      },
      /**
       * 表单数据
       */
      form: {
        type: Array,
        required: true
      },
      /**
       * 表单状态
       */
      status: {
        type: String,
        default: "create"
      },
      /**
       * 表单配置
       */
      formProps: {
        type: Object,
        default: () => ({})
      },
      /**
       * 表单事件
       */
      formEvents: {
        type: Object,
        default: () => ({})
      },
      /**表单项配置 */
      formItemProps: {
        type: Object,
        default: () => ({})
      },
      /**表单row配置 */
      formRowProps: {
        type: Object,
        default: () => {
          return {
            gutter: 10
          };
        }
      },
      /**表单col配置 */
      formColProps: {
        type: Object,
        default: () => {
          return {
            xs: 24,
            sm: 12,
            md: 12,
            lg: 6
          };
        }
      },
      // 是否展示表单底部
      showFooter: {
        type: Boolean,
        default: true
      },
      footerRowProps: {
        type: Object,
        default: () => ({})
      },
      // 表单操作按钮
      action: {
        type: Array,
        default: () => {
          return ["submit", "reset"];
        }
      },
      // 表单操作按钮配置
      actionProps: {
        type: Object,
        default: () => ({})
      },
      // 严格模式只接受内置的表单项
      strict: {
        type: Boolean,
        default: false
      }
    },
    emits: {
      "update:modelValue": (_values) => true,
      submit: (_result) => true,
      reset: () => true,
      "source-error": (_event) => true
    },
    setup(props, { emit }) {
      const state = useFormState(
        props,
        (values) => emit("update:modelValue", values)
      );
      const sources = useFormSources(
        state.schema,
        state.formValues,
        props,
        (key, error) => emit("source-error", { key, error })
      );
      const actions = useSubmit(
        state,
        sources.sourceData,
        props,
        (result) => emit("submit", result)
      );
      const refs = /* @__PURE__ */ new Map();
      const setComponentRef = (key) => (el) => {
        if (el) refs.set(key, el);
        else refs.delete(key);
      };
      function reset() {
        const done = state.restore();
        emit("reset");
        return done;
      }
      return {
        ...state,
        ...sources,
        ...actions,
        reset,
        getComponentRefByKey: (key) => refs.get(key) ?? null,
        renderContent: () => renderForm(props, {
          values: state.formValues.value,
          content: state.formContent.value,
          rules: state.rules.value,
          sourceData: sources.sourceData,
          loading: sources.isSpinLoading.value,
          strict: props.strict,
          setComponentRef,
          refreshLinked: sources.refreshLinked,
          reset,
          submit: actions.submit
        })
      };
    },
    render() {
      return this.renderContent();
    }
  });
  const FlyElForm = Object.assign(
    _sfc_main,
    {
      install(app) {
        app.component("FlyElForm", _sfc_main);
      }
    }
  );
  exports2.default = FlyElForm;
  exports2.useFormValues = useFormValues;
  Object.defineProperties(exports2, { __esModule: { value: true }, [Symbol.toStringTag]: { value: "Module" } });
});
