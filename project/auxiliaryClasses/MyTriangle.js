import { CGFobject } from "../../lib/CGF.js";
/**
 * MyTriangle
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyTriangle extends CGFobject {
  constructor(scene) {
    super(scene);
    this.initBuffers();
  }
  
  initBuffers() {
    // Define vertices for both front and back faces
    this.vertices = [
      // Front face vertices
      -1, -1, 0, //0
      -1, 1, 0,  //1
      1, -1, 0,  //2
      
      // Back face vertices (same positions as front)
      -1, -1, 0, //3
      -1, 1, 0,  //4
      1, -1, 0,  //5
    ];
    
    // Define indices for both faces
    this.indices = [
      // Front face (counter-clockwise)
      0, 1, 2,
      
      // Back face (clockwise to face outward)
      5, 4, 3
    ];
    
    // Define normals for proper lighting
    this.normals = [
      // Front face normals (pointing out)
      0, 0, 1,
      0, 0, 1,
      0, 0, 1,
      
      // Back face normals (pointing out the back)
      0, 0, -1,
      0, 0, -1,
      0, 0, -1
    ];
    
    // Define texture coordinates for both faces
    this.texCoords = [
      // Front face
      0, 1, // texCoord for vertex 0
      0, 0, // texCoord for vertex 1
      1, 1, // texCoord for vertex 2
      
      // Back face - same texture coordinates to match front
      0, 1, // texCoord for vertex 3
      0, 0, // texCoord for vertex 4
      1, 1  // texCoord for vertex 5
    ];
    
    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }
  
  setVertices(v0, v1, v2) {
    this.vertices = [
      // Front face
      v0[0], v0[1], v0[2],
      v1[0], v1[1], v1[2],
      v2[0], v2[1], v2[2],
      
      // Back face (same positions)
      v0[0], v0[1], v0[2],
      v1[0], v1[1], v1[2],
      v2[0], v2[1], v2[2]
    ];
    
    // Update buffers
    this.initGLBuffers();
  }
}