import { CGFobject } from "../../lib/CGF.js";
import { MyTriangle } from '../auxiliaryClasses/MyTriangle.js';

export class MyFire extends CGFobject {
    constructor(scene, textures) {
      super(scene);
      this.triangle = new MyTriangle(scene);
      this.textures = textures; // Array of fire materials
      this.i = Math.random();
    }
    
    display() {
      this.textures[0].apply();
      
      this.triangle.display();
    }
  }