import { CGFobject, CGFshader} from "../../lib/CGF.js";
import { MyCylinder } from "../auxiliaryClasses/MyCylinder.js";
import { MyPyramid } from "../auxiliaryClasses/MyPyramid.js";
import { MyFire } from "../mainClasses/MyFire.js";

export class MyTree extends CGFobject {
  constructor(scene, {
    angle = 0, // Inclination in degrees
    axis = 'X', // Rotation axis: 'X' or 'Z'
    trunkRadius = 1, // Base radius of the trunk
    height = 10, // Total tree height
    foliageColor = [0, 0.5, 0], // RGB color of foliage
    foliageMaterial,
    trunkMaterial,
    fireTextures
  } = {}) {
    
    super(scene);
    this.angle = angle * Math.PI / 180; // convert to radians
    this.axis = axis.toUpperCase();
    this.trunkRadius = trunkRadius;
    this.height = height;
    this.foliageColor = foliageColor;
    this.time = 0;
    this.lastUpdateTime = 0;
    this.updateInterval = 1000; // Only update fire properties every 1000ms

    // Calculate proportions with slight randomness for natural variation
    this.trunkHeight = 0.8 + Math.random() * 1.5; 
    this.foliageHeight = this.height - this.trunkHeight;
  
    this.foliageMaterial = foliageMaterial;
    this.trunkMaterial = trunkMaterial;
    this.fireTextures = fireTextures;

    this.isOnFire = Math.random() < 0.5; // Randomly set fire state

    if (this.isOnFire) {
      this.fire = new MyFire(this.scene, fireTextures);
      // Setup simplified fire parameters
      // Number of triangles to draw for the fire effect
      this.numFireTriangles = 20 + Math.floor(Math.random() * 10);
      // Initialize fire placements
      this.fireInstances = [];
      this.initFireInstances();
    }
    
    this.fireAnimationShader = new CGFshader(this.scene.gl, "shaders/fireAnimation.vert", "shaders/fireAnimation.frag");
    
    this.initMaterials();
    this.initObjects();
  }

  initMaterials() {
    // Apply trunk materials
    if (this.trunkMaterial) {
      // We can enhance the existing material properties
      this.trunkMaterial.setAmbient(0.4, 0.3, 0.2, 1);
      this.trunkMaterial.setDiffuse(0.6, 0.5, 0.4, 1);
      this.trunkMaterial.setSpecular(0.1, 0.1, 0.1, 1);
      this.trunkMaterial.setShininess(10);
    }

    // Apply foliage materials with color variation
    const [r, g, b] = this.foliageColor;
    const colorVariation = 0.05;
    
    this.foliageMaterial.setAmbient(
      r * (0.4 + Math.random() * colorVariation), 
      g * (0.4 + Math.random() * colorVariation), 
      b * (0.4 + Math.random() * colorVariation), 
      1
    );
    this.foliageMaterial.setDiffuse(
      r * (1 + Math.random() * colorVariation), 
      g * (1 + Math.random() * colorVariation), 
      b * (1 + Math.random() * colorVariation), 
      1
    );
    this.foliageMaterial.setSpecular(0.2, 0.2, 0.2, 1);
    this.foliageMaterial.setShininess(15);
  }

  initObjects() {
    this.trunk = new MyCylinder(this.scene, 16, 1, this.trunkHeight);
  
    const numPyramids = Math.max(8, Math.floor(this.foliageHeight * 0.8));
    this.numPyramids = numPyramids;
    this.numSpheres = Math.max(4, Math.floor(this.foliageHeight * 0.2));
    this.pyramids = [];
    for (let i = 0; i < numPyramids; i++) {
      this.pyramids.push(new MyPyramid(this.scene, 6, 1));
    }
  }

  initFireInstances() {
    this.fireInstances = []; // Clear existing instances
    
    // Increase the number of fire instances for a more intense fire
    this.numFireTriangles = 25 + Math.floor(Math.random() * 15);
    
    for (let i = 0; i < this.numFireTriangles; i++) {
      const onTrunk = Math.random() < 0.45; // 45% on trunk, 55% on foliage
      
      if (onTrunk) {
        this.addTrunkFire();
      } else {
        this.addFoliageFire();
      }
    }
  }

