// Full-screen Excalidraw canvas opened from DrawingField.
import { Excalidraw, exportToSvg, loadFromBlob } from '@excalidraw/excalidraw';
import type { ExcalidrawImperativeAPI, ExcalidrawInitialDataState } from '@excalidraw/excalidraw/types';
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

// Copied into public/ by scripts/copy-excalidraw-assets.mjs.
const STYLESHEET = '/admin-vendor/excalidraw/index.css';

function ensureStylesheet() {
	if (document.querySelector(`link[href="${STYLESHEET}"]`)) return;
	const link = document.createElement('link');
	link.rel = 'stylesheet';
	link.href = STYLESHEET;
	document.head.appendChild(link);
}

interface Props {
	/** Previously saved SVG (with embedded scene), or null for a new drawing. */
	source: Blob | null;
	onSave: (svg: Blob) => Promise<void>;
	onCancel: () => void;
}

export default function DrawingEditor({ source, onSave, onCancel }: Props) {
	const api = useRef<ExcalidrawImperativeAPI | null>(null);
	const [initialData, setInitialData] = useState<ExcalidrawInitialDataState | null>(source ? null : {});
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState('');

	useEffect(ensureStylesheet, []);

	useEffect(() => {
		if (!source) return;
		loadFromBlob(source, null, null)
			.then((scene) => setInitialData({ elements: scene.elements, appState: scene.appState, files: scene.files }))
			.catch(() => setError('File này không chứa dữ liệu Excalidraw nên không sửa được.'));
	}, [source]);

	async function save() {
		const excalidraw = api.current;
		if (!excalidraw) return;
		const elements = excalidraw.getSceneElements();
		if (elements.length === 0) {
			setError('Hình vẽ đang trống.');
			return;
		}
		setSaving(true);
		setError('');
		try {
			const svg = await exportToSvg({
				elements,
				appState: {
					...excalidraw.getAppState(),
					exportEmbedScene: true,
					exportBackground: true,
					exportWithDarkMode: false,
				},
				files: excalidraw.getFiles(),
			});
			await onSave(new Blob([svg.outerHTML], { type: 'image/svg+xml' }));
		} catch (e) {
			setError(e instanceof Error ? e.message : String(e));
			setSaving(false);
		}
	}

	return createPortal(
		<div style={overlayStyle}>
			<div style={toolbarStyle}>
				<strong style={{ flex: 1 }}>Hình vẽ</strong>
				{error && <span style={{ color: '#dc2626' }}>{error}</span>}
				<button type="button" onClick={onCancel} disabled={saving} style={buttonStyle}>
					Huỷ
				</button>
				<button
					type="button"
					onClick={save}
					disabled={saving || !initialData}
					style={{ ...buttonStyle, background: '#2563eb', borderColor: '#2563eb', color: '#fff' }}
				>
					{saving ? 'Đang lưu…' : 'Lưu hình vẽ'}
				</button>
			</div>
			<div style={{ flex: 1, minHeight: 0 }}>
				{initialData && (
					<Excalidraw
						initialData={initialData}
						excalidrawAPI={(instance) => {
							api.current = instance;
						}}
						langCode="vi-VN"
					/>
				)}
			</div>
		</div>,
		document.body,
	);
}

const overlayStyle: React.CSSProperties = {
	position: 'fixed',
	inset: 0,
	zIndex: 2147483000,
	display: 'flex',
	flexDirection: 'column',
	background: '#fff',
	fontFamily: 'system-ui, sans-serif',
	fontSize: 14,
};

const toolbarStyle: React.CSSProperties = {
	display: 'flex',
	alignItems: 'center',
	gap: 8,
	padding: '8px 12px',
	borderBottom: '1px solid #e5e7eb',
};

const buttonStyle: React.CSSProperties = {
	padding: '6px 14px',
	border: '1px solid #c7c3d4',
	borderRadius: 6,
	background: '#fff',
	cursor: 'pointer',
	fontSize: 14,
};
