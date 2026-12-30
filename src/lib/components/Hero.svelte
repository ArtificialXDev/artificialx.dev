<script lang="ts">
	import { engine, ek, lerp, clamp } from '$lib/engine';
	import { ui } from '$lib/ui.svelte';

	let h1: HTMLHeadingElement;
	let canvas = $state<HTMLCanvasElement | undefined>(undefined);
	const word1 = Array.from('SHAHZAIN');
	const word2 = Array.from('KHAN');

	const gs = {
		t: 4.2,
		px: 0,
		py: 0,
		pullx: 0,
		pully: 0,
		ptx: 0,
		pty: 0,
		drag: false,
		lx: 0,
		ly: 0,
		burst: null as null | { x: number; y: number; t0: number }
	};
	let glReady = false;

	function heroDown(e: PointerEvent) {
		if (!glReady || !canvas) return;
		gs.drag = true;
		gs.lx = e.clientX;
		gs.ly = e.clientY;
		const r = canvas.getBoundingClientRect();
		gs.burst = {
			x: (e.clientX - (r.left + r.width / 2)) / r.height,
			y: -(e.clientY - (r.top + r.height / 2)) / r.height,
			t0: performance.now()
		};
		try {
			canvas.setPointerCapture(e.pointerId);
		} catch (err) {
			/* ignore */
		}
	}
	function heroMove(e: PointerEvent) {
		if (!glReady || !gs.drag || !canvas) return;
		const r = canvas.getBoundingClientRect();
		const dx = (e.clientX - gs.lx) / r.height;
		const dy = -(e.clientY - gs.ly) / r.height;
		gs.lx = e.clientX;
		gs.ly = e.clientY;
		gs.ptx = clamp(gs.ptx + dx * 1.7, -0.55, 0.55);
		gs.pty = clamp(gs.pty + dy * 1.7, -0.55, 0.55);
		const m = Math.hypot(gs.ptx, gs.pty);
		if (m > 0.6) {
			gs.ptx *= 0.6 / m;
			gs.pty *= 0.6 / m;
		}
	}
	function heroUp() {
		gs.drag = false;
		gs.ptx = 0;
		gs.pty = 0;
	}

	/* per-character lean toward the pointer */
	$effect(() => {
		if (!h1 || engine.reduce || !engine.fine) return;
		const chars = Array.from(h1.querySelectorAll<HTMLElement>('.ci'));
		let centers: { el: HTMLElement; x: number; y: number }[] = [];
		const measure = () => {
			centers = chars.map((el) => {
				const r = el.getBoundingClientRect();
				return { el, x: r.left + r.width / 2 + window.scrollX, y: r.top + r.height / 2 + window.scrollY };
			});
		};
		measure();
		const t1 = setTimeout(measure, 1500);
		const t2 = setTimeout(measure, 3000);
		window.addEventListener('resize', measure, { passive: true });
		const off = engine.tick(() => {
			const px = engine.ptr.x + window.scrollX;
			const py = engine.ptr.y + window.scrollY;
			for (const c of centers) {
				const dx = px - c.x;
				const dy = py - c.y;
				const f = Math.max(0, 1 - Math.hypot(dx, dy) / 760);
				const rot = clamp(dx / 100, -7, 7) * f;
				const ty = clamp(-Math.abs(dx) / 170, -9, 0) * f;
				const tx = clamp(dx / 240, -5, 5) * f;
				c.el.style.transform = `translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) rotate(${rot.toFixed(2)}deg)`;
			}
		});
		return () => {
			clearTimeout(t1);
			clearTimeout(t2);
			window.removeEventListener('resize', measure);
			off();
		};
	});

	/* WebGL field */
	$effect(() => {
		const cv = canvas;
		if (!cv) return;
		const heroEl = cv.parentElement as HTMLElement;
		let gl: WebGLRenderingContext | null = null;
		try {
			gl =
				(cv.getContext('webgl', {
					alpha: false,
					antialias: false,
					depth: false,
					stencil: false,
					powerPreference: 'low-power'
				}) as WebGLRenderingContext | null) ||
				(cv.getContext('experimental-webgl') as WebGLRenderingContext | null);
		} catch (err) {
			gl = null;
		}
		const fail = () => {
			heroEl.classList.add('no-gl');
			cv.style.display = 'none';
		};
		if (!gl) {
			fail();
			return;
		}
		const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
		const FS = [
			'precision highp float;',
			'uniform vec2 uRes;uniform float uT;uniform float uS;uniform vec2 uP;uniform vec2 uPull;uniform vec2 uB;uniform float uBt;',
			'float H(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
			'float N(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);',
			'return mix(mix(H(i),H(i+vec2(1.,0.)),u.x),mix(H(i+vec2(0.,1.)),H(i+vec2(1.,1.)),u.x),u.y);}',
			'float F(vec2 p){float s=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<4;i++){s+=a*N(p);p=m*p;a*=.5;}return s;}',
			'void main(){',
			'vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y;',
			'vec2 dv=uv-uB;float dl=length(dv)+1e-4;',
			'float bw=exp(-dl*4.2)*uBt;',
			'vec2 p=uv*vec2(1.1,1.5)+vec2(0.,uS*.45)+uP*.22+uPull+(dv/dl)*bw*.5;',
			'float t=uT*.045;',
			'vec2 q=vec2(F(p+vec2(0.,t)),F(p+vec2(5.2,1.3-t)));',
			'vec2 r=vec2(F(p+2.*q+vec2(1.7,9.2)+t*.7),F(p+2.*q+vec2(8.3,2.8)-t*.6));',
			'float f=F(p+2.*r);',
			'float s=smoothstep(.33,.69,f);',
			'float vein=pow(s,3.);',
			'float band=s*s;',
			'float vig=smoothstep(1.5,.05,length(uv*vec2(.74,1.)));',
			'float up=.32+.68*smoothstep(-.7,.75,uv.y);',
			'vec3 acc=vec3(.424,.608,1.);',
			'vec3 col=vec3(.0235);',
			'col+=acc*(vein*1.1+band*.2)*up*(.18+.82*vig);',
			'col+=vec3(.765,.831,1.)*vein*vein*.55*up*vig;',
			'float ring=smoothstep(.06,.0,abs(dl-(1.-uBt)*.62))*uBt;',
			'col+=vec3(.765,.831,1.)*ring*.5+bw*.22;',
			'col+=(H(gl_FragCoord.xy+fract(uT)*117.)-.5)*.02;',
			'gl_FragColor=vec4(col,1.);',
			'}'
		].join('\n');
		const mk = (type: number, src: string) => {
			const sh = gl!.createShader(type);
			gl!.shaderSource(sh!, src);
			gl!.compileShader(sh!);
			if (!gl!.getShaderParameter(sh!, gl!.COMPILE_STATUS)) {
				gl!.deleteShader(sh!);
				return null;
			}
			return sh;
		};
		const vs = mk(gl.VERTEX_SHADER, VS);
		const fs = mk(gl.FRAGMENT_SHADER, FS);
		const prog = gl.createProgram();
		if (!vs || !fs) {
			fail();
			return;
		}
		gl.attachShader(prog, vs);
		gl.attachShader(prog, fs);
		gl.linkProgram(prog);
		if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
			fail();
			return;
		}
		gl.useProgram(prog);
		const buf = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, buf);
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
		const aLoc = gl.getAttribLocation(prog, 'a');
		gl.enableVertexAttribArray(aLoc);
		gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);
		const U = (n: string) => gl!.getUniformLocation(prog, n);
		const u = { res: U('uRes'), t: U('uT'), s: U('uS'), p: U('uP'), pull: U('uPull'), b: U('uB'), bt: U('uBt') };
		let W = 0;
		let Hh = 0;
		const resize = () => {
			const r = cv.getBoundingClientRect();
			const k = Math.min(window.devicePixelRatio || 1, 1.5) * 0.72;
			const w = Math.max(2, Math.round(r.width * k));
			const h = Math.max(2, Math.round(r.height * k));
			if (w === W && h === Hh) return;
			W = w;
			Hh = h;
			cv.width = w;
			cv.height = h;
			gl!.viewport(0, 0, w, h);
		};
		const draw = (t: number, s: number, px: number, py: number, pullx: number, pully: number, bx: number, by: number, bt: number) => {
			resize();
			gl!.uniform2f(u.res, W, Hh);
			gl!.uniform1f(u.t, t);
			gl!.uniform1f(u.s, s);
			gl!.uniform2f(u.p, px, py);
			gl!.uniform2f(u.pull, pullx, pully);
			gl!.uniform2f(u.b, bx, by);
			gl!.uniform1f(u.bt, bt);
			gl!.drawArrays(gl!.TRIANGLES, 0, 3);
		};
		glReady = true;
		if (engine.reduce) {
			draw(4.0, 0, 0, 0, 0, 0, 9, 9, 0);
			return;
		}
		let heroVisible = true;
		let io: IntersectionObserver | undefined;
		if ('IntersectionObserver' in window) {
			io = new IntersectionObserver((es) => (heroVisible = es[0].isIntersecting), { threshold: 0.01 });
			io.observe(heroEl);
		}
		const onResize = () => {};
		window.addEventListener('resize', onResize, { passive: true });
		const off = engine.tick((now, dt) => {
			if (!heroVisible || document.hidden) return;
			gs.t += dt * 0.06;
			gs.px = lerp(gs.px, (engine.ptr.x / window.innerWidth - 0.5) * 2, ek(dt, 280));
			gs.py = lerp(gs.py, -(engine.ptr.y / window.innerHeight - 0.5) * 2, ek(dt, 280));
			gs.pullx = lerp(gs.pullx, gs.ptx, ek(dt, gs.drag ? 60 : 420));
			gs.pully = lerp(gs.pully, gs.pty, ek(dt, gs.drag ? 60 : 420));
			let bt = 0;
			let bx = 9;
			let by = 9;
			if (gs.burst) {
				const age = (now - gs.burst.t0) / 950;
				if (age < 1) {
					bt = 1 - age;
					bx = gs.burst.x;
					by = gs.burst.y;
				}
			}
			draw(gs.t, clamp(window.scrollY / (window.innerHeight || 1), 0, 1), gs.px, gs.py, gs.pullx, gs.pully, bx, by, bt);
		});
		return () => {
			glReady = false;
			off();
			io?.disconnect();
			window.removeEventListener('resize', onResize);
		};
	});

	/* parallax between the two lines */
	$effect(() => {
		if (!h1 || engine.reduce) return;
		const lns = Array.from(h1.querySelectorAll<HTMLElement>('.ln'));
		if (lns.length < 2) return;
		const heroEl = h1.closest('.hero') as HTMLElement;
		const off = engine.tick(() => {
			const y = window.scrollY;
			if (y > heroEl.offsetHeight + 200) return;
			lns[0].style.transform = `translate3d(0,${(y * 0.07).toFixed(1)}px,0)`;
			lns[1].style.transform = `translate3d(0,${(y * 0.16).toFixed(1)}px,0)`;
		});
		return off;
	});
</script>

<section class="hero" id="top" aria-labelledby="hero-h">
	<canvas
		id="gl"
		aria-hidden="true"
		bind:this={canvas}
		onpointerdown={heroDown}
		onpointermove={heroMove}
		onpointerup={heroUp}
		onpointercancel={heroUp}
	></canvas>
	<div class="hero-in">
		<h1 class="hero-name" class:on={ui.heroReveal} id="hero-h" aria-label="Shahzain Khan" bind:this={h1}>
			<span class="ln" aria-hidden="true">
				<span class="line">
					<span class="word">
						{#each word1 as c, i (i)}<span class="ch" style={`--i:${i}`}><i class="ci">{c}</i></span>{/each}
					</span>
				</span>
			</span>
			<span class="ln" aria-hidden="true">
				<span class="line">
					<span class="word">
						{#each word2 as c, i (i)}<span class="ch" style={`--i:${i}`}><i class="ci">{c}</i></span>{/each}
					</span>
					<em class="hero-em">compilers, runtimes, tools</em>
				</span>
			</span>
		</h1>
	</div>
</section>
