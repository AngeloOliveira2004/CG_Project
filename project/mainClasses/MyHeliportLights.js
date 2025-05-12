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

    update(time) {
        const intensity = 0.5 + 0.5 * Math.sin(time / 100); // Using sin as sinusoidal function , best to ask later if correct approach

        this.material.setEmission(
            this.baseColor[0] * intensity,
            this.baseColor[1] * intensity,
            this.baseColor[2] * intensity,
            1.0
        );
        this.material.setDiffuse(
            this.baseColor[0] * intensity,
            this.baseColor[1] * intensity,
            this.baseColor[2] * intensity,
            1.0
        );
    }

    display() {
        this.material.apply();
        this.geometry.display();
    }

    reset() {
        this.material.setEmission(0.0, 0.0, 0.0, 1.0);
        this.material.setDiffuse(...this.baseColor);
    }
    
}


