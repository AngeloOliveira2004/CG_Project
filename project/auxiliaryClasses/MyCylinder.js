import { CGFobject } from "../../lib/CGF.js";

export class MyCylinder extends CGFobject {
  constructor(scene, slices, stacks, height = 0.6, hasTop = true, hasBottom = true) {
    super(scene);
    this.slices = slices;
    this.stacks = stacks;
    this.height = height;
    this.hasTop = hasTop;
    this.hasBottom = hasBottom;
    this.initBuffers();
  }
  
  initBuffers() {
    this.vertices = [];
    this.indices = [];
    this.normals = [];
    this.texCoords = [];
    
    let ang = (2 * Math.PI) / this.slices; // Angle per slice
    
    // Create vertices, normals and texture coordinates for the side
    for (let i = 0; i <= this.slices; i++) {
      let theta = i * ang;
      let x = Math.cos(theta);
      let z = Math.sin(theta);
      
      for (let j = 0; j <= this.stacks; j++) {
        let y = (j / this.stacks) * this.height;
        
        this.vertices.push(x, y, z);
        this.normals.push(x, 0, z);
        
        // Texture coordinates - s wraps around, t goes from bottom to top
        let s = i / this.slices;
        let t = 1 - (j / this.stacks); // Flip t so texture is right-side up
        this.texCoords.push(s, t);
      }
    }
    
    // Create indices for the side faces
    for (let i = 0; i < this.slices; i++) {
      for (let j = 0; j < this.stacks; j++) {
        let verticesPerStack = this.stacks + 1;
        let a = i * verticesPerStack + j;
        let b = a + 1;
        let c = (i + 1) * verticesPerStack + j;
        let d = c + 1;
        
        this.indices.push(c, a, b);
        this.indices.push(d, c, b);
      }
    }
    
    // Create top cap
    if(this.hasTop) {
      let topCenterIndex = this.vertices.length / 3;
      this.vertices.push(0, this.height, 0);
      this.normals.push(0, 1, 0);
      this.texCoords.push(0.5, 0.5);
      
      // Create vertices around top rim
      let topRimStart = this.vertices.length / 3;
      for (let i = 0; i <= this.slices; i++) {
        let theta = i * ang;
        let x = Math.cos(theta);
        let z = Math.sin(theta);

        this.vertices.push(x, this.height, z);
        this.normals.push(0, 1, 0);

        // Texture coordinates for top rim - map to a circle
        let s = 0.5 + 0.5 * Math.cos(theta);
        let t = 0.5 + 0.5 * Math.sin(theta);
        this.texCoords.push(s, t);
      }

      // Create indices for top cap
      for (let i = 0; i < this.slices; i++) {
        this.indices.push(
          topCenterIndex,
          topRimStart + i + 1,
          topRimStart + i
        );
      }
    }

    if(this.hasBottom){
      // Create bottom cap
      let bottomCenterIndex = this.vertices.length / 3;
      this.vertices.push(0, 0, 0);
      this.normals.push(0, -1, 0);
      this.texCoords.push(0.5, 0.5);
      
      // Create vertices around bottom rim
      let bottomRimStart = this.vertices.length / 3;
      for (let i = 0; i <= this.slices; i++) {
        let theta = i * ang;
        let x = Math.cos(theta);
        let z = Math.sin(theta);

        this.vertices.push(x, 0, z);
        this.normals.push(0, -1, 0);

        // Texture coordinates for bottom rim - map to a circle
        let s = 0.5 + 0.5 * Math.cos(theta);
        let t = 0.5 + 0.5 * Math.sin(theta);
        this.texCoords.push(s, t);
      }

      // Create indices for bottom cap (note winding order is reversed)
      for (let i = 0; i < this.slices; i++) {
        this.indices.push(
          bottomCenterIndex,
          bottomRimStart + i,
          bottomRimStart + i + 1
        );
      }

    }
    
    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }
}