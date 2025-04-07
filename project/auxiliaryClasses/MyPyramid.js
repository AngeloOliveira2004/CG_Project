import { CGFobject } from "../../lib/CGF.js";

export class MyPyramid extends CGFobject {
  constructor(scene, slices, stacks) {
    super(scene);
    this.slices = slices;
    this.stacks = stacks;
    this.initBuffers();
  }
  
  initBuffers() {
    this.vertices = [];
    this.indices = [];
    this.normals = [];
    this.texCoords = [];
    
    // Angle for each slice
    var ang = 0;
    var alphaAng = 2 * Math.PI / this.slices;
    
    // Generate lateral faces
    for(var i = 0; i < this.slices; i++) {
      // Calculate points for each slice
      var sa = Math.sin(ang);
      var saa = Math.sin(ang + alphaAng);
      var ca = Math.cos(ang);
      var caa = Math.cos(ang + alphaAng);
      
      // Vertices for lateral triangle
      this.vertices.push(0, 1, 0);                // Top vertex
      this.vertices.push(ca, 0, -sa);            // Bottom left vertex
      this.vertices.push(caa, 0, -saa);          // Bottom right vertex
      
      // Calculate normal for the face
      var normal = [
        saa - sa,
        ca * saa - sa * caa,
        caa - ca
      ];
      
      // Normalize the normal vector
      var nsize = Math.sqrt(
        normal[0] * normal[0] +
        normal[1] * normal[1] +
        normal[2] * normal[2]
      );
      
      normal[0] /= nsize;
      normal[1] /= nsize;
      normal[2] /= nsize;
      
      // Assign normals to vertices
      this.normals.push(...normal);
      this.normals.push(...normal);
      this.normals.push(...normal);
      
      // Texture coordinates for the lateral face
      // Top vertex
      this.texCoords.push(0.5, 1);
      // Bottom left vertex
      this.texCoords.push(i / this.slices, 0);
      // Bottom right vertex
      this.texCoords.push((i + 1) / this.slices, 0);
      
      // Indices for the lateral face
      this.indices.push(3*i, (3*i+1), (3*i+2));
      
      ang += alphaAng;
    }
    
    // Add base (bottom face)
    // First, add the center vertex
    var baseCenter = this.vertices.length / 3;
    this.vertices.push(0, 0, 0);
    this.normals.push(0, -1, 0); // Base normal points down
    this.texCoords.push(0.5, 0.5); // Center of base
    
    // Add vertices for the base perimeter
    var baseStart = this.vertices.length / 3;
    for(var i = 0; i < this.slices; i++) {
      var angle = i * alphaAng;
      var x = Math.cos(angle);
      var z = -Math.sin(angle);
      
      this.vertices.push(x, 0, z);
      this.normals.push(0, -1, 0); // Base normal points down
      
      // Texture coordinates for base perimeter
      // Map the perimeter vertices to a circle in texture space
      this.texCoords.push(0.5 + 0.5 * Math.cos(angle), 0.5 + 0.5 * Math.sin(angle));
    }
    
    // Connect the base triangles
    for(var i = 0; i < this.slices; i++) {
      var nextIndex = (i + 1) % this.slices;
      this.indices.push(
        baseCenter,
        baseStart + nextIndex,
        baseStart + i
      );
    }
    
    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }
  
  updateBuffers(complexity) {
    this.slices = 3 + Math.round(9 * complexity); // complexity varies 0-1, so slices varies 3-12
    // reinitialize buffers
    this.initBuffers();
    this.initNormalVizBuffers();
  }
}