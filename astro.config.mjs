// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import starlight from '@astrojs/starlight';
import mdx from '@astrojs/mdx';
import starlightSidebarTopics from 'starlight-sidebar-topics';
import AutoImport from 'astro-auto-import';
import mermaid from 'astro-mermaid';
import { spaces } from './src/spaces.ts';
import { SITE_TITLE } from './src/consts.ts';

export default defineConfig({
	// site: 'https://docs.example.com', // set your domain for canonical URLs and sitemap
	// Home page and blog fonts, downloaded at build time and served from this site.
	// Both cover Vietnamese diacritics.
	fonts: [
		{
			provider: fontProviders.google(),
			name: 'Be Vietnam Pro',
			cssVariable: '--font-sans',
			weights: [400, 500, 600, 700],
			styles: ['normal', 'italic'],
			subsets: ['latin', 'vietnamese'],
			fallbacks: ['system-ui', 'sans-serif'],
		},
		{
			provider: fontProviders.google(),
			name: 'Newsreader',
			cssVariable: '--font-serif',
			weights: ['400 700'],
			styles: ['normal', 'italic'],
			subsets: ['latin', 'vietnamese'],
			fallbacks: ['Georgia', 'serif'],
		},
	],
	integrations: [
		// Blocks inserted from TinaCMS (<Chart>, <Embed>, <Drawing>, <Callout>) work in every MDX file
		// without import lines. Needs @astrojs/mdx listed explicitly (see end of array).
		AutoImport({
			imports: ['./src/components/Chart.astro', './src/components/Embed.astro', './src/components/Drawing.astro', './src/components/Callout.astro'],
		}),
		// ```mermaid code blocks -> diagrams. Must come before Starlight.
		mermaid({ autoTheme: true }),
		starlight({
			title: SITE_TITLE,
			defaultLocale: 'root',
			locales: { root: { label: 'Tiếng Việt', lang: 'vi' } },
			customCss: ['./src/styles/blocks.css'],
			// Wrap long lines in code blocks instead of scrolling sideways.
			expressiveCode: { defaultProps: { wrap: true } },
			plugins: [
				starlightSidebarTopics(
					spaces.map((space) => ({
						label: space.label,
						link: `/${space.slug}/`,
						icon: space.icon,
						items: [{ autogenerate: { directory: space.slug } }],
					})),
				),
			],
		}),
		// Listed explicitly so astro-auto-import can hook into it. Same options Starlight
		// would use if it added MDX itself.
		mdx({ optimize: true }),
	],
});
