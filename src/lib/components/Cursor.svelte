<script lang="ts">
	import { engine, ek, lerp } from '$lib/engine';

	let root: HTMLDivElement;
	let coreEl: HTMLSpanElement;
	let ringEl: HTMLSpanElement;
	let labEl: HTMLSpanElement;
	let caretEl: HTMLSpanElement;
	let ripEl: HTMLSpanElement;

	const S = { cx: 0, cy: 0, rx: 0, ry: 0, cs: 1, rs: 1, tx: 0, ty: 0 };

	function classify(t: Element | null): { label: string; lg?: boolean } | null {
		if (!t) return null;
		if (t.closest('.row-btn, .row-open')) return { label: 'OPEN' };
		if (t.closest('a[href^="mailto:"], .talk-mail, .mail')) return { label: 'SEND' };
		if (t.closest('#run-code')) return { label: 'PLAY' };
		if (t.closest('#gl')) return { label: 'DRAG', lg: true };
		if (t.closest('a[href], button, [role="button"], label, select, .fchip, .chip')) return { label: 'VIEW' };
		return null;
	}
	function isText(t: Element | null) {
		if (!t) return false;
		const el = t.closest('input, textarea, [contenteditable="true"]');
		if (!el) return false;
		if (el instanceof HTMLInputElement && ['checkbox', 'radio', 'range', 'button', 'submit', 'file', 'color'].includes(el.type)) return false;
		return true;
	}

	$effect(() => {
		if (!root || !coreEl || !ringEl || !labEl || !caretEl || !ripEl) return;
		if (engine.reduce) return;
		const fine = engine.fine;
		const doc = document.documentElement;
		if (fine) doc.classList.add('has-cur');
		else root.classList.add('touch');

		let down = false;
		let touchDown = false;
		let started = false;
		let hideAt = 0;
		let tHide: ReturnType<typeof setTimeout> | undefined;
		const press = { x: 0, y: 0 };

		const onMove = (e: PointerEvent) => {
			if (e.pointerType === 'touch') {
				if (touchDown) {
					S.tx = e.clientX;
					S.ty = e.clientY;
				}
				return;
			}
			root.classList.add('on');
		};
		const onDown = (e: PointerEvent) => {
			if (e.pointerType === 'touch') {
				clearTimeout(tHide);
				touchDown = true;
				S.tx = e.clientX;
				S.ty = e.clientY;
				root.classList.remove('trel', 'tlab');
				root.classList.add('on', 'tdown');
				const info = classify(e.target as Element);
				if (info) {
					labEl.textContent = info.label;
					root.classList.add('tlab');
				}
				return;
			}
			down = true;
			press.x = e.clientX;
			press.y = e.clientY;
			root.classList.add('on', 'down');
		};
		const ripple = (x: number, y: number) => {
			if (!ripEl) return;
			ripEl.style.left = x + 'px';
			ripEl.style.top = y + 'px';
			try {
				ripEl.animate(
					[
						{ transform: 'scale(.2)', opacity: 0.8 },
						{ transform: 'scale(2.6)', opacity: 0 }
					],
					{ duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' }
				);
			} catch {
				/* ignore */
			}
		};
		const onUp = (e: PointerEvent) => {
			if (e.pointerType === 'touch') {
				if (!touchDown) return;
				touchDown = false;
				root.classList.remove('tdown', 'tlab');
				root.classList.add('trel');
				tHide = setTimeout(() => {
					root.classList.remove('trel', 'on');
				}, 460);
				return;
			}
			if (!down) return;
			down = false;
			root.classList.remove('down');
			ripple(press.x, press.y);
		};
		const onCancel = (e: PointerEvent) => {
			if (e.pointerType === 'touch') {
				touchDown = false;
				root.classList.remove('tdown', 'tlab', 'trel', 'on');
				return;
			}
			down = false;
			root.classList.remove('down');
		};
		const onOver = (e: PointerEvent) => {
			if (e.pointerType === 'touch') return;
			const t = e.target as Element | null;
			const text = isText(t);
			root.classList.toggle('text', text);
			if (text) {
				root.classList.remove('hover', 'lg');
				return;
			}
			const info = classify(t);
			if (info) {
				if (labEl.textContent !== info.label) labEl.textContent = info.label;
				root.classList.toggle('lg', !!info.lg);
				root.classList.add('hover');
			} else {
				root.classList.remove('hover', 'lg');
			}
		};
		const onOut = (e: PointerEvent) => {
			if (e.relatedTarget) return;
			root.classList.remove('on', 'hover', 'lg', 'text');
		};

		const off = engine.tick((now, dt) => {
			if (fine) {
				const px = engine.ptr.x;
				const py = engine.ptr.y;
				if (!started) {
					started = true;
					S.cx = S.rx = px;
					S.cy = S.ry = py;
				}
				S.cx = lerp(S.cx, px, ek(dt, 24));
				S.cy = lerp(S.cy, py, ek(dt, 24));
				S.rx = lerp(S.rx, px, ek(dt, 118));
				S.ry = lerp(S.ry, py, ek(dt, 118));
				const k = ek(dt, 64);
				const csT = down ? 0.8 : root.classList.contains('hover') || root.classList.contains('text') ? 0 : 1;
				const rsT = down ? 0.8 : 1;
				S.cs = lerp(S.cs, csT, k);
				S.rs = lerp(S.rs, rsT, k);
				coreEl.style.transform = `translate3d(${S.cx.toFixed(2)}px,${S.cy.toFixed(2)}px,0) scale(${S.cs.toFixed(3)})`;
				ringEl.style.transform = `translate3d(${S.rx.toFixed(2)}px,${S.ry.toFixed(2)}px,0) scale(${S.rs.toFixed(3)})`;
				caretEl.style.transform = `translate3d(${S.cx.toFixed(2)}px,${S.cy.toFixed(2)}px,0)`;
			} else {
				ringEl.style.transform = `translate3d(${S.tx}px,${S.ty}px,0)`;
				hideAt = now;
			}
		});

		window.addEventListener('pointermove', onMove, { passive: true });
		window.addEventListener('pointerdown', onDown, { passive: true });
		window.addEventListener('pointerup', onUp, { passive: true });
		window.addEventListener('pointercancel', onCancel, { passive: true });
		window.addEventListener('pointerover', onOver, { passive: true });
		window.addEventListener('pointerout', onOut, { passive: true });
		return () => {
			window.removeEventListener('pointermove', onMove);
			window.removeEventListener('pointerdown', onDown);
			window.removeEventListener('pointerup', onUp);
			window.removeEventListener('pointercancel', onCancel);
			window.removeEventListener('pointerover', onOver);
			window.removeEventListener('pointerout', onOut);
			clearTimeout(tHide);
			off();
			doc.classList.remove('has-cur');
			root.classList.remove('on', 'hover', 'lg', 'text', 'down', 'touch', 'tdown', 'tlab', 'trel');
		};
	});
</script>

<div class="cur" id="cur" aria-hidden="true" bind:this={root}>
	<span class="cur-rip" bind:this={ripEl}></span>
	<span class="cur-ring" bind:this={ringEl}><span class="cur-lab" bind:this={labEl}></span></span>
	<span class="cur-caret" bind:this={caretEl}></span>
	<span class="cur-core" bind:this={coreEl}></span>
</div>
