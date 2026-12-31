"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

/** The signature visual: streams of dots flowing in from both edges, bending away from the cursor. */
export default function StreamField({ compact = false }: { compact?: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current!;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false }); } catch { return; }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.Camera();

    const ROWS = 17, DOTS = 52;
    const data: number[] = [];
    for (const side of [-1, 1])
      for (let r = 0; r < ROWS; r++)
        for (let d = 0; d < DOTS; d++) data.push(side, (r / (ROWS - 1)) * 2 - 1, d / DOTS);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(data, 3));
    const uniforms = {
      uTime: { value: 0 }, uMouse: { value: new THREE.Vector2(9, 9) },
      uRes: { value: new THREE.Vector2(1, 1) }, uDpr: { value: renderer.getPixelRatio() }, uNarrow: { value: 0 },
    };
    const mat = new THREE.ShaderMaterial({
      uniforms, transparent: true, depthWrite: false,
      vertexShader: /* glsl */ `
        uniform float uTime, uDpr, uNarrow; uniform vec2 uMouse, uRes;
        varying float vA; varying float vX;
        float hash(float n){ return fract(sin(n)*43758.5453); }
        void main(){
          float side = position.x, row = position.y;
          float h = hash(row*41.3 + side*7.1);
          float t = fract(position.z + uTime*0.012*(0.6+h));
          float reach = mix(0.45, 0.82, h) * (1.0 - 0.25*abs(row)) * mix(1.0, 0.4, uNarrow);
          float x = side * (1.04 - t*reach);
          float bend = smoothstep(0.05, 0.75, t);
          float y = row * mix(0.18, 1.12, pow(bend, 1.2));
          y += sin(t*11.0 - uTime*0.7 + row*2.4 + side) * mix(0.022, 0.008, uNarrow) * (1.0 - abs(row)*0.4);
          y += sin(t*4.0 + uTime*0.35 + h*6.0) * 0.025;
          vec2 p = vec2(x, y);
          vec2 d = (p - uMouse) * vec2(uRes.x/uRes.y, 1.0);
          float push = smoothstep(0.32, 0.0, length(d));
          p += normalize(d + 0.0001) * push * 0.09;
          gl_Position = vec4(p, 0.0, 1.0);
          gl_PointSize = (2.7 + (1.0-t)*1.6 + push*3.0) * uDpr;
          vA = (smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.62, 1.0, t)) + push*0.5) * mix(1.0, 0.55, uNarrow);
          vX = x*0.5 + 0.5 + row*0.15;
        }`,
      fragmentShader: /* glsl */ `
        varying float vA; varying float vX;
        void main(){
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          vec3 teal = vec3(0.22,0.84,0.72), blue = vec3(0.24,0.52,0.95);
          gl_FragColor = vec4(mix(teal, blue, clamp(vX,0.0,1.0)), vA * 0.8 * smoothstep(0.5,0.2,d));
        }`,
    });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    scene.add(points);

    const target = new THREE.Vector2(9, 9);
    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      target.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2);
    };
    const resize = () => {
      renderer.setSize(el.clientWidth, el.clientHeight);
      uniforms.uRes.value.set(el.clientWidth, el.clientHeight);
      uniforms.uNarrow.value = el.clientWidth < 760 ? 1 : 0;
      renderer.render(scene, camera);
    };
    const ro = new ResizeObserver(resize); ro.observe(el);
    window.addEventListener("pointermove", move);

    let raf = 0, visible = true;
    const loop = (ms: number) => {
      uniforms.uTime.value = ms / 1000;
      uniforms.uMouse.value.lerp(target, 0.08);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      if (reduced || e.isIntersecting === visible && raf) return;
      visible = e.isIntersecting;
      cancelAnimationFrame(raf); raf = 0;
      if (visible) raf = requestAnimationFrame(loop);
    });
    io.observe(el);

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      window.removeEventListener("pointermove", move);
      geo.dispose(); mat.dispose(); renderer.dispose(); renderer.domElement.remove();
    };
  }, []);
  return <div ref={host} className={`stream ${compact ? "stream-compact" : ""}`} aria-hidden="true" />;
}
