import { getCollection, type CollectionEntry } from 'astro:content';
import { slugify } from './slugify';

export type Post = CollectionEntry<'blog'>;

// Drafts show up in `npm run dev` but are never built for production.
export async function getPublishedPosts() {
	const posts = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft);
	return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

const dateFormat = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'long' });

export function formatDate(date: Date) {
	return dateFormat.format(date);
}

export function tagHref(tag: string) {
	return `/blog/tags/${slugify(tag)}/`;
}

// Every tag with its post count, most used first. Tags that slugify to the same
// URL ("Giới thiệu" / "giới thiệu") are merged under the first spelling seen.
export function collectTags(posts: Post[]) {
	const tags = new Map<string, { label: string; slug: string; count: number }>();
	for (const post of posts) {
		for (const label of post.data.tags) {
			const slug = slugify(label);
			if (!slug) continue;
			const entry = tags.get(slug) ?? { label, slug, count: 0 };
			entry.count++;
			tags.set(slug, entry);
		}
	}
	return [...tags.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'vi'));
}

// Vietnamese is written syllable by syllable, so ~220 "words" per minute.
export function readingMinutes(body = '') {
	const text = body
		.replace(/<[A-Z][\s\S]*?\/>/g, ' ') // MDX blocks (<Chart ... />): data, not prose
		.replace(/```[\s\S]*?```/g, ' ');
	const words = text.split(/\s+/).filter(Boolean).length;
	return Math.max(1, Math.round(words / 220));
}

// Stable tint per post for posts without a cover image, from a curated set of
// hues (indigo, violet, rose, sky, teal, amber) so no card ends up muddy.
const HUES = [232, 262, 336, 204, 172, 28];

export function postHue(id: string) {
	let hash = 0;
	for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
	return HUES[hash % HUES.length];
}