  addTrunkFire() {
    // Calculate position on trunk
    const heightRatio = Math.random(); // 0 to 1
    const yPos = heightRatio * this.trunkHeight;
    const angleAround = Math.random() * Math.PI * 2; // 0 to 2π
    
    const xPos = Math.cos(angleAround) * this.trunkRadius * 1.05; // Slightly offset from surface
    const zPos = Math.sin(angleAround) * this.trunkRadius * 1.05;
    
    // Random rotation angles for more natural look
    const rotX = Math.random() * Math.PI * 0.5;
    const rotY = Math.random() * Math.PI * 2;
    const rotZ = Math.random() * Math.PI * 0.5;
    
    // Random scale for variation
    const scale = 0.3 + Math.random() * 0.2;
    
    // Random texture from available fire textures
    const textureIndex = Math.floor(Math.random() * this.fireTextures.length);
    
    this.fireInstances.push({
      xOffset: xPos,
      yOffset: yPos,
      zOffset: zPos,
      rotX: rotX,
      rotY: rotY,
      rotZ: rotZ,
      scale: scale,
      textureIndex: textureIndex,
      onTrunk: true,
      // Add slight animation offsets that will be used in the display
      animPhase: Math.random() * Math.PI * 2,
      animSpeed: 0.5 + Math.random() * 0.5
    });
  }

  addFoliageFire() {
    // Choose a random position within foliage
    const foliageHeightRatio = Math.random();
    
    // Calculate vertical position
    const yPos = this.trunkHeight + (foliageHeightRatio * this.foliageHeight);
    
    // Choose a random position around the foliage
    const angleAround = Math.random() * Math.PI * 2;
    const radiusRatio = Math.random(); // How far from center (0-1)
    const maxRadius = this.trunkRadius * 2.5 * (1 - foliageHeightRatio * 0.6); // Narrower at top
    const radius = maxRadius * radiusRatio;
    
    const xPos = Math.cos(angleAround) * radius;
    const zPos = Math.sin(angleAround) * radius;
    
    // Random rotation for triangle
    const rotX = Math.random() * Math.PI * 0.5;
    const rotY = Math.random() * Math.PI * 2;
    const rotZ = Math.random() * Math.PI * 0.5;
    
    // Random scale - smaller at higher positions
    const scale = 0.25 + (1 - foliageHeightRatio) * 0.15;
    
    // Random texture from available fire textures
    const textureIndex = Math.floor(Math.random() * this.fireTextures.length);
    
    this.fireInstances.push({
      xOffset: xPos,
      yOffset: yPos,
      zOffset: zPos,
      rotX: rotX,
      rotY: rotY,
      rotZ: rotZ,
      scale: scale,
      textureIndex: textureIndex,
      onTrunk: false,
      // Add slight animation offsets
      animPhase: Math.random() * Math.PI * 2,
      animSpeed: 0.3 + Math.random() * 0.4
    });
  }
  
  display() {
    this.scene.pushMatrix();

    // Apply tree inclination first
    if (this.axis === 'X') {
      this.scene.rotate(this.angle, 1, 0, 0);
    } else if (this.axis === 'Z') {
      this.scene.rotate(this.angle, 0, 0, 1);
    }

    // Draw trunk (cylinder)
    this.scene.pushMatrix();
    this.trunkMaterial.apply();
    
    // Scale for radius and height of trunk
    this.scene.scale(this.trunkRadius, this.trunkHeight, this.trunkRadius);
    this.trunk.display();
    this.scene.popMatrix();

    // Draw foliage
    this.foliageMaterial.apply();
    
    // Parameters for foliage distribution
    const maxPyramidRadius = this.trunkRadius * 2.5;
    const maxSphereRadius = this.trunkRadius * 1.8;
    const pyramidOverlap = 0.3;
    const sphereOverlap = 0.5;
    
    const pyramidHeight = this.foliageHeight * 0.7 / (this.numPyramids * (1 - pyramidOverlap));
    const sphereHeight = this.foliageHeight * 0.3 / (this.numSpheres * (1 - sphereOverlap));
    
    // Draw pyramids (conical foliage)
    for (let i = 0; i < this.numPyramids; i++) {
      const yPos = this.trunkHeight + (i * pyramidHeight * (1 - pyramidOverlap));
      const sizeRatio = 1 - (i / this.numPyramids) * 0.6;
      const pyramidRadius = maxPyramidRadius * sizeRatio;
      
      // Subtle movement effect
      const windOffset = 0.05 * Math.sin(this.time * 0.001 + i) * pyramidRadius;
      
      this.scene.pushMatrix();
      this.scene.translate(windOffset, yPos, 0);
      this.scene.scale(pyramidRadius, pyramidHeight, pyramidRadius);
      
      // Rotate every other pyramid for more natural distribution
      if (i % 2 === 0) {
        this.scene.rotate(Math.PI/4, 0, 1, 0);
      }
      
      this.pyramids[i].display();
      this.scene.popMatrix();
    }
    
    // Draw spheres (foliage clusters)
    for (let i = 0; i < this.numSpheres; i++) {
      const yPos = this.trunkHeight + this.foliageHeight * 0.7 + (i * sphereHeight * (1 - sphereOverlap));
      const sizeRatio = 0.5 + 0.5 * (1 - (i / this.numSpheres));
      const sphereRadius = maxSphereRadius * sizeRatio * (0.7 + Math.random() * 0.3);
      
      this.scene.pushMatrix();
      this.scene.translate(0, yPos, 0);
      this.scene.scale(sphereRadius, sphereRadius * 1.2, sphereRadius); // Slightly elongated vertically
      // Sphere display would go here
      this.scene.popMatrix();
    }
    
    this.displayFire();

    this.scene.popMatrix();
  }

