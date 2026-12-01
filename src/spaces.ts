import type { StarlightIcon } from '@astrojs/starlight/types';

// Public documentation spaces. Each entry is a folder under src/content/docs/
// and gets its own sidebar (like a GitBook space). To publish a new space:
// create src/content/docs/<slug>/index.mdx, then add an entry here.
// Private notes live in content/internal/ and are never built.
export interface Space {
	slug: string;
	label: string;
	description: string;
	icon: StarlightIcon; // Starlight icon name: https://starlight.astro.build/reference/icons/
}

export const spaces: Space[] = [
	{
		slug: 'handbook',
		label: 'Sổ tay',
		description: 'Quy trình, hướng dẫn làm việc và kiến thức chung.',
		icon: 'open-book',
	},
	{
		slug: 'product',
		label: 'Sản phẩm',
		description: 'Tài liệu sản phẩm, báo cáo và số liệu.',
		icon: 'puzzle',
	},
	{
		slug: 'infra',
		label: 'Hạ tầng',
		description: 'Checklist enumeration và audit hệ thống Linux, Windows.',
		icon: 'setting',
	},
];
