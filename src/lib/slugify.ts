// Vietnamese-friendly slugs: "Báo cáo quý 3" -> "bao-cao-quy-3".
// Shared by the CMS (file names) and the site (tag URLs).
export function slugify(text = ''): string {
	return text
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/đ/g, 'd')
		.replace(/Đ/g, 'D')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
}
