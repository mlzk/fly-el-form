import { computed, onScopeDispose, reactive, watch, type Ref } from 'vue'
import type { FormValues, Source } from './types'
import { owns } from './formParser'

type Update = { key: string; value?: unknown }
export function useFormSources(
	schema: Ref<{ sources: Map<string, Source> }>,
	values: Ref<FormValues>,
	props: { model: string; enableSpin: boolean },
	onError: (key: string, error: unknown) => void,
) {
	const sourceData = reactive<FormValues>({})
	const pending = reactive(new Map<string, symbol>())
	const isSpinLoading = computed(
		() => props.model === 'form' && props.enableSpin && pending.size > 0,
	)
	function refreshLinked(keys: string[], changedKey: string) {
		const targets = keys.filter((key) => {
			const source = schema.value.sources.get(key)
			return !(source?.autoRefresh && source.effectKeys?.includes(changedKey))
		})
		if (targets.length) void updateRequestSource(targets)
	}
	const isSourceLoading = (key: string) => pending.has(key)

	async function load(key: string) {
		const source = schema.value.sources.get(key)
		if (!source?.requestFunction) return
		// 只允许该字段的最新请求写入，手动赋值、删除字段也会让旧请求失效。
		const token = Symbol(key)
		pending.set(key, token)
		try {
			const {
				requestFunction,
				handle,
				effectKeys = [],
				effectKeysHandle,
			} = source
			let params = { ...source.params }
			for (const name of effectKeys) params[name] = values.value[name]
			if (effectKeys.length && effectKeysHandle)
				params = effectKeysHandle({
					params,
					formValues: values.value,
					sourceData,
					effectKeys,
				})
			const response = await requestFunction(params)
			if (pending.get(key) !== token) return
			const data = handle
				? await handle(response, params, values.value)
				: response
			if (pending.get(key) === token) sourceData[key] = data
		} catch (error) {
			if (pending.get(key) === token) onError(key, error)
		} finally {
			if (pending.get(key) === token) pending.delete(key)
		}
	}
	async function updateRequestSource(keys: string | string[] = []) {
		await Promise.all(
			[...new Set(Array.isArray(keys) ? keys : [keys])].map(load),
		)
	}
	async function updateSource(updates: Update[]) {
		if (!Array.isArray(updates)) return
		const reload = new Set<string>()
		for (const entry of updates) {
			if (!entry || !schema.value.sources.has(entry.key)) continue
			if (owns(entry, 'value')) {
				reload.delete(entry.key)
				pending.delete(entry.key)
				sourceData[entry.key] = entry.value
			} else reload.add(entry.key)
		}
		await updateRequestSource([...reload])
	}
	// 分字段订阅数据源，修改标签、布局或其他字段不触发重复请求。
	const subscriptions = new Map<string, { source: Source; stop: () => void }>()
	function refresh(key: string, source: Source) {
		pending.delete(key)
		sourceData[key] = source.data ?? []
		if (source.requestFunction) void load(key)
	}
	watch(
		schema,
		({ sources }) => {
			for (const [key, sub] of subscriptions) {
				if (sources.get(key) === sub.source) continue
				sub.stop()
				subscriptions.delete(key)
				pending.delete(key)
				delete sourceData[key]
			}
			for (const [key, source] of sources) {
				if (subscriptions.has(key)) continue
				const stop = watch(
					() =>
						source.autoRefresh
							? [
									source,
									...(source.effectKeys ?? []).map((key) => values.value[key]),
								]
							: source,
					() => refresh(key, source),
					{ deep: true },
				)
				subscriptions.set(key, { source, stop })
				refresh(key, source)
			}
		},
		{ immediate: true },
	)
	onScopeDispose(() => {
		pending.clear()
		for (const sub of subscriptions.values()) sub.stop()
	})
	return {
		sourceData,
		isSpinLoading,
		isSourceLoading,
		refreshLinked,
		updateSource,
		updateRequestSource,
	}
}
