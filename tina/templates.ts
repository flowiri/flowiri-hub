// Blocks editors can insert into a rich-text body. Each template name must match
// a component in src/components/ (auto-imported into every MDX file).
import type { Template } from 'tinacms';
import { CHART_TYPE_OPTIONS } from '../src/lib/chart';
import { DrawingField } from './fields/DrawingField';

const chart: Template = {
	name: 'Chart',
	label: 'Biểu đồ (từ bảng số liệu)',
	ui: {
		defaultItem: {
			type: 'bar',
			title: 'Doanh thu theo tháng',
			data: 'Tháng,Doanh thu,Chi phí\nT1,120,80\nT2,150,95\nT3,170,100',
		},
	},
	fields: [
		{
			name: 'type',
			label: 'Loại biểu đồ',
			type: 'string',
			options: CHART_TYPE_OPTIONS.map(({ value, label }) => ({ value, label })),
		},
		{ name: 'title', label: 'Tiêu đề', type: 'string' },
		{
			name: 'data',
			label: 'Số liệu',
			type: 'string',
			required: true,
			description:
				'Dán bảng từ Google Sheets/Excel hoặc CSV. Dòng đầu là tên cột, cột đầu là nhãn (trục X), các cột sau là số liệu.',
			ui: { component: 'textarea' },
		},
		{ name: 'height', label: 'Chiều cao (px)', type: 'number', description: 'Mặc định 360' },
	],
};

const embed: Template = {
	name: 'Embed',
	label: 'Nhúng (Grafana, Looker Studio, Sheets, Figma…)',
	fields: [
		{
			name: 'url',
			label: 'URL nhúng',
			type: 'string',
			required: true,
			description: 'Dùng link "embed"/"publish to web" của công cụ nguồn.',
		},
		{ name: 'title', label: 'Mô tả ngắn', type: 'string' },
		{ name: 'height', label: 'Chiều cao (px)', type: 'number', description: 'Mặc định 480' },
	],
};

const drawing: Template = {
	name: 'Drawing',
	label: 'Hình vẽ (Excalidraw)',
	fields: [
		{
			// `image` type so TinaCloud converts media URLs like any other image.
			name: 'src',
			label: 'Hình vẽ',
			type: 'image',
			required: true,
			ui: { component: DrawingField },
		},
		{ name: 'caption', label: 'Chú thích', type: 'string' },
	],
};

const callout: Template = {
	name: 'Callout',
	label: 'Ghi chú nổi bật (Callout)',
	ui: { defaultItem: { type: 'note' } },
	fields: [
		{
			name: 'type',
			label: 'Loại',
			type: 'string',
			options: [
				{ value: 'note', label: 'ℹ️ Ghi chú (xanh dương)' },
				{ value: 'tip', label: '💡 Mẹo (xanh lá)' },
				{ value: 'warning', label: '⚠️ Lưu ý (vàng)' },
				{ value: 'danger', label: '🚫 Cảnh báo (đỏ)' },
			],
		},
		{ name: 'title', label: 'Tiêu đề (tuỳ chọn)', type: 'string' },
		{ name: 'children', label: 'Nội dung', type: 'rich-text' },
	],
};

export const blockTemplates: Template[] = [chart, embed, drawing, callout];