  displayFire() {
    if (!this.isOnFire || !this.fire) return;
    
    this.scene.pushMatrix();

    // Use fire animation shader
    this.scene.setActiveShader(this.fireAnimationShader);
    
    const currentTime = Date.now() / 1000.0;
    
    // Draw fire triangles with improved animation
    for (const fireInstance of this.fireInstances) {
      this.scene.pushMatrix();
      
      // Calculate time-based animations with instance-specific variations
      const timeScale = fireInstance.animSpeed;
      const xAnim = Math.sin(currentTime * 2.0 * timeScale + fireInstance.animPhase) * 0.08;
      const yAnim = Math.sin(currentTime * 1.5 * timeScale + fireInstance.animPhase * 1.5) * 0.12;
      const zAnim = Math.cos(currentTime * 1.8 * timeScale + fireInstance.animPhase * 0.7) * 0.06;
      
      // Apply position with enhanced animation
      let yOffset = fireInstance.yOffset;
      if (yOffset - 5 > 0) {
        yOffset -= 3.5; // Apply original offset
      }
      
      this.scene.translate(
        fireInstance.xOffset + xAnim, 
        yOffset + yAnim, 
        fireInstance.zOffset + zAnim
      );
      
      // Apply rotations with enhanced animation for more natural flickering
      const rotSpeed = 0.7 + fireInstance.animSpeed * 0.5;
      this.scene.rotate(
        fireInstance.rotX + Math.sin(currentTime * 3.0 * rotSpeed + fireInstance.animPhase) * 0.15, 
        1, 0, 0
      );
      this.scene.rotate(
        fireInstance.rotY + Math.sin(currentTime * 2.5 * rotSpeed + fireInstance.animPhase * 1.3) * 0.1, 
        0, 1, 0
      );
      this.scene.rotate(
        fireInstance.rotZ + Math.sin(currentTime * 3.2 * rotSpeed + fireInstance.animPhase * 0.8) * 0.12, 
        0, 0, 1
      );
      
      // Scale with slight pulsing effect
      const scaleBase = fireInstance.scale || 1.5;
      const scalePulse = 1.0 + Math.sin(currentTime * 2.2 * timeScale + fireInstance.animPhase) * 0.1;
      this.scene.scale(
        scaleBase * scalePulse, 
        scaleBase * (1.0 + Math.abs(scalePulse - 1.0) * 0.5), // Extra vertical stretch 
        scaleBase * scalePulse
      );
      
      // Display the fire triangle with the selected texture
      const material = this.fireTextures[fireInstance.textureIndex];
      this.fire.display(material);
  
      
      this.scene.popMatrix();
    }
    
    // Reset shader
    this.scene.setActiveShader(this.scene.defaultShader);

    this.scene.popMatrix();
  }

