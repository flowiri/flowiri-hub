// Turns the table an editor pastes into a <Chart> block (CSV, TSV copied from
// Google Sheets/Excel, or semicolon-separated) into an ECharts option.
// First row = header: first cell labels the category column, the remaining
// cells name the series. Every following row = one category.

export const CHART_TYPE_OPTIONS = [
	{ value: 'bar', label: 'Cột' },
	{ value: 'stacked', label: 'Cột chồng' },
	{ value: 'line', label: 'Đường' },
	{ value: 'area', label: 'Vùng' },
	{ value: 'pie', label: 'Tròn (dùng cột số liệu đầu tiên)' },
] as const;
export type ChartType = (typeof CHART_TYPE_OPTIONS)[number]['value'];
export const CHART_TYPES: readonly string[] = CHART_TYPE_OPTIONS.map((option) => option.value);

export interface Series {
	name: string;
	values: (number | null)[];
}

export interface Table {
	categories: string[];
	series: Series[];
}

export function parseTable(text: string): Table {
	const lines = text
		.replace(/\r\n?/g, '\n')
		.split('\n')
		.filter((line) => line.trim() !== '');
	if (lines.length < 2) {
		throw new Error('Cần ít nhất 1 dòng tiêu đề và 1 dòng dữ liệu');
	}
	const delimiter = detectDelimiter(lines[0]);
	const [header, ...body] = lines.map((line) => splitRow(line, delimiter));
	if (header.length < 2) {
		throw new Error('Cần ít nhất 2 cột: cột nhãn và 1 cột số liệu');
	}
	return {
		categories: body.map((row) => (row[0] ?? '').trim()),
		series: header.slice(1).map((name, i) => ({
			name: name.trim(),
			values: body.map((row) => parseNumber(row[i + 1])),
		})),
	};
}

function detectDelimiter(headerLine: string): string {
	const unquoted = headerLine.replace(/"[^"]*"/g, '');
	if (unquoted.includes('\t')) return '\t';
	const commas = unquoted.split(',').length;
	const semicolons = unquoted.split(';').length;
	return semicolons > commas ? ';' : ',';
}

function splitRow(line: string, delimiter: string): string[] {
	const cells: string[] = [];
	let cell = '';
	let quoted = false;
	for (let i = 0; i < line.length; i++) {
		const ch = line[i];
		if (quoted) {
			if (ch === '"' && line[i + 1] === '"') {
				cell += '"';
				i++;
			} else if (ch === '"') {
				quoted = false;
			} else {
				cell += ch;
			}
		} else if (ch === '"' && cell.trim() === '') {
			quoted = true;
			cell = '';
		} else if (ch === delimiter) {
			cells.push(cell);
			cell = '';
		} else {
			cell += ch;
		}
	}
	cells.push(cell);
	return cells;
}

// Accepts 1234.5, 1,234.5, 1.234,5, 1234,5, 12%, and blank (gap in the series).
export function parseNumber(raw: string | undefined): number | null {
	const value = (raw ?? '').replace(/[\s\u00a0%]/g, '');
	if (value === '') return null;
	let normalized = value;
	if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(value)) {
		normalized = value.replace(/,/g, '');
	} else if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(value)) {
		normalized = value.replace(/\./g, '').replace(',', '.');
	} else if (/^-?\d+,\d+$/.test(value)) {
		normalized = value.replace(',', '.');
	}
	const number = Number(normalized);
	if (!Number.isFinite(number)) {
		throw new Error(`Giá trị không phải số: "${raw}"`);
	}
	return number;
}

const PALETTE = ['#4f7cff', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899'];
// Mid-tone colors so the same static SVG stays readable in light and dark themes.
const TEXT = '#8b8fa3';
const GRID = 'rgba(139, 143, 163, 0.25)';

export function buildOption(type: ChartType, title: string | undefined, table: Table) {
	const base = {
		animation: false,
		backgroundColor: 'transparent',
		color: PALETTE,
		textStyle: { color: TEXT, fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif' },
		title: title ? { text: title, left: 'center', textStyle: { color: TEXT, fontSize: 16 } } : undefined,
		legend: { bottom: 0, textStyle: { color: TEXT } },
	};

	if (type === 'pie') {
		const [first] = table.series;
		return {
			...base,
			series: [
				{
					type: 'pie',
					name: first.name,
					radius: ['35%', '62%'],
					center: ['50%', title ? '52%' : '46%'],
					data: table.categories.map((name, i) => ({ name, value: first.values[i] })),
					label: { color: TEXT, formatter: '{b}: {d}%' },
				},
			],
		};
	}

	return {
		...base,
		grid: { left: 64, right: 24, top: title ? 56 : 24, bottom: 56 },
		xAxis: {
			type: 'category',
			data: table.categories,
			axisLabel: { color: TEXT },
			axisLine: { lineStyle: { color: GRID } },
		},
		yAxis: {
			type: 'value',
			axisLabel: { color: TEXT },
			splitLine: { lineStyle: { color: GRID } },
		},
		series: table.series.map((series) => ({
			name: series.name,
			type: type === 'line' || type === 'area' ? 'line' : 'bar',
			data: series.values,
			stack: type === 'stacked' ? 'total' : undefined,
			areaStyle: type === 'area' ? { opacity: 0.25 } : undefined,
		})),
	};
}
