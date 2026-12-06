/**
 * Kinetic 3D Can Engine (Upgrades 1, 2, 3, 5, 6)
 * Reuses normalized GLB flavor models from ./can3d.js without modifying can3d.js.
 * - Upgrade 1: Real-time transparent 3D .glb can breaking out of the card
 * - Upgrade 2: Hover tilt, drag-to-spin 360° inertia & sweeping metallic rim light
 * - Upgrade 3: Kinetic 720° whip-spin + spring pop on flavor/scene switch
 * - Upgrade 5: 4°C ice-cold condensation droplets (InstancedMesh) & flavor rim lighting
 * - Upgrade 6: Single-context canvas handoff into expandable 360° Can Studio modal
 */

import * as THREE from 'three';
import { loadFlavorCanPack } from './can3d.js';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export class KineticCan3D {
  constructor({ cardSlotEl, modalStageEl, fallbackImgEl, dragHintEl }) {
    this.cardSlotEl = cardSlotEl;
    this.modalStageEl = modalStageEl;
    this.fallbackImgEl = fallbackImgEl;
    this.dragHintEl = dragHintEl;

    this.models = {};
    this.activeEdition = 'classic';
    this.activeMesh = null;
    this.isModalOpen = false;
    this.hasDragged = false;

    // Spin & physics state
    this.rotY = 0;
    this.rotX = 0.08;
    this.velY = 0;
    this.whipRemaining = 0;
    this.whipPop = 0;
    this.hoverX = 0;
    this.hoverY = 0;
    this.targetHoverX = 0;
    this.targetHoverY = 0;
    this.dragging = false;
    this.lastPtrX = 0;
    this.lastPtrY = 0;

    this._initThree();
    this._buildCondensation();
    this._bindInteractions(this.cardSlotEl);
    if (this.modalStageEl) this._bindInteractions(this.modalStageEl);
    this._loadModels();
    this._startLoop();
  }

  _initThree() {
    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
    this.camera.position.set(0, 0.05, 8.2);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.domElement.className = 'kpe-can-webgl';

    // Studio three-point + flavor-tinted rim lighting
    this.scene.add(new THREE.AmbientLight(0xffffff, 1.35));

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(4, 6, 5);
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 1.15);
    fillLight.position.set(-5, 2, 4);
    this.scene.add(fillLight);

    this.rimLight = new THREE.DirectionalLight(0xffe119, 3.2);
    this.rimLight.position.set(-3, 3, -4);
    this.scene.add(this.rimLight);

    this.canPivot = new THREE.Group();
    this.scene.add(this.canPivot);

    this.modelHolder = new THREE.Group();
    this.canPivot.add(this.modelHolder);

    this._mountTo(this.cardSlotEl);
    window.addEventListener('resize', () => this.resize());
  }

  _buildCondensation() {
    // Upgrade 5: Glossy 4°C micro water droplets around the 330ml can cylinder
    const count = 120;
    const dropGeo = new THREE.SphereGeometry(0.022, 8, 8);
    dropGeo.scale(1, 1.25, 0.48);

    const dropMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 0.72,
    });

    this.dropsMesh = new THREE.InstancedMesh(dropGeo, dropMat, count);
    this.dropDummy = new THREE.Object3D();
    this.drops = [];

    const radius = 0.76;
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 2.85;
      const scale = 0.65 + Math.random() * 0.95;
      const speed = 0.06 + Math.random() * 0.16;
      this.drops.push({ theta, y, scale, speed, radius });
    }

    this.canPivot.add(this.dropsMesh);
    this._updateCondensation(0);
  }

  _updateCondensation(dt) {
    if (!this.dropsMesh) return;
    for (let i = 0; i < this.drops.length; i++) {
      const d = this.drops[i];
      if (!prefersReducedMotion) {
        d.y -= d.speed * dt;
        if (d.y < -1.42) d.y = 1.42;
      }
      const x = Math.cos(d.theta) * d.radius;
      const z = Math.sin(d.theta) * d.radius;
      this.dropDummy.position.set(x, d.y, z);
      this.dropDummy.lookAt(x * 2, d.y, z * 2);
      this.dropDummy.scale.setScalar(d.scale);
      this.dropDummy.updateMatrix();
      this.dropsMesh.setMatrixAt(i, this.dropDummy.matrix);
    }
    this.dropsMesh.instanceMatrix.needsUpdate = true;
  }

  _mountTo(container) {
    if (!container) return;
    container.appendChild(this.renderer.domElement);
    this.resize();
  }

  resize() {
    const host = this.isModalOpen ? this.modalStageEl : this.cardSlotEl;
    if (!host) return;
    const rect = host.getBoundingClientRect();
    const w = Math.max(rect.width, 96);
    const h = Math.max(rect.height, 140);
    this.camera.aspect = w / h;
    this.camera.position.z = this.isModalOpen ? 7.3 : 7.8;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  setModalMode(open) {
    this.isModalOpen = Boolean(open);
    this._mountTo(this.isModalOpen ? this.modalStageEl : this.cardSlotEl);
    // Re-measure after modal transition frame
    requestAnimationFrame(() => this.resize());
  }

  async _loadModels() {
    try {
      const pack = await loadFlavorCanPack((key, model) => {
        this.models[key] = model;
        if (key === this.activeEdition) {
          this._swapMesh(key);
        }
      });
      Object.assign(this.models, pack);
      this._swapMesh(this.activeEdition);
    } catch {
      // Keep 2D fallback image visible if WebGL or GLB fails
    }
  }

  _swapMesh(editionKey) {
    const template = this.models[editionKey] || this.models.classic;
    if (!template) return;

    while (this.modelHolder.children.length) {
      this.modelHolder.remove(this.modelHolder.children[0]);
    }
    this.activeMesh = template.clone(true);
    this.modelHolder.add(this.activeMesh);

    if (this.fallbackImgEl) {
      this.fallbackImgEl.style.opacity = '0';
    }
  }

  setFlavor(editionKey, accentHex, triggerWhip = true) {
    this.activeEdition = editionKey;
    if (accentHex) {
      this.rimLight.color.set(accentHex);
    }

    if (triggerWhip && !prefersReducedMotion) {
      // Upgrade 3: Kinetic 720° whip-spin + spring pop
      this.whipRemaining = Math.PI * 4;
      this.whipPop = 1.0;
      window.setTimeout(() => this._swapMesh(editionKey), 180);
    } else {
      this._swapMesh(editionKey);
    }
  }

  _bindInteractions(targetEl) {
    targetEl.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      this.dragging = true;
      this.lastPtrX = e.clientX;
      this.lastPtrY = e.clientY;
      targetEl.setPointerCapture?.(e.pointerId);
      if (!this.hasDragged && this.dragHintEl) {
        this.hasDragged = true;
        this.dragHintEl.classList.add('is-hidden');
      }
    });

    targetEl.addEventListener('pointermove', (e) => {
      if (this.dragging) {
        const dx = e.clientX - this.lastPtrX;
        const dy = e.clientY - this.lastPtrY;
        this.lastPtrX = e.clientX;
        this.lastPtrY = e.clientY;
        this.velY = dx * 0.022;
        this.rotY += dx * 0.018;
        this.rotX = Math.max(-0.52, Math.min(0.52, this.rotX + dy * 0.01));
      } else {
        const rect = targetEl.getBoundingClientRect();
        this.targetHoverX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        this.targetHoverY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      }
    });

    const stopDrag = () => {
      this.dragging = false;
    };
    targetEl.addEventListener('pointerup', stopDrag);
    targetEl.addEventListener('pointercancel', stopDrag);
    targetEl.addEventListener('pointerleave', () => {
      this.dragging = false;
      this.targetHoverX = 0;
      this.targetHoverY = 0;
    });
  }

  _startLoop() {
    let last = performance.now();

    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const t = now * 0.001;

      if (!prefersReducedMotion) {
        // Hover spring inertia
        this.hoverX += (this.targetHoverX - this.hoverX) * 0.1;
        this.hoverY += (this.targetHoverY - this.hoverY) * 0.1;

        // 720° whip-spin burst on scene switch
        if (this.whipRemaining > 0.01) {
          const step = Math.min(this.whipRemaining, this.whipRemaining * 0.16 + 0.12);
          this.rotY += step;
          this.whipRemaining -= step;
        } else if (!this.dragging) {
          // Idle turntable spin + drag flick inertia
          this.rotY += this.velY + 0.38 * dt;
          this.velY *= 0.93;
          this.rotX += (0.08 - this.rotX) * 0.05;
        }

        // Spring scale pop during whip-spin
        if (this.whipPop > 0.005) {
          this.whipPop *= 0.88;
        } else {
          this.whipPop = 0;
        }
        const scalePulse = 1 - Math.sin(this.whipPop * Math.PI) * 0.16;
        this.canPivot.scale.setScalar(scalePulse);

        // Gentle vertical float + tilt
        this.canPivot.position.y = Math.sin(t * 2.0) * 0.08;
        this.canPivot.rotation.y = this.rotY + this.hoverX * 0.35;
        this.canPivot.rotation.x = this.rotX + this.hoverY * 0.22;
        this.canPivot.rotation.z = -0.11 - this.hoverX * 0.06;

        // Sweeping metallic rim light
        this.rimLight.position.x = Math.cos(t * 0.8 + this.hoverX * 1.4) * 4.2;
        this.rimLight.position.z = Math.sin(t * 0.8) * 3.5 - 2.0;

        this._updateCondensation(dt);
      }

      this.renderer.render(this.scene, this.camera);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}
