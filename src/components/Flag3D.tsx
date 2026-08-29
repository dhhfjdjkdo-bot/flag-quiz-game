import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Wind, Sparkles } from "lucide-react";
import { getOfflineFlagDataUri } from "../utils/offlineImageGenerator";

interface Flag3DProps {
  countryCode?: string;
  flagUrl?: string;
  countryName?: string;
  aspectRatio?: "standard" | "compact" | "large" | "square" | "auto";
  className?: string;
  interactive?: boolean;
  hideBadge?: boolean;
}

const FLAG_WIDTH = 3.6;
const FLAG_HEIGHT = 2.4;
const SEGMENTS_X = 64;
const SEGMENTS_Y = 48;

export const Flag3D: React.FC<Flag3DProps> = ({
  countryCode,
  flagUrl,
  countryName,
  aspectRatio = "standard",
  className = "",
  interactive = false,
  hideBadge = false,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [isWavingFast, setIsWavingFast] = useState(false);
  const [isSatinLuster, setIsSatinLuster] = useState(true);
  const [hasWebGLError, setHasWebGLError] = useState(false);

  // Compute final image source
  const imageSrc =
    flagUrl ||
    (countryCode
      ? `https://flagcdn.com/w640/${countryCode.toLowerCase()}.png`
      : "https://flagcdn.com/w640/un.png");

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let width = container.clientWidth || 320;
    let height = container.clientHeight || 200;
    if (width === 0) width = 320;
    if (height === 0) height = 200;

    let renderer: THREE.WebGLRenderer | null = null;
    let animationFrameId: number;
    let flagGeometry: THREE.PlaneGeometry | null = null;
    let flagMaterial: THREE.MeshPhysicalMaterial | null = null;
    let flagMesh: THREE.Mesh | null = null;
    let originalPositions: THREE.BufferAttribute | null = null;
    let texture: THREE.Texture | null = null;
    let resizeObserver: ResizeObserver | null = null;

    try {
      // 1. Scene Setup
      const scene = new THREE.Scene();

      // 2. Camera Setup positioned directly in front of the draped flag with auto-framing
      const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);

      const updateCameraFraming = (cam: THREE.PerspectiveCamera, w: number, h: number) => {
        if (w <= 0 || h <= 0) return;
        const aspect = w / h;
        cam.aspect = aspect;
        const vFovRad = (cam.fov * Math.PI) / 180;
        const visibleHeightAtDist1 = 2 * Math.tan(vFovRad / 2);
        const visibleWidthAtDist1 = visibleHeightAtDist1 * aspect;

        // Ensure 100% of both width and height fit comfortably with a neat margin
        const distForHeight = (FLAG_HEIGHT * 1.05) / visibleHeightAtDist1;
        const distForWidth = (FLAG_WIDTH * 1.05) / visibleWidthAtDist1;
        const optimalZ = Math.max(distForHeight, distForWidth, 3.4);
        cam.position.set(0, 0, optimalZ);
        cam.lookAt(0, 0, 0);
        cam.updateProjectionMatrix();
      };

      // Initial framing
      updateCameraFraming(camera, width, height);

      // 3. Renderer with Alpha and High-End Tone Mapping
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.3;

      container.innerHTML = "";
      container.appendChild(renderer.domElement);

      // 4. Dramatic Studio Lighting for Silk/Satin Draped Highlights
      const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
      scene.add(ambientLight);

      const keyLight = new THREE.DirectionalLight(0xffffff, 3.0);
      keyLight.position.set(3, 4, 4);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xa5f3fc, 1.8);
      rimLight.position.set(-3, -2, 2);
      scene.add(rimLight);

      const fillLight = new THREE.DirectionalLight(0xfef08a, 0.8);
      fillLight.position.set(0, -3, 3);
      scene.add(fillLight);

      // 5. Plane Geometry for the 3D waving fabric
      flagGeometry = new THREE.PlaneGeometry(FLAG_WIDTH, FLAG_HEIGHT, SEGMENTS_X, SEGMENTS_Y);
      originalPositions = flagGeometry.attributes.position.clone() as THREE.BufferAttribute;

      const textureLoader = new THREE.TextureLoader();
      textureLoader.setCrossOrigin("anonymous");

      const createFlagMesh = (tex: THREE.Texture) => {
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.generateMipmaps = true;
        texture = tex;

        flagMaterial = new THREE.MeshPhysicalMaterial({
          map: tex,
          side: THREE.DoubleSide,
          roughness: isSatinLuster ? 0.22 : 0.4,
          metalness: isSatinLuster ? 0.12 : 0.04,
          clearcoat: isSatinLuster ? 0.9 : 0.3,
          clearcoatRoughness: 0.15,
          sheen: 1.2,
          sheenRoughness: 0.25,
          sheenColor: new THREE.Color(0xffffff),
          reflectivity: 0.95,
        });

        flagMesh = new THREE.Mesh(flagGeometry!, flagMaterial);
        flagMesh.position.set(0, 0, 0);
        scene.add(flagMesh);
      };

      textureLoader.load(
        imageSrc,
        (loadedTex) => {
          createFlagMesh(loadedTex);
        },
        undefined,
        () => {
          // Fallback immediately to high-accuracy offline vector flag data URI
          const fallbackUri = getOfflineFlagDataUri(countryCode || "un", countryName);
          textureLoader.load(
            fallbackUri,
            (fallbackTex) => {
              createFlagMesh(fallbackTex);
            },
            undefined,
            () => {
              setHasWebGLError(true);
            }
          );
        }
      );

      // 6. Physics Animation Loop: Organic Multi-Harmonic Silk Ripple Waves
      let time = 0;
      let mouseX = 0;
      let mouseY = 0;
      let targetRotY = 0;
      let targetRotX = 0;

      const animate = () => {
        animationFrameId = requestAnimationFrame(animate);

        const waveSpeed = isWavingFast ? 0.045 : 0.024;
        time += waveSpeed;

        if (flagMesh && flagGeometry && originalPositions) {
          // Smooth interactive tilt
          flagMesh.rotation.y += (targetRotY - flagMesh.rotation.y) * 0.05;
          flagMesh.rotation.x += (targetRotX - flagMesh.rotation.x) * 0.05;

          const positionAttribute = flagGeometry.attributes.position as THREE.BufferAttribute;
          const posArray = positionAttribute.array as Float32Array;
          const origArray = originalPositions.array as Float32Array;

          for (let i = 0; i < posArray.length; i += 3) {
            const x = origArray[i];
            const y = origArray[i + 1];

            // Natural hanging tension curve
            const hangEnvelope = Math.sin(((x + FLAG_WIDTH / 2) / FLAG_WIDTH) * Math.PI) * 0.8 + 0.2;

            // Primary wind gust wave
            const wave1 = Math.sin(x * 1.8 - time * 2.8 + y * 0.7) * 0.16 * hangEnvelope;
            // Secondary ripple wave
            const wave2 = Math.sin(x * 3.4 + time * 3.2 - y * 1.4) * 0.07 * hangEnvelope;
            // Micro silk creasing shimmer
            const wave3 = Math.cos(x * 6.2 - time * 4.1 + y * 2.1) * 0.03 * hangEnvelope;

            posArray[i + 2] = wave1 + wave2 + wave3;
          }

          positionAttribute.needsUpdate = true;
          flagGeometry.computeVertexNormals();
        }

        if (renderer && scene && camera) {
          renderer.render(scene, camera);
        }
      };

      animate();

      // 7. Interactive touch/mouse handlers
      const onMouseMove = (e: MouseEvent) => {
        if (!interactive) return;
        const rect = container.getBoundingClientRect();
        mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouseY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        targetRotY = mouseX * 0.15;
        targetRotX = -mouseY * 0.1;
      };

      const onMouseLeave = () => {
        targetRotY = 0;
        targetRotX = 0;
      };

      container.addEventListener("mousemove", onMouseMove);
      container.addEventListener("mouseleave", onMouseLeave);

      // ResizeObserver to keep canvas and framing sharp across mobile/tablet/desktop
      if (window.ResizeObserver) {
        resizeObserver = new ResizeObserver((entries) => {
          for (const entry of entries) {
            const cr = entry.contentRect;
            if (cr.width > 0 && cr.height > 0 && renderer && camera) {
              renderer.setSize(cr.width, cr.height);
              updateCameraFraming(camera, cr.width, cr.height);
            }
          }
        });
        resizeObserver.observe(container);
      }

      return () => {
        cancelAnimationFrame(animationFrameId);
        if (resizeObserver) resizeObserver.disconnect();
        container.removeEventListener("mousemove", onMouseMove);
        container.removeEventListener("mouseleave", onMouseLeave);

        if (flagGeometry) flagGeometry.dispose();
        if (flagMaterial) flagMaterial.dispose();
        if (texture) texture.dispose();
        if (renderer) {
          renderer.dispose();
          renderer.forceContextLoss();
        }
      };
    } catch (err) {
      console.error("WebGL Flag3D initialization error:", err);
      setHasWebGLError(true);
    }
  }, [imageSrc, isWavingFast, isSatinLuster, interactive]);

  const heightClass =
    aspectRatio === "auto"
      ? "h-full"
      : aspectRatio === "compact"
      ? "h-36 sm:h-44 md:h-48"
      : aspectRatio === "large"
      ? "h-56 sm:h-72 md:h-80"
      : aspectRatio === "square"
      ? "aspect-square h-auto min-h-[140px]"
      : "h-44 sm:h-52 md:h-60";

  return (
    <div className={`relative group select-none w-full ${className}`}>
      {/* 3D Draped Satin Flag Container - Full Bleed Square / Rectangle */}
      <div
        className={`w-full ${heightClass} rounded-2xl sm:rounded-3xl bg-slate-950/90 border-2 border-cyan-400/50 shadow-2xl overflow-hidden relative flex items-center justify-center`}
      >
        {/* Full-bleed Three.js Canvas Mount */}
        {!hasWebGLError ? (
          <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing flex items-center justify-center" />
        ) : (
          /* Instant Ultra-Realistic CSS Draped Silk Fallback (Guarantees zero black screen) */
          <div className="relative w-full h-full flex items-center justify-center overflow-hidden bg-slate-950 p-2">
            <img
              src={imageSrc}
              alt={countryName || "Drapeau"}
              className="w-full h-full object-contain rounded-xl"
              referrerPolicy="no-referrer"
              onError={(e) => {
                const target = e.currentTarget;
                const fallback = getOfflineFlagDataUri(countryCode || "un", countryName);
                if (target.src !== fallback) {
                  target.src = fallback;
                }
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-white/10 to-black/30 mix-blend-overlay pointer-events-none" />
          </div>
        )}

        {/* Dynamic Silk Folds Ambient Shading Overlay */}
        <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-sky-400/20 via-transparent to-black/30" />

        {/* Optional Title Badge (only shown when explicitly desired) */}
        {!hideBadge && countryName && (
          <div className="absolute bottom-2 left-2.5 z-10 flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-slate-950/90 border border-cyan-400/50 backdrop-blur-md shadow-lg pointer-events-none">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 inline-block" />
            <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-cyan-200 truncate max-w-[140px] sm:max-w-[200px]">
              {countryName}
            </span>
          </div>
        )}

        {/* Controls (Wind & Satin Polish toggle) */}
        {interactive && !hasWebGLError && (
          <div className="absolute top-2 right-2 z-10 flex items-center gap-1">
            <button
              type="button"
              onClick={() => setIsSatinLuster(!isSatinLuster)}
              className={`p-1.5 rounded-lg border text-xs font-bold transition-all duration-200 cursor-pointer shadow-lg active:scale-95 ${
                isSatinLuster
                  ? "bg-amber-500/30 border-amber-300 text-yellow-200"
                  : "bg-slate-950/70 border-slate-700 text-slate-300"
              }`}
              title="Texture Soie"
            >
              <Sparkles className="w-3 h-3" />
            </button>

            <button
              type="button"
              onClick={() => setIsWavingFast(!isWavingFast)}
              className={`p-1.5 rounded-lg border text-xs font-bold transition-all duration-200 cursor-pointer shadow-lg active:scale-95 ${
                isWavingFast
                  ? "bg-cyan-500/40 border-cyan-300 text-white"
                  : "bg-slate-950/70 border-slate-700 text-slate-300 hover:text-cyan-200"
              }`}
              title="Vent"
            >
              <Wind className={`w-3 h-3 ${isWavingFast ? "animate-spin text-cyan-300" : ""}`} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
