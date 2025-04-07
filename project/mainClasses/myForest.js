import { CGFobject } from "../../lib/CGF.js";
import { MyTree } from "./MyTree.js";

export class MyForest extends CGFobject {
  constructor(scene, rows = 5, cols = 4, areaWidth = 20, areaDepth = 20) {
    super(scene);
    this.rows = rows;
    this.cols = cols;
    this.areaWidth = areaWidth;
    this.areaDepth = areaDepth;

    this.trees = [];

    this.generateForest();
  }

  generateForest() {
    this.trees = [];
  
    const xStep = this.areaWidth / (this.cols - 1);
    const zStep = this.areaDepth / (this.rows - 1);
  
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        // Base grid-aligned position
        const baseX = -this.areaWidth / 2 + col * xStep;
        const baseZ = -this.areaDepth / 2 + row * zStep;
  
        // Small offset for randomness, max 20% of step
        const offsetX = (Math.random() - 0.5) * xStep * 0.4;
        const offsetZ = (Math.random() - 0.5) * zStep * 0.4;
  
        const x = baseX + offsetX;
        const z = baseZ + offsetZ;
  
        // Random parameters
        const height = 6 + Math.random() * 6;
        const trunkRadius = 0.3 + Math.random() * 0.3;
        const angle = Math.random() * 15;
        const axis = Math.random() > 0.5 ? 'X' : 'Z';
        const foliageGreen = 0.4 + Math.random() * 0.2;
        const foliageColor = [0, foliageGreen, 0];
  
        const tree = new MyTree(this.scene, {
          height,
          trunkRadius,
          angle,
          axis,
          foliageColor
        });
  
        this.trees.push({ tree, x, z });
      }
    }
  }
  

  display() {
    for (const { tree, x, z } of this.trees) {
      this.scene.pushMatrix();
      this.scene.translate(x, 0, z);
      tree.display();
      this.scene.popMatrix();
    }
  }
}
