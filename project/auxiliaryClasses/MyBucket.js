import { CGFobject, CGFappearance } from "../../lib/CGF.js";
import { MyCylinder } from "../auxiliaryClasses/MyCylinder.js";

export class MyBucket extends CGFobject {
  constructor(scene) {
    super(scene);
    this.scene = scene;
    
    this.filled = false; // Flag to indicate if the bucket is filled , may be used later to fill the bucket with water

    // Create hollow bucket with no top but has bottom
    this.bucket = new MyCylinder(scene, 20, 20, 2, false, true);
  }

  display() {
    // This makes sure the inside part of the bucket is visible
    this.scene.gl.disable(this.scene.gl.CULL_FACE);
    this.bucket.display();
    this.scene.gl.enable(this.scene.gl.CULL_FACE);
  }
}
