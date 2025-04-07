import { CGFobject, CGFappearance, CGFtexture } from "../../lib/CGF.js";
import { MyCylinder } from "../auxiliaryClasses/MyCylinder.js";
import { MyPyramid } from "../auxiliaryClasses/MyPyramid.js";


export class MyTree extends CGFobject {
  constructor(scene, {
    angle = 0, // Inclination in degrees
    axis = 'X', // Rotation axis: 'X' or 'Z'
    trunkRadius = 1, // Base radius of the trunk
    height = 10, // Total tree height
    foliageColor = [0, 0.5, 0] // RGB color of foliage
  } = {}) {
    
    super(scene);
    this.angle = angle * Math.PI / 180; // convert to radians
    this.axis = axis.toUpperCase();
    this.trunkRadius = trunkRadius;
    this.height = height;
    this.foliageColor = foliageColor;
    this.time = 0;

    // Calculate proportions with slight randomness for natural variation
    this.trunkHeight = 0.8 + Math.random() * 1.5; 
    this.foliageHeight = this.height - this.trunkHeight;
    
    this.initMaterials();
    this.initObjects();
  }

  initMaterials() {
    // Enhanced trunk material with more natural wood colors
    this.trunkMaterial = new CGFappearance(this.scene);
    this.trunkMaterial.setAmbient(0.4, 0.3, 0.2, 1);
    this.trunkMaterial.setDiffuse(0.6, 0.5, 0.4, 1);
    this.trunkMaterial.setSpecular(0.1, 0.1, 0.1, 1);
    this.trunkMaterial.setShininess(10);

    // Enhanced foliage material with subtle color variations
    this.foliageMaterial = new CGFappearance(this.scene);
    const [r, g, b] = this.foliageColor;
    // Add slight random variation to foliage color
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
    // Use the correct height for the trunk
    this.trunk = new MyCylinder(this.scene, 16, 1, this.trunkHeight);
  
    // Pyramids for foliage
    const numPyramids = Math.max(8, Math.floor(this.foliageHeight * 0.8));
    this.numPyramids = numPyramids;
    this.numSpheres = Math.max(4, Math.floor(this.foliageHeight * 0.2));
    this.pyramids = [];
    for (let i = 0; i < numPyramids; i++) {
      this.pyramids.push(new MyPyramid(this.scene, 6, 1));
    }
  
  }
  

  update(t) {
    // Update time for subtle animation
    this.time = t;
  }

  display() {
    this.scene.pushMatrix();
    
    // Apply tree inclination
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
      
      this.scene.popMatrix();
    }
    
    this.scene.popMatrix();
  }
}