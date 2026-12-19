import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Interactive 3D Luxury Birthday Cake rendered with Three.js.
 * Supports gentle orbiting via pointer drag, flickering 3D candle flames,
 * and smooth extinguishing with rising smoke wisps when candlesLit === false.
 */
function supportsWebGL() {
  if (typeof document === 'undefined') return false;
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export default function BirthdayCake({ candlesLit, reducedMotion }) {
  const mountRef = useRef(null);
  const litRef = useRef(candlesLit);
  const [webglUnavailable] = useState(() => !supportsWebGL());

  useEffect(() => {
    litRef.current = candlesLit;
  }, [candlesLit]);

  useEffect(() => {
    if (webglUnavailable) return;
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 320;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 2.35, 6.2);
    camera.lookAt(0, 0.75, 0);

    // Luxury warm + lavender rim lighting
    const ambient = new THREE.AmbientLight(0xd9b8ff, 0.85);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffe7f3, 1.35);
    keyLight.position.set(3.5, 5, 4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xbca7ff, 0.9);
    rimLight.position.set(-4, 3, -3);
    scene.add(rimLight);

    const candleGlowLight = new THREE.PointLight(0xffb46b, 2.4, 7);
    candleGlowLight.position.set(0, 2.3, 0);
    scene.add(candleGlowLight);

    const cakeGroup = new THREE.Group();
    scene.add(cakeGroup);

    // Materials
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xd9a5a5,
      metalness: 0.65,
      roughness: 0.25,
    });
    const baseCakeMat = new THREE.MeshStandardMaterial({
      color: 0x2c1642,
      roughness: 0.55,
      metalness: 0.1,
    });
    const frostingMat = new THREE.MeshStandardMaterial({
      color: 0xff8ec4,
      roughness: 0.38,
      metalness: 0.08,
    });
    const creamMat = new THREE.MeshStandardMaterial({
      color: 0xfff5fa,
      roughness: 0.42,
      metalness: 0.05,
    });

    // Pedestal Plate
    const plateGeo = new THREE.CylinderGeometry(1.95, 1.78, 0.14, 48);
    const plateMesh = new THREE.Mesh(plateGeo, goldMat);
    plateMesh.position.y = -0.05;
    cakeGroup.add(plateMesh);

    const standStem = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.45, 0.42, 32), goldMat);
    standStem.position.y = -0.32;
    cakeGroup.add(standStem);

    // Bottom Tier
    const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.48, 0.95, 48), baseCakeMat);
    tier1.position.y = 0.5;
    cakeGroup.add(tier1);

    const tier1Frosting = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.48, 0.16, 48), frostingMat);
    tier1Frosting.position.y = 0.96;
    cakeGroup.add(tier1Frosting);

    // Pearl beads around bottom tier
    const pearlGeo = new THREE.SphereGeometry(0.065, 14, 14);
    const pearlCount = 24;
    for (let i = 0; i < pearlCount; i += 1) {
      const a = (i / pearlCount) * Math.PI * 2;
      const pearl = new THREE.Mesh(pearlGeo, creamMat);
      pearl.position.set(Math.cos(a) * 1.49, 0.08, Math.sin(a) * 1.49);
      cakeGroup.add(pearl);
    }

    // Top Tier
    const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 1.0, 0.82, 48), baseCakeMat);
    tier2.position.y = 1.42;
    cakeGroup.add(tier2);

    const tier2Frosting = new THREE.Mesh(new THREE.CylinderGeometry(1.01, 1.01, 0.14, 48), creamMat);
    tier2Frosting.position.y = 1.82;
    cakeGroup.add(tier2Frosting);

    const ribbon2 = new THREE.Mesh(new THREE.TorusGeometry(1.01, 0.035, 12, 48), goldMat);
    ribbon2.rotation.x = Math.PI / 2;
    ribbon2.position.y = 1.05;
    cakeGroup.add(ribbon2);

    // 5 Candles + Flames + Smoke Wisps
    const candleGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.48, 18);
    const candleMat = new THREE.MeshStandardMaterial({ color: 0xffeef6, roughness: 0.3 });
    const flameGeo = new THREE.ConeGeometry(0.065, 0.22, 16);
    const smokeGeo = new THREE.SphereGeometry(0.06, 10, 10);

    const candlePositions = [
      [0, 0],
      [0.42, 0.22],
      [-0.42, 0.22],
      [0.26, -0.36],
      [-0.26, -0.36],
    ];

    const flames = [];
    const smokes = [];

    candlePositions.forEach(([cx, cz], idx) => {
      const candle = new THREE.Mesh(candleGeo, candleMat);
      candle.position.set(cx, 2.08, cz);
      cakeGroup.add(candle);

      const flameMat = new THREE.MeshBasicMaterial({
        color: idx % 2 === 0 ? 0xffd166 : 0xff9f43,
        transparent: true,
        opacity: 0.95,
      });
      const flame = new THREE.Mesh(flameGeo, flameMat);
      flame.position.set(cx, 2.43, cz);
      cakeGroup.add(flame);
      flames.push(flame);

      const smokeMat = new THREE.MeshBasicMaterial({
        color: 0xd9cef2,
        transparent: true,
        opacity: 0,
      });
      const smoke = new THREE.Mesh(smokeGeo, smokeMat);
      smoke.position.set(cx, 2.45, cz);
      cakeGroup.add(smoke);
      smokes.push({ mesh: smoke, baseY: 2.45, life: 0 });
    });

    // Pointer drag rotation
    let dragging = false;
    let prevX = 0;
    let userYaw = 0;

    const onDown = (e) => {
      dragging = true;
      prevX = e.clientX;
    };
    const onMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - prevX;
      prevX = e.clientX;
      userYaw += dx * 0.01;
    };
    const onUp = () => {
      dragging = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (document.hidden) return;

      const t = clock.getElapsedTime();
      const lit = litRef.current;

      if (!reducedMotion && !dragging) {
        cakeGroup.rotation.y = userYaw + t * 0.28;
      } else {
        cakeGroup.rotation.y = userYaw;
      }

      // Candle flicker or extinguish
      candleGlowLight.intensity += ((lit ? 2.4 + Math.sin(t * 9) * 0.22 : 0.15) - candleGlowLight.intensity) * 0.12;

      flames.forEach((fl, i) => {
        if (lit) {
          fl.visible = true;
          const flick = reducedMotion ? 1 : 0.92 + Math.sin(t * 11 + i * 1.7) * 0.14;
          fl.scale.set(flick, 0.95 + Math.cos(t * 13 + i) * 0.16, flick);
          fl.material.opacity = 0.95;
        } else {
          fl.scale.multiplyScalar(0.84);
          fl.material.opacity *= 0.82;
          if (fl.material.opacity < 0.03) fl.visible = false;
        }
      });

      smokes.forEach((sm, i) => {
        if (!lit) {
          if (sm.life < 1) {
            sm.life += 0.015;
            sm.mesh.position.y = sm.baseY + sm.life * 0.75;
            sm.mesh.position.x += Math.sin(t * 3 + i) * 0.002;
            const s = 0.6 + sm.life * 1.8;
            sm.mesh.scale.set(s, s, s);
            sm.mesh.material.opacity = Math.sin(sm.life * Math.PI) * 0.42;
          } else {
            sm.mesh.material.opacity = 0;
          }
        } else {
          sm.life = 0;
          sm.mesh.position.y = sm.baseY;
          sm.mesh.material.opacity = 0;
        }
      });

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 320;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, [reducedMotion, webglUnavailable]);

  if (webglUnavailable) {
    return (
      <div
        className="glass-panel"
        style={{
          width: 300,
          height: 260,
          borderRadius: 'var(--radius-lg)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.6rem',
        }}
      >
        <div style={{ fontSize: '3.4rem' }}>{candlesLit ? '🎂🕯️' : '🎂✨'}</div>
        <p style={{ fontSize: '0.85rem', color: 'var(--muted-rose)' }}>
          {candlesLit ? 'Candles glowing brightly for you' : 'Make a wish, my love!'}
        </p>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-label="Interactive 3D Birthday Cake — drag to rotate"
      style={{
        width: 'min(380px, 90vw)',
        height: 'min(320px, 42vh)',
        minHeight: 240,
        cursor: 'grab',
        touchAction: 'pan-y',
      }}
    />
  );
}
