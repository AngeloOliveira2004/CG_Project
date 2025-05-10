import { CGFobject , CGFshader } from "../../lib/CGF.js";
import { MyTriangle } from '../auxiliaryClasses/MyTriangle.js';

export class MyFire extends CGFobject {
    constructor(scene, textures) {
      super(scene);
      this.triangle = new MyTriangle(scene);
      this.textures = textures; // Array of fire materials
      this.i = Math.random();
      this.shader = new CGFshader(this.scene.gl, "shaders/fireAnimation.vert", "shaders/fireAnimation.frag");
      
    }
    
    display() {


      
      this.textures[0].apply();

      this.triangle.display();


		  //this.scene.setActiveShader(this.shader);

      //this.scene.setActiveShader(this.scene.defaultShader);

    
    }
  }