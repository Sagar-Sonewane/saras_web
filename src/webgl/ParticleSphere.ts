import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Camera,
  Color,
  Group,
  MathUtils,
  Matrix4,
  Points,
  Ray,
  Raycaster,
  ShaderMaterial,
  Sphere,
  Vector2,
  Vector3,
} from 'three';
import type { PointerState } from '../core/pointer';
import { clamp, damp } from '../utils/math';
import vertexShader from './shaders/sphere.vert';
import fragmentShader from './shaders/sphere.frag';

export interface SphereParams {
  pointSize: number;
  restAlpha: number;
  breathAmp: number;
  breathSpeed: number;
  rotationSpeed: number;
  parallaxDeg: number;
  hoverStrength: number;
  hoverRadius: number;
  hoverLerp: number;
  swirlStrength: number;
  colorA: string;
  colorSun: string;
  colorB: string;
}

const DEFAULT_PARAMS: SphereParams = {
  pointSize: 10.5,
  restAlpha: 0.56,
  breathAmp: 0.05,
  breathSpeed: 0.11,
  rotationSpeed: 0.045,
  parallaxDeg: 8,
  hoverStrength: 0.35,
  hoverRadius: 0.55,
  hoverLerp: 5.5,
  swirlStrength: 0.12,
  colorA: '#F4EEE4',
  colorSun: '#D8A24A',
  colorB: '#FF4B2B',
};

function createFibonacciGeometry(count: number): BufferGeometry {
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 3);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i += 1) {
    const y = count === 1 ? 0 : 1 - (i / (count - 1)) * 2;
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;

    const i3 = i * 3;
    positions[i3] = Math.cos(theta) * radius;
    positions[i3 + 1] = y;
    positions[i3 + 2] = Math.sin(theta) * radius;

    seeds[i3] = Math.random();
    seeds[i3 + 1] = Math.random();
    seeds[i3 + 2] = Math.random();
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('aSeed', new BufferAttribute(seeds, 3));
  geometry.computeBoundingSphere();
  return geometry;
}

export class ParticleSphere {
  public readonly group: Group;
  private readonly geometry: BufferGeometry;
  private readonly material: ShaderMaterial;
  private readonly points: Points;
  private readonly params: SphereParams;
  private readonly reducedMotion: boolean;

  private readonly raycaster = new Raycaster();
  private readonly localRay = new Ray();
  private readonly invMatrix = new Matrix4();
  private readonly hitSphereOuter = new Sphere(new Vector3(), 1.3);
  private readonly hitSphereUnit = new Sphere(new Vector3(), 1.0);
  private readonly ndcVec = new Vector2();
  private readonly targetMouse = new Vector3(0, 0, 1);
  private readonly tempHit = new Vector3();

  private baseScale = 1.25;
  private basePos = new Vector3(0.65, 0.05, 0);
  private isMobile = false;
  private introScale = 1;
  private introOpacity = 1;
  private scrollProgress = 0;
  private smoothVelocity = 0;
  private elapsed = 0;
  private baseRotY = 0;
  private guiDestroy: (() => void) | null = null;
  private disposed = false;

