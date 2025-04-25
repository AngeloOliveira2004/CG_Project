import { CGFobject, CGFappearance, CGFtexture } from "../../lib/CGF.js";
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

    // Calculate proportions with slight randomness for natural variation
    this.trunkHeight = 0.8 + Math.random() * 1.5; 
    this.foliageHeight = this.height - this.trunkHeight;
  
    this.foliageMaterial = foliageMaterial;
    this.trunkMaterial = trunkMaterial;

    this.isOnFire = Math.random() < 0.5; // Randomly set fire state

    if (this.isOnFire) {
      this.fireObject = new MyFire(this.scene, 5, 2.0, fireTextures);
      
      // Initialize fire instances
      this.fireInstances = [];
      this.initFireInstances();
    }
    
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
    const fireLevels = 8; // More fire instances for better distribution
    const attachToFoliage = true; // Always attach some to foliage
    
    // Add fires to both trunk and foliage with proper distribution
    for (let i = 0; i < fireLevels; i++) {
      // Determine vertical position relative to tree height
      const heightRatio = i / (fireLevels - 1); // 0 to 1
      
      if (heightRatio < 0.4) {
        // Lower 40% of tree - place on trunk
        this.addTrunkFire(heightRatio);
      } else {
        // Upper 60% of tree - place on foliage
        this.addFoliageFire(heightRatio);
      }
    }
  }

  addTrunkFire(heightRatio) {
    // Calculate position on trunk based on height ratio
    const yPos = heightRatio * this.trunkHeight;
    const angleAround = Math.random() * 2 * Math.PI; // position around the trunk
    
    // Calculate normal vector - for a cylinder, normal points outward from center
    const normalX = Math.cos(angleAround);
    const normalZ = Math.sin(angleAround);
    
    // Position slightly outside the trunk surface
    const xPos = normalX * this.trunkRadius * 1.01; // Slightly offset from surface
    const zPos = normalZ * this.trunkRadius * 1.01;
    
    // Fire scale based on position
    const scale = 0.3 + Math.random() * 0.2;
    
    this.fireInstances.push({
      xOffset: xPos,
      yOffset: yPos,
      zOffset: zPos,
      scale: scale,
      // Store normal vector for orientation
      normalX: normalX,
      normalY: 0,  // No Y component in the normal for trunk sides
      normalZ: normalZ,
      onTrunk: true
    });
  }

  addFoliageFire(heightRatio) {
    // Map height ratio (0.4-1.0) to foliage position (0-1)
    const foliageHeightRatio = (heightRatio - 0.4) / 0.6;
    
    // Choose a pyramid based on height
    const pyramidIndex = Math.floor(foliageHeightRatio * this.numPyramids);
    const clampedPyramidIndex = Math.min(pyramidIndex, this.numPyramids - 1);
    
    // Calculate pyramid properties
    const maxPyramidRadius = this.trunkRadius * 2.5;
    const pyramidOverlap = 0.3;
    const pyramidHeight = this.foliageHeight * 0.7 / (this.numPyramids * (1 - pyramidOverlap));
    const sizeRatio = 1 - (clampedPyramidIndex / this.numPyramids) * 0.6;
    const pyramidRadius = maxPyramidRadius * sizeRatio;
    
    // Calculate position on pyramid
    const pyramidHeightRatio = Math.random() * 0.8; // Height position on pyramid (0-0.8)
    const yPos = this.trunkHeight + (clampedPyramidIndex * pyramidHeight * (1 - pyramidOverlap)) + 
                 pyramidHeightRatio * pyramidHeight;
    
    // Position around the pyramid
    const angleAround = Math.random() * 2 * Math.PI;
    const slopeRadius = pyramidRadius * (1 - pyramidHeightRatio); // Radius decreases as we go up
    
    // Calculate position
    const xPos = Math.cos(angleAround) * slopeRadius;
    const zPos = Math.sin(angleAround) * slopeRadius;
    
    // Calculate normal vector for pyramid face
    // For a cone/pyramid, the normal has both outward and upward components
    const slopeAngle = Math.atan2(pyramidRadius, pyramidHeight);
    const normalOutwardMagnitude = Math.sin(slopeAngle);
    const normalUpwardMagnitude = Math.cos(slopeAngle);
    
    const normalX = Math.cos(angleAround) * normalOutwardMagnitude;
    const normalZ = Math.sin(angleAround) * normalOutwardMagnitude;
    const normalY = normalUpwardMagnitude;
    
    // Fire scale based on position - smaller at higher positions
    const scale = 0.25 + (1 - pyramidHeightRatio) * 0.15;
    
    this.fireInstances.push({
      xOffset: xPos,
      yOffset: yPos,
      zOffset: zPos,
      scale: scale,
      normalX: normalX,
      normalY: normalY,
      normalZ: normalZ,
      onTrunk: false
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
    
    // Display fire instances aligned with surface normals
    // Display fire instances aligned with surface normals
    if (this.isOnFire) {
      for (const fire of this.fireInstances) {
          this.scene.pushMatrix();
          
          // First apply the tree's transformations (including inclination)
          if (this.axis === 'X') {
              this.scene.rotate(this.angle, 1, 0, 0);
          } else if (this.axis === 'Z') {
              this.scene.rotate(this.angle, 0, 0, 1);
          }
          
          // Then apply the fire's position relative to the tree
          this.scene.translate(fire.xOffset, fire.yOffset + 8, fire.zOffset);
          
          // Align fire with the normal vector
          const defaultDirection = [0, 0, 1]; // Z-axis is default direction
          const normal = [fire.normalX, fire.normalY, fire.normalZ];
          
          // Normalize the normal vector
          const normalLength = Math.sqrt(normal[0]*normal[0] + normal[1]*normal[1] + normal[2]*normal[2]);
          const normalizedNormal = [normal[0]/normalLength, normal[1]/normalLength, normal[2]/normalLength];
          
          // Calculate rotation axis (cross product of default and normal)
          const rotAxisX = defaultDirection[1] * normalizedNormal[2] - defaultDirection[2] * normalizedNormal[1];
          const rotAxisY = defaultDirection[2] * normalizedNormal[0] - defaultDirection[0] * normalizedNormal[2];
          const rotAxisZ = defaultDirection[0] * normalizedNormal[1] - defaultDirection[1] * normalizedNormal[0];
          
          // Calculate rotation angle (dot product)
          const dotProduct = defaultDirection[0] * normalizedNormal[0] + 
                           defaultDirection[1] * normalizedNormal[1] + 
                           defaultDirection[2] * normalizedNormal[2];
          const angle = Math.acos(dotProduct);
          
          // Special case - if vectors are parallel or almost parallel
          const axisLength = Math.sqrt(rotAxisX*rotAxisX + rotAxisY*rotAxisY + rotAxisZ*rotAxisZ);
          if (axisLength < 0.001) {
              if (normalizedNormal[2] < 0) {
                  this.scene.rotate(Math.PI, 0, 1, 0);
              }
          } else {
              this.scene.rotate(angle, rotAxisX, rotAxisY, rotAxisZ);
          }
          
          // Flip the triangle so the textured side is visible
          this.scene.rotate(Math.PI, 0, 1, 0);
          
          // Scale the fire
          this.scene.scale(fire.scale, fire.scale, fire.scale);
          
          // Display the fire
          this.fireObject.display();
          this.scene.popMatrix();
      }
  }
    
    this.scene.popMatrix();
  }
  
  // Update method for animations
  update(t) {
    this.time = t;
    
    if (this.isOnFire && this.fireObject.update) {
      this.fireObject.update(t);
    }
  }
}