import {useEffect, useRef, useState} from 'react';
import {ASSETS, FRAG_SRC, VERT_SRC} from './tearShader';

const MAX_TEARS = 18;

interface TearCanvasProps {
  mode?: 0 | 1;
  tearDuration?: number;
  hint?: string;
  className?: string;
  ariaLabel?: string;
}

function compileShader(gl: WebGLRenderingContext, type: number, src: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error(gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createTexture(gl: WebGLRenderingContext, img: HTMLImageElement) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  return tex;
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

function easeOpening(t: number) {
  if (t >= 1) return 1;
  const inv = 1 - t;
  const q = 1 - inv * inv * inv * inv;
  const overshoot = Math.sin(t * Math.PI) * 0.065 * Math.pow(1 - t, 1.2);
  return q + overshoot;
}

export function TearCanvas({
  mode = 0,
  tearDuration = 2.8,
  hint,
  className = 'tear-canvas',
  ariaLabel = 'Interactive torn paper sky',
}: TearCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hintHidden, setHintHidden] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current as HTMLCanvasElement;
    if (!canvas) return;

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const gl =
      canvas.getContext('webgl', {alpha: false, antialias: false, powerPreference: 'high-performance'}) ||
      canvas.getContext('experimental-webgl');
    if (!gl) return;
    const context = gl as WebGLRenderingContext;

    const vs = compileShader(context, context.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(context, context.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;

    const program = context.createProgram();
    if (!program) return;
    context.attachShader(program, vs);
    context.attachShader(program, fs);
    context.linkProgram(program);
    if (!context.getProgramParameter(program, context.LINK_STATUS)) return;
    context.useProgram(program);

    const buffer = context.createBuffer();
    context.bindBuffer(context.ARRAY_BUFFER, buffer);
    context.bufferData(context.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), context.STATIC_DRAW);
    const aPos = context.getAttribLocation(program, 'aPos');
    context.enableVertexAttribArray(aPos);
    context.vertexAttribPointer(aPos, 2, context.FLOAT, false, 0, 0);

    const locs = {
      uSky: context.getUniformLocation(program, 'uSky'),
      uUnder: context.getUniformLocation(program, 'uUnder'),
      uHand: context.getUniformLocation(program, 'uHand'),
      uRes: context.getUniformLocation(program, 'uRes'),
      uSkyAspect: context.getUniformLocation(program, 'uSkyAspect'),
      uUnderAspect: context.getUniformLocation(program, 'uUnderAspect'),
      uTime: context.getUniformLocation(program, 'uTime'),
      uOpen: context.getUniformLocation(program, 'uOpen'),
      uMode: context.getUniformLocation(program, 'uMode'),
      uPointerNorm: context.getUniformLocation(program, 'uPointerNorm'),
      uCursor: context.getUniformLocation(program, 'uCursor'),
      uTears: context.getUniformLocation(program, 'uTears[0]') || context.getUniformLocation(program, 'uTears'),
    };

    let tears: {x: number; y: number; r: number; age: number; duration: number}[] = [];
    const tearVec = new Float32Array(MAX_TEARS * 4);
    let lastPoint: {x: number; y: number} | null = null;
    const ptrNorm = {x: 0, y: 0, tx: 0, ty: 0};
    const cursor = {x: 0, y: 0, active: 0, targetActive: 0};
    let inView = true;
    let ready = false;
    let disposed = false;
    let loadDoneAt = 0;
    let textures: {
      sky: WebGLTexture;
      under: WebGLTexture;
      hand: WebGLTexture;
      skyAspect: number;
      underAspect: number;
    } | null = null;
    let rafId = 0;

    const hideHint = () => setHintHidden(true);

    function clientToAspect(clientX: number, clientY: number) {
      const rect = canvas.getBoundingClientRect();
      const nx = (clientX - rect.left) / Math.max(rect.width, 1);
      const ny = 1 - (clientY - rect.top) / Math.max(rect.height, 1);
      const aspect = rect.width / Math.max(rect.height, 1);
      return {
        ax: (nx - 0.5) * aspect,
        ay: ny - 0.5,
        nx: nx * 2 - 1,
        ny: ny * 2 - 1,
      };
    }

    function addTear(ax: number, ay: number, radius: number, duration: number) {
      if (reduceMotion) return;
      tears.push({x: ax, y: ay, r: radius, age: 0, duration});
      if (tears.length > MAX_TEARS) tears.shift();
    }

    const onPointerEnter = (e: PointerEvent) => {
      const c = clientToAspect(e.clientX, e.clientY);
      cursor.x = c.ax;
      cursor.y = c.ay;
      cursor.targetActive = 1;
      lastPoint = {x: c.ax, y: c.ay};
    };

    const onPointerMove = (e: PointerEvent) => {
      hideHint();
      const c = clientToAspect(e.clientX, e.clientY);
      cursor.x = c.ax;
      cursor.y = c.ay;
      cursor.targetActive = 1;
      ptrNorm.tx = Math.max(-1, Math.min(1, c.nx));
      ptrNorm.ty = Math.max(-1, Math.min(1, c.ny));

      if (!lastPoint) {
        lastPoint = {x: c.ax, y: c.ay};
        return;
      }
      const dist = Math.hypot(c.ax - lastPoint.x, c.ay - lastPoint.y);
      if (dist >= 0.055) {
        addTear(c.ax, c.ay, 0.085 + Math.random() * 0.03, tearDuration);
        lastPoint = {x: c.ax, y: c.ay};
      }
    };

    const onPointerLeave = () => {
      cursor.targetActive = 0;
      ptrNorm.tx = 0;
      ptrNorm.ty = 0;
      lastPoint = null;
    };

    const onPointerDown = (e: PointerEvent) => {
      hideHint();
      const c = clientToAspect(e.clientX, e.clientY);
      cursor.x = c.ax;
      cursor.y = c.ay;
      cursor.targetActive = 1;
      lastPoint = {x: c.ax, y: c.ay};
      addTear(c.ax, c.ay, 0.17, 4.2);
    };

    canvas.addEventListener('pointerenter', onPointerEnter);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('pointerdown', onPointerDown);

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        context.viewport(0, 0, w, h);
      }
    }

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          inView = entry.isIntersecting;
        });
      },
      {threshold: 0.01}
    );
    obs.observe(canvas);

    let prevNow = performance.now();

    function render(now: number) {
      if (disposed) return;
      rafId = requestAnimationFrame(render);
      if (!ready || !inView || !textures) {
        prevNow = now;
        return;
      }
      const dt = Math.min((now - prevNow) / 1000, 0.05);
      prevNow = now;

      resize();

      const elapsedSinceLoad = (now - loadDoneAt) / 1000;
      let openVal = 1.0;
      if (!reduceMotion) {
        if (elapsedSinceLoad < 0.35) {
          openVal = 0.0;
        } else {
          const tOpen = Math.min((elapsedSinceLoad - 0.35) / 1.5, 1.0);
          openVal = easeOpening(tOpen);
        }
      }

      if (reduceMotion) {
        cursor.active = 0;
        ptrNorm.x = 0;
        ptrNorm.y = 0;
      } else {
        cursor.active += (cursor.targetActive - cursor.active) * Math.min(1, dt * 12);
        ptrNorm.x += (ptrNorm.tx - ptrNorm.x) * Math.min(1, dt * 6);
        ptrNorm.y += (ptrNorm.ty - ptrNorm.y) * Math.min(1, dt * 6);
      }

      for (let i = tears.length - 1; i >= 0; i--) {
        tears[i].age += dt;
        if (tears[i].age >= tears[i].duration) tears.splice(i, 1);
      }

      tearVec.fill(0);
      for (let j = 0; j < tears.length && j < MAX_TEARS; j++) {
        const tr = tears[j];
        const tn = tr.age / tr.duration;
        const grow = Math.min(1, tn / 0.07);
        const growSmooth = grow * grow * (3 - 2 * grow);
        const shrinkT = Math.max(0, (tn - 0.07) / 0.93);
        const shrinkSmooth = 1 - shrinkT * shrinkT * (3 - 2 * shrinkT);
        const life = growSmooth * shrinkSmooth;
        tearVec[j * 4] = tr.x;
        tearVec[j * 4 + 1] = tr.y;
        tearVec[j * 4 + 2] = tr.r;
        tearVec[j * 4 + 3] = life;
      }

      context.useProgram(program);
      context.activeTexture(context.TEXTURE0);
      context.bindTexture(context.TEXTURE_2D, textures.sky);
      context.uniform1i(locs.uSky, 0);
      context.activeTexture(context.TEXTURE1);
      context.bindTexture(context.TEXTURE_2D, textures.under);
      context.uniform1i(locs.uUnder, 1);
      context.activeTexture(context.TEXTURE2);
      context.bindTexture(context.TEXTURE_2D, textures.hand);
      context.uniform1i(locs.uHand, 2);

      context.uniform2f(locs.uRes, canvas.width, canvas.height);
      context.uniform1f(locs.uSkyAspect, textures.skyAspect);
      context.uniform1f(locs.uUnderAspect, textures.underAspect);
      context.uniform1f(locs.uTime, reduceMotion ? 0 : now / 1000);
      context.uniform1f(locs.uOpen, openVal);
      context.uniform1i(locs.uMode, mode);
      context.uniform2f(locs.uPointerNorm, ptrNorm.x, ptrNorm.y);
      context.uniform3f(locs.uCursor, cursor.x, cursor.y, cursor.active);
      context.uniform4fv(locs.uTears, tearVec);

      context.drawArrays(context.TRIANGLE_STRIP, 0, 4);
    }

    const urls =
      mode === 0 ? [ASSETS.sky, ASSETS.painting, ASSETS.hand] : [ASSETS.sky, ASSETS.night];

    Promise.all(urls.map(loadImage))
      .then((imgs) => {
        if (disposed) return;
        const skyImg = imgs[0];
        const underImg = imgs[1];
        const handImg = imgs[2] || skyImg;
        textures = {
          sky: createTexture(context, skyImg),
          under: createTexture(context, underImg),
          hand: createTexture(context, handImg),
          skyAspect: skyImg.naturalWidth / Math.max(skyImg.naturalHeight, 1),
          underAspect: underImg.naturalWidth / Math.max(underImg.naturalHeight, 1),
        };
        ready = true;
        loadDoneAt = performance.now();
        resize();
        rafId = requestAnimationFrame(render);
      })
      .catch((err) => {
        console.warn('WebGL texture load fallback:', err);
      });

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      obs.disconnect();
      canvas.removeEventListener('pointerenter', onPointerEnter);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('pointerdown', onPointerDown);
    };
  }, [mode, tearDuration]);

  return (
    <>
      <canvas ref={canvasRef} className={className} aria-label={ariaLabel} />
      {hint && (
        <div className={`hero-hint${hintHidden ? ' is-hidden' : ''}`} aria-hidden="true">
          {hint}
        </div>
      )}
    </>
  );
}
