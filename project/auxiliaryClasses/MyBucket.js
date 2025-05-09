import { CGFobject, CGFappearance, CGFtexture } from "../../lib/CGF.js";
import { MyCylinder } from "../auxiliaryClasses/MyCylinder.js";

export class MyBucket extends CGFobject {
  constructor(scene) {
    super(scene);
    this.scene = scene;
    
    this.filled = false; // Flag to indicate if the bucket is filled , may be used later to fill the bucket with water

    // Create hollow bucket with no top but has bottom
    this.bucket = new MyCylinder(scene, 20, 20, 2, false, true);

    this.water = new MyCylinder(scene, 10, 10, 1.8); // Don't know why halving the values leads to good results but kept it anyways

    this.waterAppearance = new CGFappearance(scene);
    this.waterTexture = new CGFtexture(scene, "textures/lakeTexture/waterTex.jpg");
    this.waterAppearance.setTexture(this.waterTexture);
    this.waterAppearance.setTextureWrap('REPEAT', 'REPEAT');
  }

  display() {
    this.scene.pushMatrix();

    // Show the bucket , made it this way so we can also see the inside of the bucket
    this.scene.gl.disable(this.scene.gl.CULL_FACE);
    this.bucket.display();
    this.scene.gl.enable(this.scene.gl.CULL_FACE);

    // Show water if it is filled , after reaching the lake
    if (this.filled) {
      this.scene.pushMatrix();
      this.scene.translate(0, 0.1, 0); // Small offset so we don't have problems with z-buffer algo
      this.waterAppearance.apply();
      this.water.display();
      this.scene.popMatrix();
    }

    this.scene.popMatrix();
  }

  isEmpty() {
    return !this.filled;
  }

  fill(){
    this.filled = true;
  }

  empty() {
    this.filled = false;
  }
  
}
