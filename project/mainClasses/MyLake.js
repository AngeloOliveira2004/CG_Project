import { CGFobject, CGFappearance, CGFtexture } from '../../lib/CGF.js';

export class MyLake extends CGFobject {
  constructor(scene, radius = 5, waterMaterial) {
    super(scene);
    this.radius = radius;
    this.waterMaterial = waterMaterial;
    this.initBuffers();
  }

  initBuffers() {
    const slices = 40;
    this.vertices = [];
    this.indices = [];
    this.normals = [];
    this.texCoords = [];

    // Center vertex
    this.vertices.push(0, 0, 0);
    this.normals.push(0, 1, 0); // Normal pointing up
    this.texCoords.push(0.5, 0.5);

    // Create vertices around the circle
    for (let i = 0; i <= slices; i++) {
      const angle = 2 * Math.PI * i / slices;
      const x = Math.cos(angle) * this.radius;
      const z = Math.sin(angle) * this.radius;
      
      this.vertices.push(x, 0, z);
      this.normals.push(0, 1, 0);
      
      // Calculate texture coordinates
      const tx = 0.5 + (Math.cos(angle) * 0.5);
      const ty = 0.5 + (Math.sin(angle) * 0.5);
      this.texCoords.push(tx, ty);
    }

    // Create triangular faces in both directions (double-sided)
    for (let i = 1; i <= slices; i++) {
      // Front-facing triangles (visible from top)
      this.indices.push(0, i + 1, i);
      
      // Back-facing triangles (visible from bottom)
      this.indices.push(0, i, i + 1);
    }
    
    // Close the circle in both directions
    this.indices.push(0, 1, slices + 1);
    this.indices.push(0, slices + 1, 1);

    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }

  display() {
    // Before rendering, make sure back-face culling is disabled
    this.scene.gl.disable(this.scene.gl.CULL_FACE);
    
    this.waterMaterial.apply();
    super.display();
    
    // Restore the default state after rendering
    this.scene.gl.enable(this.scene.gl.CULL_FACE);
  }
}