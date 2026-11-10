import { getCollection } from 'astro:content';

// Drafts show up in `npm run dev` but are never built for production.
export async function getPublishedPosts() {
	const posts = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft);
	return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

const dateFormat = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'long' });

export function formatDate(date: Date) {
	return dateFormat.format(date);
}
