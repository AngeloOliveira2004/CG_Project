import { CGFobject , CGFappearance} from "../../lib/CGF.js";
import { MyUnitCube } from "../auxiliaryClasses/MyUnitCube.js";

export class MyHeliportLight extends CGFobject {
    constructor(scene) {
        super(scene);
        this.baseColor = [1.0, 1.0, 0.0, 1.0];
        this.geometry = new MyUnitCube(scene, this.baseColor, false); // Added false to not use a material
        this.material = new CGFappearance(scene);                     // this was causing an issue by overwriting previous material
        this.material.setAmbient(0.1, 0.1, 0.1, 1);
        this.material.setSpecular(0, 0, 0, 1);
        this.material.setShininess(10);
    }

    display() {
        this.geometry.display();
    }
    
}


