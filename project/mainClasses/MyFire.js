import { CGFobject } from "../../lib/CGF.js";
import { MyTriangle } from '../auxiliaryClasses/MyTriangle.js';

export class MyFire extends CGFobject {
    constructor(scene, textures) {
      super(scene);
      this.triangle = new MyTriangle(scene);
      this.textures = textures; // Array of fire materials
    }
    
    display() {
      const i = Math.random();

        if(i < 0.5){
            this.textures[0].apply();
        }else{
            this.textures[1].apply();
        }

      this.triangle.display();
    }
  }