  update(t) {
    if (this.isOnFire && this.fireAnimationShader) {
      // Calculate dynamic parameters based on time
      const pulse = 0.5 + 0.3 * Math.sin(t / 800);
      const chaos = 0.7 + 0.3 * Math.sin(t / 1200);
      
      // Update shader with deformation parameters
      this.fireAnimationShader.setUniformsValues({
        timeFactor: t / 1000.0,
        flameWaviness: pulse * 1.5,  // Overall deformation amount
        flameSpeed: 1.0 + pulse * 0.5,  // Animation speed
        flameChaos: chaos  // Randomness factor
      });
      
      // Update individual fire instances
      this.updateFireInstances(t);
    }
  }
  
  updateFireInstances(t) {
    const baseTime = t / 1000;
    
    for (let i = 0; i < this.fireInstances.length; i++) {
      const instance = this.fireInstances[i];
      
      // Create unique deformation pattern for each instance
      const seed = i * 100;
      const instanceTime = baseTime * (0.8 + 0.4 * this.noise(seed));
      
      // Dynamic properties
      instance.deformation = {
        offsetX: Math.sin(instanceTime * 1.7 + seed) * 0.2,
        offsetY: Math.cos(instanceTime * 1.2 + seed) * 0.1,
        stretchX: 1.0 + Math.sin(instanceTime * 2.1) * 0.3,
        stretchY: 1.2 + Math.cos(instanceTime * 1.5) * 0.4,
        chaos: 0.5 + 0.3 * this.noise(seed + baseTime)
      };
      
      // Pass to shader if using instance-specific uniforms
      if (this.fireAnimationShader) {
        this.fireAnimationShader.setUniformsValues({
          instanceOffset: [instance.deformation.offsetX, instance.deformation.offsetY],
          instanceStretch: [instance.deformation.stretchX, instance.deformation.stretchY],
          instanceChaos: instance.deformation.chaos
        });
      }
    }
  }
  
  // Simple noise function for JavaScript
  noise(seed) {
    const x = Math.sin(seed) * 43758.5453;
    return x - Math.floor(x);
  }
  
  // Handles the actual shape deformation of fire instances
  updateFireDeformation(instance, params, globalPulse) {
    // Calculate deformation factors
    const pulseFactor = 0.8 + 0.2 * Math.sin(params.time * 3);
    const swayFactor = Math.sin(params.time * 2 + params.seed) * 0.2;
    const stretchFactor = 1.0 + 0.3 * Math.sin(params.time * 1.5 + params.seed * 1.3);
    
    // Apply deformation to the instance
    instance.deformation = {
      // Base scale with pulsing effect
      baseScale: (0.3 + 0.1 * params.heightFactor) * globalPulse,
      // Horizontal stretching (more at top)
      stretchX: 1.0 + 0.5 * params.heightFactor * stretchFactor,
      // Vertical stretching (pulsing)
      stretchY: 1.2 + 0.3 * pulseFactor,
      // Side-to-side sway
      swayX: swayFactor,
      // Front-to-back sway
      swayZ: Math.cos(params.time * 1.8 + params.seed) * 0.15,
      // Random flicker intensity
      flicker: 0.8 + 0.2 * Math.sin(params.time * 10 + params.seed)
    };
    
    // Pass deformation to shader
    if (this.fireAnimationShader) {
      this.fireAnimationShader.setUniformsValues({
        deformation: [
          instance.deformation.stretchX,
          instance.deformation.stretchY,
          instance.deformation.swayX,
          instance.deformation.swayZ
        ],
        flickerIntensity: instance.deformation.flicker
      });
    }
  }
  
  // Manages fire instance population dynamically
  manageFirePopulation(t) {
    const timeFactor = Math.sin(t/5000);
    const spawnChance = 0.1 + 0.05 * timeFactor;
    const despawnChance = 0.05 - 0.02 * timeFactor;
    
    if (Math.random() < spawnChance && this.fireInstances.length < this.numFireTriangles * 1.5) {
      Math.random() < 0.6 ? this.addTrunkFire() : this.addFoliageFire();
    }
    else if (Math.random() < despawnChance && this.fireInstances.length > this.numFireTriangles * 0.7) {
      const index = Math.floor(Math.random() * this.fireInstances.length);
      this.fireInstances.splice(index, 1);
    }
  }

  isBurning() {
    return this.isOnFire;
  }
  
  getShader() {
    return this.fireAnimationShader;
  }

  extinguish() {
    this.isOnFire = false;
  }

  setFire(){
    this.isOnFire = true;
    this.initFireInstances();
  }

}