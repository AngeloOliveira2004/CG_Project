// Modified MyFire class implementation for larger flames
import { CGFobject } from "../../lib/CGF.js";

export class MyFire extends CGFobject {
  constructor(scene, textures) {
    super(scene);
    this.scene = scene;
    this.textures = textures;
    this.initBuffers();
  }
  
  initBuffers() {
    // Create a larger flame using a triangular shape
    // We'll create multiple triangles for a more volumetric fire effect
    this.vertices = [
      // Main flame triangle (made taller)
      0.0, 0.0, 0.0,    // base center
      -0.6, 1.2, 0.0,   // top left (wider and taller)
      0.6, 1.2, 0.0,    // top right (wider and taller)
      
      // Additional triangles for 3D effect (rotated around y-axis)
      0.0, 0.0, 0.0,    // base center
      0.0, 1.2, -0.6,   // top back (taller and deeper)
      0.0, 1.2, 0.6,    // top front (taller and deeper)
      
      // Middle layer triangles (wider spread)
      0.0, 0.0, 0.0,    // base center
      -0.45, 0.8, -0.45, // middle left-back
      0.45, 0.8, -0.45,  // middle right-back
      
      0.0, 0.0, 0.0,    // base center
      -0.45, 0.8, 0.45,  // middle left-front
      0.45, 0.8, 0.45,   // middle right-front
      
      // Extra triangles for more volume
      0.0, 0.0, 0.0,    // base center
      -0.5, 0.9, 0.0,   // middle left
      0.0, 1.3, 0.0,    // top center (extra tall)
      
      0.0, 0.0, 0.0,    // base center
      0.5, 0.9, 0.0,    // middle right
      0.0, 1.3, 0.0     // top center (extra tall)
    ];
    
    this.indices = [
      0, 1, 2,    // front face
      3, 4, 5,    // side face
      6, 7, 8,    // back left face
      9, 10, 11,  // back right face
      12, 13, 14, // extra triangle 1
      15, 16, 17  // extra triangle 2
    ];
    
    // Normals (not critical for fire effect, but needed for shader)
    this.normals = [];
    for (let i = 0; i < this.vertices.length / 3; i++) {
      this.normals.push(0, 1, 0); // Simple upward normal
    }
    
    // Texture coordinates - map full texture to each triangle
    this.texCoords = [];
    // Repeat for each triangle
    for (let i = 0; i < 6; i++) {
      this.texCoords.push(
        0.5, 1.0,  // bottom center
        0.0, 0.0,  // top left
        1.0, 0.0   // top right
      );
    }
    
    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }
  
  // Method to update fire animation properties (can be called from Scene's update method)
  updateAnimation(time) {
    // All animation is handled in the shader, nothing to do here
    // This method could be used to change fire properties over time if needed
  }
  
  // Main display method
  display(material) {
    if (material) {
      material.apply();
    }
    super.display();
  }
}