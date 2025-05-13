import { CGFobject } from "../../lib/CGF.js";
import { MyTree } from "./MyTree.js";

export class MyForest extends CGFobject {
  constructor(scene, 
    rows ,
    cols ,
    width ,  // Total width of forest area
    depth ,  // Total depth of forest area
    minHeight ,
    maxHeight ,
    minRadius ,
    maxRadius ,
    positionVariance , // Increased for more natural distribution
    angleVariance ,     // Maximum tree inclination in degrees
    foliageColors ,
    treeDensityFactor ,  // Add more trees than the base grid (1.5x as many)
    foliageMaterial,
    trunkMaterial,
    fireTextures,
    fireShader,
    sharedFire,
  ) {
    super(scene);
    
    this.rows = rows;
    this.cols = cols;
    this.width = width;
    this.depth = depth;
    this.trees = [];
    
    // Calculate cell dimensions
    this.cellWidth = width / (cols * Math.sqrt(treeDensityFactor));
    this.cellDepth = depth / (rows * Math.sqrt(treeDensityFactor));
    
    // Calculate actual number of trees based on density factor
    this.actualRows = Math.floor(rows * Math.sqrt(treeDensityFactor));
    this.actualCols = Math.floor(cols * Math.sqrt(treeDensityFactor));

    this.foliageMaterial = foliageMaterial;
    this.trunkMaterial = trunkMaterial;

    this.fireTextures = fireTextures;

    this.fireShader = fireShader;
    
    this.sharedFire = sharedFire;

    this.initTrees(minHeight, maxHeight, minRadius, maxRadius, positionVariance, angleVariance, foliageColors);
  }
  
  initTrees(minHeight, maxHeight, minRadius, maxRadius, positionVariance, angleVariance, foliageColors) {
    // Create trees with random parameters
    for (let row = 0; row < this.actualRows; row++) {
      for (let col = 0; col < this.actualCols; col++) {
        // Base position (center of the cell)
        const baseX = (col + 0.5) * this.cellWidth - this.width/2;
        const baseZ = (row + 0.5) * this.cellDepth - this.depth/2;
        
        // Add random offset within the cell
        const offsetX = (Math.random() * 2 - 1) * positionVariance * this.cellWidth/2;
        const offsetZ = (Math.random() * 2 - 1) * positionVariance * this.cellDepth/2;
        
        const x = baseX + offsetX;
        const z = baseZ + offsetZ;
        
        // Skip some trees randomly to create clearings and paths
        if (Math.random() < 0.1) continue;
        
        // Generate random parameters for the tree
        const height = minHeight + Math.random() * (maxHeight - minHeight);
        const trunkRadius = minRadius + Math.random() * (maxRadius - minRadius);
        const angle = Math.random() * angleVariance * 2 - angleVariance; // Random angle between -variance and +variance
        const axis = Math.random() > 0.5 ? 'X' : 'Z'; // Randomly choose inclination axis
        
        // Choose a random foliage color from the available options
        const foliageColor = foliageColors[Math.floor(Math.random() * foliageColors.length)];
      
        // Create the tree
        const tree = new MyTree(this.scene, {
          angle: angle,
          axis: axis,
          trunkRadius: trunkRadius,
          height: height,
          foliageColor: foliageColor,
          foliageMaterial: this.foliageMaterial,
          trunkMaterial: this.trunkMaterial,
          fireTextures : this.fireTextures
        });
        
        // Store the tree with its position
        this.trees.push({
          tree: tree,
          x: x,
          z: z
        });
      }
    }
  }
 
  extinguishAllFires() {
    for (const tree of this.trees) {
      if (tree.tree.isBurning()) {
        tree.tree.extinguish();
      }
    }
  }

  isBurning(){
    for (const tree of this.trees) {
      if (tree.tree.isBurning()) {
        return true;
      }
    }
    return false;
  }

  displayFires(t) {
    const shader = this.fireShader;
    const fireObject = this.sharedFire;
  
    // Set shader once
    this.scene.setActiveShader(shader);
  
    const currentTime = t / 1000.0;
  
    for (const { tree, x, z } of this.trees) {
      if (!tree.isBurning()) continue;
  
      const fireInstances = tree.getFireInstances();
  
      this.scene.pushMatrix();
      this.scene.translate(x, 0, z);

      if (tree.axis === 'X') {
        this.scene.rotate(tree.angle, 1, 0, 0);
      } else if (tree.axis === 'Z') {
        this.scene.rotate(tree.angle, 0, 0, 1);
      }      
  
      for (const fireInstance of fireInstances) {
        this.scene.pushMatrix();
  
        // Animation offsets
        const timeScale = fireInstance.animSpeed;
        const xAnim = Math.sin(currentTime * 2.0 * timeScale + fireInstance.animPhase) * 0.08;
        const yAnim = Math.sin(currentTime * 1.5 * timeScale + fireInstance.animPhase * 1.5) * 0.12;
        const zAnim = Math.cos(currentTime * 1.8 * timeScale + fireInstance.animPhase * 0.7) * 0.06;
  
        // Adjust Y offset if it's above certain height (copied logic)
        let yOffset = fireInstance.yOffset;
        if (yOffset - 5 > 0) {
          yOffset -= 3.5;
        }
  
        this.scene.translate(
          fireInstance.xOffset + xAnim,
          yOffset + yAnim,
          fireInstance.zOffset + zAnim
        );
  
        // Rotation flickering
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
  
        // Scaling / pulse
        const scaleBase = fireInstance.scale || 1.5;
        const scalePulse = 1.0 + Math.sin(currentTime * 2.2 * timeScale + fireInstance.animPhase) * 0.1;
        this.scene.scale(
          scaleBase * scalePulse,
          scaleBase * (1.0 + Math.abs(scalePulse - 1.0) * 0.5),
          scaleBase * scalePulse
        );
  
        // Apply material and render shared geometry
        const material = this.fireTextures[fireInstance.textureIndex];
        fireObject.display(material);
  
        this.scene.popMatrix();
      }
  
      this.scene.popMatrix();
    }
  
    // Restore default shader
    this.scene.setActiveShader(this.scene.defaultShader);
  }   
  
  
  display() {
    // Draw each tree at its position
    for (const treeObj of this.trees) {
      this.scene.pushMatrix();
      
      // Position the tree
      this.scene.translate(treeObj.x, 0, treeObj.z);
      
      // Display the tree
      treeObj.tree.display();
      
      this.scene.popMatrix();
    }
  }

  setFire() {
    for (const tree of this.trees) {
      if (!tree.tree.isBurning()) {
        tree.tree.setFire();
      }
    }
  }
}