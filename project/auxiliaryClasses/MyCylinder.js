import { CGFobject } from "../../lib/CGF.js";
/**
 * MyCylinder
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyCylinder extends CGFobject {
  constructor(scene, slices, stacks , height = 0.6) {
    super(scene);
    this.slices = slices;
    this.stacks = stacks;
    this.height = height;
    this.initBuffers();
  }
  
  initBuffers() {
    this.vertices = [];
    this.indices = [];
    this.normals = [];
    
    let ang = (2 * Math.PI) / this.slices; // Angle per slice
    
    // Create vertices and normals
    for (let i = 0; i <= this.slices; i++) {
      let theta = i * ang;
      let x = Math.cos(theta);
      let z = Math.sin(theta);
      
      // For each slice, create vertices for all stacks
      for (let j = 0; j <= this.stacks; j++) {
        // y goes from 0 to height (bottom to top)
        let y = (j / this.stacks) * this.height;
        
        // Add vertex (x, y, z)
        this.vertices.push(x, y, z);
        
        // Normal is pointing outward from cylinder's central axis (radius vector)
        this.normals.push(x, 0, z); 
      }
    }
    
    // Create indices for each quad face
    for (let i = 0; i < this.slices; i++) {
      for (let j = 0; j < this.stacks; j++) {
        let verticesPerStack = this.stacks + 1;
        let a = i * verticesPerStack + j;
        let b = a + 1; // Next stack (same slice)
        let c = (i + 1) * verticesPerStack + j; // Next slice (same stack)
        let d = c + 1; // Next slice, next stack
        
        // Two triangles per face
        this.indices.push(a, c, b);
        this.indices.push(c, d, b);
      }
    }
    
    // Create top and bottom caps
    let topCenterIndex = this.vertices.length / 3;
    let bottomCenterIndex = topCenterIndex + 1;
    
    // Add center vertices for caps
    // Top center (y=height)
    this.vertices.push(0, this.height, 0);
    this.normals.push(0, 1, 0); // Normal points up
    
    // Bottom center (y=0)
    this.vertices.push(0, 0, 0);
    this.normals.push(0, -1, 0); // Normal points down
    
    // Create indices for top cap
    for (let i = 0; i < this.slices; i++) {
      let verticesPerStack = this.stacks + 1;
      let topVertex1 = i * verticesPerStack + this.stacks; // Top vertex of current slice
      let topVertex2 = ((i + 1) % this.slices) * verticesPerStack + this.stacks; // Top vertex of next slice
      this.indices.push(topCenterIndex, topVertex1, topVertex2);
    }
    
    // Create indices for bottom cap
    for (let i = 0; i < this.slices; i++) {
      let verticesPerStack = this.stacks + 1;
      let bottomVertex1 = i * verticesPerStack; // Bottom vertex of current slice
      let bottomVertex2 = ((i + 1) % this.slices) * verticesPerStack; // Bottom vertex of next slice
      this.indices.push(bottomCenterIndex, bottomVertex2, bottomVertex1);
    }
    
    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }
}