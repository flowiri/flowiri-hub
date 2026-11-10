// Tina field that lets editors draw (Excalidraw) without leaving the CMS.
// The drawing is stored as an SVG in the media library (committed to Git) with
// the editable scene embedded, so it can be reopened and edited later.
import React, { Suspense, lazy, useState } from 'react';
import { useCMS, wrapFieldsWithMeta } from 'tinacms';
import { MEDIA_ROOT } from '../constants';

// Excalidraw is large and browser-only: load it when the editor opens.
const DrawingEditor = lazy(() => import('./DrawingEditor'));

const UPLOAD_DIR = 'drawings';

// Drawings saved during this session, keyed by field value. Lets editors reopen
// a drawing before it is reachable on the deployed site.
const savedThisSession = new Map<string, Blob>();

// TinaCloud media URLs (https://assets.tina.io/<clientId>/<path>) do not allow
// cross-origin fetches. Once the site is deployed, the same file is served
// from this origin at /<mediaRoot>/<path>.
function candidateUrls(value: string): string[] {
	const urls = [value];
	try {
		const url = new URL(value, window.location.href);
		if (url.origin !== window.location.origin) {
			const [, , ...rest] = url.pathname.split('/');
			urls.push(`/${MEDIA_ROOT}/${rest.join('/')}`);
		}
	} catch {
		// value is not a URL; only the raw value is tried
	}
	return urls;
}

async function loadDrawing(value: string): Promise<Blob> {
	const cached = savedThisSession.get(value);
	if (cached) return cached;
	for (const url of candidateUrls(value)) {
		try {
			const res = await fetch(url);
			if (res.ok) return await res.blob();
		} catch {
			// try the next candidate
		}
	}
	throw new Error(
		'Không tải được file hình vẽ. Nếu vừa lưu, hãy đợi website deploy xong rồi thử lại.',
	);
}

export const DrawingField = wrapFieldsWithMeta((props) => {
	const cms = useCMS();
	const value = (props.input.value as string) || '';
	const [editing, setEditing] = useState<{ source: Blob | null } | null>(null);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');

	async function open() {
		setError('');
		if (!value) {
			setEditing({ source: null });
			return;
		}
		setBusy(true);
		try {
			setEditing({ source: await loadDrawing(value) });
		} catch (e) {
			setError(e instanceof Error ? e.message : String(e));
		} finally {
			setBusy(false);
		}
	}

	async function save(svg: Blob) {
		const file = new File([svg], `drawing-${Date.now().toString(36)}.excalidraw.svg`, {
			type: 'image/svg+xml',
		});
		const [media] = await cms.media.persist([{ directory: UPLOAD_DIR, file }]);
		if (!media) throw new Error('Upload hình vẽ thất bại');
		const store = cms.media.store as { parse?: (media: unknown) => string };
		const next = typeof store.parse === 'function' ? store.parse(media) : (media.src ?? '');
		savedThisSession.set(next, svg);
		props.input.onChange(next);
		setEditing(null);
	}

	return (
		<div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
			{value ? (
				<img
					src={value}
					alt="Hình vẽ"
					style={{ maxWidth: '100%', border: '1px solid #e1ddec', borderRadius: 6, background: '#fff' }}
				/>
			) : (
				<p style={{ margin: 0, color: '#6b7280', fontSize: 14 }}>Chưa có hình vẽ.</p>
			)}
			<div style={{ display: 'flex', gap: 8 }}>
				<button type="button" onClick={open} disabled={busy} style={buttonStyle}>
					{busy ? 'Đang mở…' : value ? 'Sửa hình vẽ' : 'Vẽ mới'}
				</button>
				{value && (
					<button type="button" onClick={() => props.input.onChange('')} style={buttonStyle}>
						Gỡ hình vẽ
					</button>
				)}
			</div>
			{error && <p style={{ margin: 0, color: '#dc2626', fontSize: 13 }}>{error}</p>}
			{editing && (
				<Suspense fallback={null}>
					<DrawingEditor source={editing.source} onSave={save} onCancel={() => setEditing(null)} />
				</Suspense>
			)}
		</div>
	);
});

const buttonStyle: React.CSSProperties = {
	padding: '6px 12px',
	border: '1px solid #c7c3d4',
	borderRadius: 6,
	background: '#fff',
	cursor: 'pointer',
	fontSize: 14,
};