  constructor(count: number, pixelRatio: number, reducedMotion: boolean) {
    this.reducedMotion = reducedMotion;
    this.params = { ...DEFAULT_PARAMS };
    this.group = new Group();
    this.geometry = createFibonacciGeometry(count);

    this.material = new ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uMouse: { value: new Vector3(0, 0, 1) },
        uHover: { value: 0 },
        uShock: { value: -10 },
        uDisperse: { value: 0 },
        uVelocity: { value: 0 },
        uSize: { value: this.params.pointSize },
        uPixelRatio: { value: pixelRatio },
        uReducedMotion: { value: reducedMotion ? 1 : 0 },
        uBreathAmp: { value: this.params.breathAmp },
        uBreathSpeed: { value: this.params.breathSpeed },
        uHoverStrength: { value: this.params.hoverStrength },
        uHoverRadius: { value: this.params.hoverRadius },
        uSwirlStrength: { value: this.params.swirlStrength },
        uLeftFade: { value: 1 },
        uColorA: { value: new Color(this.params.colorA) },
        uColorSun: { value: new Color(this.params.colorSun) },
        uColorB: { value: new Color(this.params.colorB) },
        uOpacity: { value: reducedMotion ? 1 : 0 },
        uRestAlpha: { value: this.params.restAlpha },
      },
    });

    if (reducedMotion) {
      this.introOpacity = 1;
      this.introScale = 1;
    }

    this.points = new Points(this.geometry, this.material);
    this.points.frustumCulled = false;
    this.group.add(this.points);

    if (import.meta.env.DEV && !reducedMotion) {
      void this.initDevGui();
    }
  }

  public setPixelRatio(pixelRatio: number): void {
    this.material.uniforms.uPixelRatio.value = pixelRatio;
  }

  public setLayout(
    visibleWidth: number,
    visibleHeight: number,
    isMobile: boolean,
  ): void {
    this.isMobile = isMobile;

    if (isMobile) {
      // Mobile stack container (~42svh): sphere fills cleanly with zero left-edge clipping
      this.baseScale = clamp(
        Math.min(visibleHeight * 0.4, visibleWidth * 0.36),
        0.75,
        1.12,
      );
      this.basePos.set(0, 0, 0);
      this.material.uniforms.uLeftFade.value = 0;
    } else {
      // Sphere anchored in cols 7-12, diameter ~min(62vh, 44vw), slightly below headline centre
      this.baseScale = clamp(
        Math.min(visibleHeight * 0.31, visibleWidth * 0.22),
        0.72,
        1.15,
      );
      this.basePos.set(visibleWidth * 0.23, -visibleHeight * 0.04, 0);
      this.material.uniforms.uLeftFade.value = 1;
    }

    this.applyTransform();
  }

  public setIntroState(opacity: number, scale: number): void {
    this.introOpacity = clamp(opacity, 0, 1);
    this.introScale = Math.max(0.1, scale);
    this.applyOpacity();
    this.applyTransform();
  }

  public setScrollDispersion(progress: number): void {
    if (this.reducedMotion) return;
    this.scrollProgress = clamp(progress, 0, 1);
    this.material.uniforms.uDisperse.value = this.scrollProgress;
    this.applyOpacity();
    this.applyTransform();
  }

  public triggerShockwave(ndcX: number, ndcY: number, camera: Camera): void {
    if (this.reducedMotion) return;

    this.group.updateMatrixWorld(true);
    this.ndcVec.set(ndcX, ndcY);
    this.raycaster.setFromCamera(this.ndcVec, camera);

    this.invMatrix.copy(this.group.matrixWorld).invert();
    this.localRay.copy(this.raycaster.ray).applyMatrix4(this.invMatrix);

    if (this.localRay.intersectSphere(this.hitSphereOuter, this.tempHit)) {
      this.targetMouse.copy(this.tempHit).normalize();
    } else {
      // Project direction toward sphere centre onto front hemisphere
      this.tempHit
        .copy(this.localRay.origin)
        .addScaledVector(this.localRay.direction, 5);
      if (this.tempHit.lengthSq() > 0.0001) {
        this.targetMouse.copy(this.tempHit).normalize();
      }
    }

    (this.material.uniforms.uMouse.value as Vector3).copy(this.targetMouse);
    this.material.uniforms.uShock.value = this.elapsed;
  }

  public update(
    dtSeconds: number,
    pointer: PointerState,
    camera: Camera,
    scrollVelocity: number,
  ): void {
    if (this.reducedMotion) {
      return;
    }

    const dt = clamp(dtSeconds, 0, 0.05);
    this.elapsed += dt;
    this.material.uniforms.uTime.value = this.elapsed;

    // Smooth scroll velocity pulse (clamped 0-1)
    const targetVel = clamp(Math.abs(scrollVelocity) / 40, 0, 1);
    this.smoothVelocity = damp(this.smoothVelocity, targetVel, 10, dt);
    this.material.uniforms.uVelocity.value = this.smoothVelocity;

    // Slow idle Y rotation + smoothed pointer parallax on desktop only
    this.baseRotY += dt * this.params.rotationSpeed;
    const maxParallax = this.isMobile
      ? 0
      : MathUtils.degToRad(this.params.parallaxDeg);
    const targetTiltX = -pointer.smoothY * maxParallax;
    const targetTiltY = this.baseRotY + pointer.smoothX * maxParallax;

    this.group.rotation.x = damp(this.group.rotation.x, targetTiltX, 6, dt);
    this.group.rotation.y = damp(this.group.rotation.y, targetTiltY, 6, dt);

    // Raycast smoothed pointer against invisible 1.3x sphere in object space (desktop only)
    this.group.updateMatrixWorld(true);
    let hovering = false;

    if (!this.isMobile && pointer.active && this.scrollProgress < 0.75) {
      this.ndcVec.set(pointer.ndcX, pointer.ndcY);
      this.raycaster.setFromCamera(this.ndcVec, camera);
      this.invMatrix.copy(this.group.matrixWorld).invert();
      this.localRay.copy(this.raycaster.ray).applyMatrix4(this.invMatrix);

      if (this.localRay.intersectSphere(this.hitSphereUnit, this.tempHit)) {
        this.targetMouse.copy(this.tempHit).normalize();
        hovering = true;
      } else if (
        this.localRay.intersectSphere(this.hitSphereOuter, this.tempHit)
      ) {
        this.targetMouse.copy(this.tempHit).normalize();
        hovering = true;
      }
    }

    const mouseUniform = this.material.uniforms.uMouse.value as Vector3;
    mouseUniform.x = damp(mouseUniform.x, this.targetMouse.x, 12, dt);
    mouseUniform.y = damp(mouseUniform.y, this.targetMouse.y, 12, dt);
    mouseUniform.z = damp(mouseUniform.z, this.targetMouse.z, 12, dt);
    if (mouseUniform.lengthSq() > 0.0001) {
      mouseUniform.normalize();
    }

    const currentHover = this.material.uniforms.uHover.value as number;
    this.material.uniforms.uHover.value = damp(
      currentHover,
      hovering ? 1 : 0,
      this.params.hoverLerp,
      dt,
    );
  }

  private applyOpacity(): void {
    const scrollFade = 1 - clamp(this.scrollProgress * 1.15, 0, 1);
    this.material.uniforms.uOpacity.value = this.introOpacity * scrollFade;
  }

  private applyTransform(): void {
    const scrollScale = 1 - 0.4 * this.scrollProgress;
    const finalScale = this.baseScale * this.introScale * scrollScale;
    this.group.scale.setScalar(finalScale);

    // Drift gently up-right as the user scrolls out of the hero
    const driftX = this.scrollProgress * 0.75;
    const driftY = this.scrollProgress * 0.55;
    this.group.position.set(
      this.basePos.x + driftX,
      this.basePos.y + driftY,
      this.basePos.z,
    );
  }

  private async initDevGui(): Promise<void> {
    if (!import.meta.env.DEV) return;
    const { default: GUI } = await import('lil-gui');
    if (this.disposed) return;

    const gui = new GUI({ title: 'Sphere Tuning (Dev)' });
    gui.close();
    gui.domElement.style.top = '84px';
    gui.domElement.style.right = '16px';

    gui
      .add(this.params, 'pointSize', 4, 24, 0.5)
      .name('Point size')
      .onChange((v: number) => {
        this.material.uniforms.uSize.value = v;
      });
    gui
      .add(this.params, 'restAlpha', 0.15, 1, 0.02)
      .name('Rest alpha')
      .onChange((v: number) => {
        this.material.uniforms.uRestAlpha.value = v;
      });
    gui
      .add(this.params, 'breathAmp', 0, 0.2, 0.005)
      .name('Breath amp')
      .onChange((v: number) => {
        this.material.uniforms.uBreathAmp.value = v;
      });
    gui
      .add(this.params, 'breathSpeed', 0, 0.5, 0.01)
      .name('Breath speed')
      .onChange((v: number) => {
        this.material.uniforms.uBreathSpeed.value = v;
      });
    gui
      .add(this.params, 'rotationSpeed', 0, 0.25, 0.005)
      .name('Rotation rad/s');
    gui.add(this.params, 'parallaxDeg', 0, 20, 0.5).name('Parallax deg');
    gui
      .add(this.params, 'hoverStrength', 0, 0.8, 0.02)
      .name('Hover push')
      .onChange((v: number) => {
        this.material.uniforms.uHoverStrength.value = v;
      });
    gui
      .add(this.params, 'hoverRadius', 0.2, 1.0, 0.02)
      .name('Hover radius')
      .onChange((v: number) => {
        this.material.uniforms.uHoverRadius.value = v;
      });
    gui.add(this.params, 'hoverLerp', 1, 15, 0.5).name('Hover damp');
    gui
      .add(this.params, 'swirlStrength', 0, 0.4, 0.01)
      .name('Swirl')
      .onChange((v: number) => {
        this.material.uniforms.uSwirlStrength.value = v;
      });

    gui
      .addColor(this.params, 'colorA')
      .name('Base color')
      .onChange((v: string) => {
        (this.material.uniforms.uColorA.value as Color).set(v);
      });
    gui
      .addColor(this.params, 'colorSun')
      .name('Mid sun')
      .onChange((v: string) => {
        (this.material.uniforms.uColorSun.value as Color).set(v);
      });
    gui
      .addColor(this.params, 'colorB')
      .name('Energy color')
      .onChange((v: string) => {
        (this.material.uniforms.uColorB.value as Color).set(v);
      });

    const devActions = {
      disperse: 0,
      shockwave: () => {
        this.targetMouse.set(0, 0, 1);
        (this.material.uniforms.uMouse.value as Vector3).set(0, 0, 1);
        this.material.uniforms.uShock.value = this.elapsed;
      },
    };
    gui
      .add(devActions, 'disperse', 0, 1, 0.01)
      .name('Test disperse')
      .onChange((v: number) => {
        this.setScrollDispersion(v);
      });
    gui.add(devActions, 'shockwave').name('Trigger shockwave');

    this.guiDestroy = () => {
      gui.destroy();
    };
  }

  public destroy(): void {
    this.disposed = true;
    this.guiDestroy?.();
    this.guiDestroy = null;
    this.geometry.dispose();
    this.material.dispose();
  }
}
