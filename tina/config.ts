import { defineConfig, type TinaField } from 'tinacms';
import { MEDIA_ROOT } from './constants';
import { blockTemplates } from './templates';

// Branch that TinaCloud reads from and commits to. Set automatically by the host
// during builds: CF_PAGES_BRANCH (Cloudflare Pages), WORKERS_CI_BRANCH (Cloudflare
// Workers Builds), HEAD (Netlify).
const branch =
	process.env.GITHUB_BRANCH ||
	process.env.CF_PAGES_BRANCH ||
	process.env.WORKERS_CI_BRANCH ||
	process.env.HEAD ||
	'main';

// Vietnamese-friendly file names: "Báo cáo quý 3" -> "bao-cao-quy-3".
function slugify(text = ''): string {
	return text
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/đ/g, 'd')
		.replace(/Đ/g, 'D')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
}

const filename = { slugify: (values: Record<string, unknown>) => slugify(String(values.title ?? '')) };

const title: TinaField = { name: 'title', label: 'Tiêu đề', type: 'string', isTitle: true, required: true };

const body: TinaField = {
	name: 'body',
	label: 'Nội dung',
	type: 'rich-text',
	isBody: true,
	templates: blockTemplates,
};

export default defineConfig({
	branch,
	clientId: process.env.TINA_CLIENT_ID,
	token: process.env.TINA_TOKEN,
	build: {
		outputFolder: 'admin',
		publicFolder: 'public',
	},
	media: {
		tina: {
			mediaRoot: MEDIA_ROOT,
			publicFolder: 'public',
		},
	},
	schema: {
		collections: [
			{
				name: 'docs',
				label: 'Docs (spaces public)',
				path: 'src/content/docs',
				format: 'mdx',
				ui: { filename },
				fields: [
					title,
					{ name: 'description', label: 'Mô tả', type: 'string', ui: { component: 'textarea' } },
					{
						name: 'sidebar',
						label: 'Sidebar',
						type: 'object',
						fields: [
							{ name: 'label', label: 'Tên hiển thị trong sidebar', type: 'string' },
							{ name: 'order', label: 'Thứ tự', type: 'number' },
						],
					},
					{ name: 'draft', label: 'Bản nháp (không public)', type: 'boolean' },
					body,
				],
			},
			{
				name: 'blog',
				label: 'Blog',
				path: 'src/content/blog',
				format: 'mdx',
				defaultItem: () => ({ pubDate: new Date().toISOString(), draft: true }),
				ui: { filename },
				fields: [
					title,
					{ name: 'description', label: 'Tóm tắt', type: 'string', ui: { component: 'textarea' } },
					{ name: 'pubDate', label: 'Ngày đăng', type: 'datetime', required: true },
					{ name: 'updatedDate', label: 'Ngày cập nhật', type: 'datetime' },
					{ name: 'cover', label: 'Ảnh bìa', type: 'image' },
					{ name: 'tags', label: 'Thẻ', type: 'string', list: true },
					{ name: 'draft', label: 'Bản nháp (không public)', type: 'boolean' },
					body,
				],
			},
			{
				name: 'internal',
				label: 'Internal (không public)',
				path: 'content/internal',
				format: 'mdx',
				ui: { filename },
				fields: [title, body],
			},
		],
	},
});
