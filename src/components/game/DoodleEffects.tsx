import { useEffect, useRef } from 'react';
import * as THREE from 'three';

type Props = { kills: number; wave: number; hp: number; active: boolean };

type Particle = {
  x: number; y: number; vx: number; vy: number;
  life: number; maxLife: number; size: number;
  color: THREE.Color; alpha: number;
};

const palette = ['#766a91', '#b28c4d', '#73969a', '#8a887e'];

export function DoodleEffects({ kills, wave, hp, active }: Props) {
  const hostRef = useRef<HTMLCanvasElement>(null);
  const emitRef = useRef<(kind: 'kill' | 'damage' | 'wave') => void>(() => {});
  const previous = useRef({ kills, wave, hp });

  useEffect(() => {
    const canvas = hostRef.current;
    if (!canvas || !active) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(0, 1, 1, 0, -10, 10);
    camera.position.z = 2;
    const positions = new Float32Array(110 * 3);
    const colors = new Float32Array(110 * 3);
    const sizes = new Float32Array(110);
    const alphas = new Float32Array(110);
    const particles: Particle[] = [];
    const color = new THREE.Color();

    for (let i = 0; i < 110; i++) {
      const p: Particle = {
        x: Math.random(), y: Math.random(), vx: 0, vy: 0,
        life: Number.POSITIVE_INFINITY, maxLife: 1, size: 2 + Math.random() * 2,
        color: new THREE.Color(palette[i % palette.length]), alpha: .12 + Math.random() * .15,
      };
      particles.push(p);
      positions[i * 3] = p.x;
      positions[i * 3 + 1] = p.y;
      positions[i * 3 + 2] = 0;
      color.copy(p.color);
      colors.set([color.r, color.g, color.b], i * 3);
      sizes[i] = p.size;
      alphas[i] = p.alpha;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aAlpha;
        varying vec3 vColor;
        varying float vAlpha;
        uniform float uPixelRatio;
        void main() {
          vColor = aColor;
          vAlpha = aAlpha;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = aSize * uPixelRatio;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vec2 p = gl_PointCoord - vec2(0.5);
          float d = length(p);
          float soft = (1.0 - smoothstep(0.12, 0.5, d));
          if (soft < 0.02) discard;
          gl_FragColor = vec4(vColor, vAlpha * soft);
        }
      `,
      uniforms: { uPixelRatio: { value: 1 } },
    });
    const points = new THREE.Points(geometry, material);
    scene.add(points);

    let width = 1, height = 1, frame = 0, last = 0, normalized = false;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
      camera.left = 0; camera.right = width; camera.top = 0; camera.bottom = height;
      camera.updateProjectionMatrix();
      material.uniforms.uPixelRatio.value = ratio;
      if (!normalized) {
        for (const p of particles) { p.x *= width; p.y *= height; }
        normalized = true;
      }
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const spawn = (kind: 'kill' | 'damage' | 'wave') => {
      const count = kind === 'wave' ? 30 : kind === 'damage' ? 18 : 10;
      const cx = kind === 'damage' ? width * .5 : kind === 'wave' ? width * .5 : width * (.2 + Math.random() * .6);
      const cy = kind === 'damage' ? height * .58 : kind === 'wave' ? height * .48 : height * (.2 + Math.random() * .55);
      const tint = new THREE.Color(kind === 'damage' ? '#c45a55' : kind === 'wave' ? '#9b83b8' : palette[Math.floor(Math.random() * palette.length)]);
      for (let i = 0; i < count; i++) {
        const p = particles.find(item => item.life <= 0) ?? particles[Math.floor(Math.random() * particles.length)];
        const angle = Math.random() * Math.PI * 2;
        const speed = (kind === 'wave' ? 35 : 24) + Math.random() * 75;
        p.x = cx; p.y = cy;
        p.vx = Math.cos(angle) * speed; p.vy = Math.sin(angle) * speed;
        p.life = p.maxLife = .45 + Math.random() * .45;
        p.size = 2.5 + Math.random() * (kind === 'wave' ? 5 : 3);
        p.color.copy(tint); p.alpha = .8;
      }
    };
    emitRef.current = spawn;

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (document.hidden) return;
      const dt = Math.min(.04, last ? (now - last) / 1000 : .016);
      last = now;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (p.life > 0 && p.alpha > .2) {
          p.x += p.vx * dt; p.y += p.vy * dt;
          p.vx *= .985; p.vy *= .985;
          p.life -= dt;
          if (p.maxLife < 1) p.alpha = Math.max(0, p.life / p.maxLife) * .8;
        } else if (p.alpha <= .2) {
          p.x += Math.sin(now * .0004 + i) * dt * 3;
          p.y -= dt * (3 + (i % 4));
        }
        positions[i * 3] = p.x;
        positions[i * 3 + 1] = p.y;
        positions[i * 3 + 2] = 0;
        color.copy(p.color);
        colors[i * 3] = color.r; colors[i * 3 + 1] = color.g; colors[i * 3 + 2] = color.b;
        sizes[i] = p.size;
        alphas[i] = p.alpha;
        if (p.y < -8) { p.y = height + 8; p.x = Math.random() * width; }
        if (p.x < -8) p.x = width + 8;
        if (p.x > width + 8) p.x = -8;
      }
      geometry.attributes.position.needsUpdate = true;
      geometry.attributes.aColor.needsUpdate = true;
      geometry.attributes.aSize.needsUpdate = true;
      geometry.attributes.aAlpha.needsUpdate = true;
      renderer.render(scene, camera);
      if (reduced) cancelAnimationFrame(frame);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      emitRef.current = () => {};
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [active]);

  useEffect(() => {
    const old = previous.current;
    if (kills > old.kills) emitRef.current('kill');
    if (hp < old.hp) emitRef.current('damage');
    if (wave > old.wave) emitRef.current('wave');
    previous.current = { kills, wave, hp };
  }, [kills, wave, hp]);

  return <canvas ref={hostRef} className="doodle-effects" aria-hidden="true" />;
}
