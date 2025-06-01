import { CGFobject } from "../../lib/CGF.js";

export class MyFire extends CGFobject {
  constructor(scene, textures) {
    super(scene);
    this.scene = scene;
    this.textures = textures;
    this.initBuffers();
  }

  initBuffers() {
    if (MyFire.sharedBuffers) {
      this.vertices = MyFire.sharedBuffers.vertices;
      this.indices = MyFire.sharedBuffers.indices;
      this.normals = MyFire.sharedBuffers.normals;
      this.texCoords = MyFire.sharedBuffers.texCoords;
      this.primitiveType = this.scene.gl.TRIANGLES;
      this.initGLBuffers();
      return;
    }

    // Inverted triangle
    this.vertices = [
      0.0, 1, 0.0,    // top
      -0.5, 0.0, 0.0,   // bottom left
      0.5, 0.0, 0.0     // bottom right
    ];

    this.indices = [
      0, 1, 2,
      1, 0, 2
    ];

    this.normals = [
      0, 0, 1,
      0, 0, 1,
      0, 0, 1
    ];

    this.texCoords = [
      0.5, 0.0,  // top
      0.0, 1.0,  // bottom left
      1.0, 1.0   // bottom right
    ];

    MyFire.sharedBuffers = {
      vertices: this.vertices,
      indices: this.indices,
      normals: this.normals,
      texCoords: this.texCoords
    };

    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }

  display() {
    super.display();
  }
}
