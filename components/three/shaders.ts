import * as THREE from "three"

/**
 * Custom Fresnel rim-glow shader material for holographic cores and planet atmospheres.
 */
export function createFresnelMaterial({
  baseColor,
  rimColor,
  opacity = 0.72,
  power = 2.6,
  side = THREE.FrontSide,
}: {
  baseColor: string
  rimColor: string
  opacity?: number
  power?: number
  side?: THREE.Side
}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uBaseColor: { value: new THREE.Color(baseColor) },
      uRimColor: { value: new THREE.Color(rimColor) },
      uOpacity: { value: opacity },
      uPower: { value: power },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewPosition = -mvPosition.xyz;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uBaseColor;
      uniform vec3 uRimColor;
      uniform float uOpacity;
      uniform float uPower;
      uniform float uTime;
      varying vec3 vNormal;
      varying vec3 vViewPosition;

      void main() {
        vec3 normal = normalize(vNormal);
        vec3 viewDir = normalize(vViewPosition);
        float fresnel = pow(1.0 - clamp(abs(dot(normal, viewDir)), 0.0, 1.0), uPower);
        float pulse = 0.92 + 0.08 * sin(uTime * 2.2);
        vec3 color = mix(uBaseColor, uRimColor, fresnel) * pulse;
        float alpha = clamp(uOpacity * (0.28 + fresnel * 0.95), 0.0, 1.0);
        gl_FragColor = vec4(color, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side,
  })
}

/**
 * Animated energy-flow shader along UV.x for 3D DevOps pipeline tubes.
 */
export function createFlowBeamMaterial({
  colorA,
  colorB,
  pulseColor,
  speed = 0.25,
}: {
  colorA: string
  colorB: string
  pulseColor: string
  speed?: number
}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColorA: { value: new THREE.Color(colorA) },
      uColorB: { value: new THREE.Color(colorB) },
      uPulseColor: { value: new THREE.Color(pulseColor) },
      uTime: { value: 0 },
      uSpeed: { value: speed },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      void main() {
        vUv = uv;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewPosition = -mvPosition.xyz;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform vec3 uPulseColor;
      uniform float uTime;
      uniform float uSpeed;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPosition;

      void main() {
        float grad = 0.5 + 0.5 * sin(vUv.x * 6.2831853);
        vec3 base = mix(uColorA, uColorB, grad);

        // Two traveling high-energy packets along the loop
        float t1 = fract(vUv.x - uTime * uSpeed);
        float t2 = fract(vUv.x - uTime * uSpeed + 0.5);
        float p1 = smoothstep(0.08, 0.0, abs(t1 - 0.5));
        float p2 = smoothstep(0.08, 0.0, abs(t2 - 0.5));
        float pulse = clamp(p1 + p2, 0.0, 1.0);

        vec3 normal = normalize(vNormal);
        vec3 viewDir = normalize(vViewPosition);
        float rim = pow(1.0 - clamp(abs(dot(normal, viewDir)), 0.0, 1.0), 1.6);

        vec3 finalColor = mix(base, uPulseColor, pulse * 0.85) + uPulseColor * rim * 0.25;
        float alpha = 0.72 + pulse * 0.28;
        gl_FragColor = vec4(finalColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: true,
  })
}
