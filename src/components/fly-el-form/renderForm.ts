import { h, resolveComponent, type VNode } from 'vue'
import { renderField, type FieldContext } from './renderField'
import type { FormSchema, FormValues, FormItem } from './types'

interface Context extends FieldContext {
	content: FormSchema
	rules: FormValues
	loading: boolean
	reset: () => void
	submit: () => void
}
interface Options {
	model: string
	status: string
	formProps: FormValues
	formEvents: FormValues
	formItemProps: FormValues
	formColProps: FormValues
	formRowProps: FormValues
	footerRowProps: FormValues
	action: string[]
	actionProps: FormValues
	inlineBlock: boolean
	showFooter: boolean
}
function label(item: FormItem) {
	return h('span', { class: 'fly-form-item-tips' }, [
		item.name,
		h(
			resolveComponent('el-popover'),
			{
				placement: 'top-start',
				title: '提示',
				width: 200,
				trigger: 'hover',
				...item.tipLabelProps,
			},
			{
				reference: () =>
					h(
						resolveComponent('el-icon'),
						{ class: 'fly-form-item-tips-icon' },
						{ default: () => h(resolveComponent('QuestionFilled')) },
					),
				default: () => item.tips,
			},
		),
	])
}
function footer(props: Options, ctx: Context) {
	const search = props.model === 'search'
	const buttons = () =>
		props.action.map((key) => {
			const custom = props.actionProps[key]
			const submit = key === 'submit'
			if (!submit && key !== 'reset' && !custom) return null
			const text = submit
				? search
					? '搜索'
					: props.status === 'create'
						? '保存'
						: '修改'
				: '重置'
			return h(
				resolveComponent('el-button'),
				{
					key,
					type: submit ? 'primary' : 'default',
					...custom?.componentProps,
					onClick: submit
						? ctx.submit
						: key === 'reset'
							? ctx.reset
							: undefined,
					...custom?.componentEvents,
				},
				{ default: () => custom?.text ?? text },
			)
		})
	if (search) return buttons()
	if (props.showFooter)
		return h(
			resolveComponent('el-row'),
			{
				...props.formRowProps,
				class: 'fly-form-footer',
				justify: 'end',
				...props.footerRowProps,
			},
			{ default: buttons },
		)
}
export function renderForm(props: Options, ctx: Context) {
	const search = props.model === 'search'
	const row = resolveComponent('el-row')
	function renderItems(items: FormSchema, inRow = false): VNode[] {
		const nodes: VNode[] = []
		for (const item of items) {
			if (
				item.hidden ||
				(item.visitable && !item.visitable(props.status, ctx.values))
			)
				continue
			if (item.type === 'el-row') {
				nodes.push(
					h(
						row,
						{
							...props.formRowProps,
							...item.componentProps,
							key: item.key,
							class: ['fly-form-row', item.class],
							style: item.style,
						},
						{ default: () => renderItems(item.children ?? [], true) },
					),
				)
			} else if (item.type === 'Title' || item.type === 'title') {
				nodes.push(
					h(row, item.componentProps ?? {}, {
						default: () =>
							h(
								'h3',
								{ class: ['fly-form-title', item.class], style: item.style },
								typeof item.slot === 'function'
									? item.slot(h)
									: (item.slot ?? item.name),
							),
					}),
				)
			} else {
				const field = item as FormItem
				const renderItem = () =>
					h(
						resolveComponent('el-form-item'),
						{
							key: field.key,
							prop: field.key,
							label: field.name,
							class: ['fly-form-item', field.class],
							...props.formItemProps,
							...field.formItemProps,
						},
						{
							...(field.tips ? { label: () => label(field) } : {}),
							default: () => renderField(field, ctx),
						},
					)
				if (inRow)
					nodes.push(
						h(
							resolveComponent('el-col'),
							{ ...props.formColProps, ...field.colProps, key: field.key },
							{ default: renderItem },
						),
					)
				else if (search || props.inlineBlock) nodes.push(renderItem())
				else
					nodes.push(
						h(
							row,
							{ key: field.key, class: 'fly-form-row' },
							{ default: renderItem },
						),
					)
			}
		}
		return nodes
	}
	const form = h(
		resolveComponent('ElForm'),
		{
			ref: 'FlyFormRef',
			model: ctx.values,
			rules: ctx.rules,
			...props.formProps,
			...(search ? { inline: true } : {}),
			...(props.formProps.hideLabel ? { labelPosition: 'top' } : {}),
			...props.formEvents,
		},
		{ default: () => [...renderItems(ctx.content), footer(props, ctx)] },
	)
	return h(
		'div',
		{
			class: [
				'fly-form',
				props.formProps.class,
				{
					'fly-form-hide-label': props.formProps.hideLabel,
					'fly-search': search,
				},
			],
		},
		[
			form,
			ctx.loading
				? h('div', { class: 'fly-form-spin-overlay' }, [
						h('div', { class: 'fly-form-spin-spinner' }),
					])
				: null,
		],
	)
}
