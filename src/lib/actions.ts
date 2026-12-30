import { engine } from '$lib/engine';

export function reveal(node: HTMLElement) {
	if (engine.reduce || !('IntersectionObserver' in window)) {
		node.classList.add('in');
		return;
	}
	const io = new IntersectionObserver(
		(es) => {
			for (const en of es) {
				if (en.isIntersecting) {
					node.classList.add('in');
					io.disconnect();
				}
			}
		},
		{ rootMargin: '0px 0px -6% 0px', threshold: 0.06 }
	);
	io.observe(node);
	return {
		destroy() {
			io.disconnect();
		}
	};
}

export function tilt(node: HTMLElement) {
	if (engine.reduce || !engine.fine) return;
	let raf = false;
	let rx = 0;
	let ry = 0;
	const onMove = (e: PointerEvent) => {
		if (e.pointerType === 'touch') return;
		const r = node.getBoundingClientRect();
		rx = ((e.clientY - r.top) / r.height - 0.5) * -7;
		ry = ((e.clientX - r.left) / r.width - 0.5) * 9;
		if (!raf) {
			raf = true;
			requestAnimationFrame(() => {
				raf = false;
				node.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(0)`;
			});
		}
	};
	const onLeave = () => {
		node.style.transform = '';
	};
	node.addEventListener('pointermove', onMove);
	node.addEventListener('pointerleave', onLeave);
	return {
		destroy() {
			node.removeEventListener('pointermove', onMove);
			node.removeEventListener('pointerleave', onLeave);
		}
	};
}
