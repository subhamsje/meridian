"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

interface Earth3DProps {
  className?: string;
  texturePath?: string;
}

export default function Earth3D({ className = "", texturePath = "/earth_texture.jpg" }: Earth3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 460;
    const height = container.clientHeight || 460;

    // Scene
    const scene = new THREE.Scene();

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 0.2, 3.1);

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance"
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enablePan = false;
    controls.minDistance = 2.0;
    controls.maxDistance = 5.0;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.7;

    // Lighting (Warm daylight sun + ambient fill + subtle atmosphere rim)
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfff5e6, 2.2);
    sunLight.position.set(5, 3, 5);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x2d6a4f, 1.0);
    rimLight.position.set(-5, 2, -3);
    scene.add(rimLight);

    // Earth Sphere Group
    const earthGroup = new THREE.Group();
    scene.add(earthGroup);

    // Initial slight axial tilt
    earthGroup.rotation.z = (23.4 * Math.PI) / 180;

    // Texture Loader
    const textureLoader = new THREE.TextureLoader();
    textureLoader.load(
      texturePath,
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 8;

        // Earth geometry (high-poly sphere)
        const geometry = new THREE.SphereGeometry(1.0, 64, 64);
        const material = new THREE.MeshStandardMaterial({
          map: texture,
          roughness: 0.65,
          metalness: 0.1,
        });

        const earthMesh = new THREE.Mesh(geometry, material);
        earthGroup.add(earthMesh);

        // Atmosphere glow layer
        const atmosGeo = new THREE.SphereGeometry(1.025, 64, 64);
        const atmosMat = new THREE.ShaderMaterial({
          transparent: true,
          side: THREE.BackSide,
          uniforms: {
            color: { value: new THREE.Color(0x3a8d6e) }
          },
          vertexShader: `
            varying vec3 vNormal;
            void main() {
              vNormal = normalize(normalMatrix * normal);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            varying vec3 vNormal;
            uniform vec3 color;
            void main() {
              float intensity = pow(0.65 - dot(vNormal, vec3(0, 0, 1.0)), 2.2);
              gl_FragColor = vec4(color, intensity * 0.7);
            }
          `
        });
        const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat);
        earthGroup.add(atmosMesh);

        // Financial Exchange Nodes & Beacons
        const hubs = [
          { name: "NYSE / SEC", lat: 40.7128, lon: -74.006 },
          { name: "LSE / FCA", lat: 51.5074, lon: -0.1278 },
          { name: "TSE", lat: 35.6762, lon: 139.6503 },
          { name: "SGX", lat: 1.3521, lon: 103.8198 },
          { name: "NSE / BSE", lat: 19.076, lon: 72.8777 },
          { name: "SIX / Zurich", lat: 47.3769, lon: 8.5417 }
        ];

        function latLonToVec3(lat: number, lon: number, r: number) {
          const phi = (90 - lat) * (Math.PI / 180);
          const theta = (lon + 180) * (Math.PI / 180);
          const x = -(r * Math.sin(phi) * Math.cos(theta));
          const z = r * Math.sin(phi) * Math.sin(theta);
          const y = r * Math.cos(phi);
          return new THREE.Vector3(x, y, z);
        }

        const beaconGeo = new THREE.SphereGeometry(0.022, 16, 16);
        const beaconMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
        const ringGeo = new THREE.RingGeometry(0.035, 0.05, 32);
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0x22c55e,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.85
        });

        hubs.forEach((h) => {
          const pos = latLonToVec3(h.lat, h.lon, 1.01);
          const beacon = new THREE.Mesh(beaconGeo, beaconMat);
          beacon.position.copy(pos);

          const ring = new THREE.Mesh(ringGeo, ringMat);
          ring.position.copy(pos);
          ring.lookAt(new THREE.Vector3(0, 0, 0));

          earthGroup.add(beacon);
          earthGroup.add(ring);
        });

        setLoading(false);
      },
      undefined,
      (err) => {
        console.error("Failed to load Earth texture:", err);
        setLoading(false);
      }
    );

    // Resize
    const onResize = () => {
      if (!container || !renderer) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener("resize", onResize);

    // Animation Loop
    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [texturePath]);

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center space-y-2 z-10">
          <div className="w-8 h-8 rounded-full border-2 border-[#2D6A4F] border-t-transparent animate-spin"></div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-[#2D6A4F]">
            Rendering 8K Earth...
          </span>
        </div>
      )}
      <div ref={mountRef} className="w-full h-full min-h-[440px] cursor-grab active:cursor-grabbing select-none" />
    </div>
  );
}
