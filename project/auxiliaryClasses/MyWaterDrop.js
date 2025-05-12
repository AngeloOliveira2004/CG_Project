import { CGFobject } from "../../lib/CGF.js";
import { MyCylinder } from "../auxiliaryClasses/MyCylinder.js";

export class MyWaterDrop extends CGFobject {
    constructor(scene) {
        super(scene);
        this.scene = scene;
        this.cylinder = new MyCylinder(scene, 10, 10, 1.8, true, true);
        this.state = "INACTIVE";
        this.x = 0;
        this.y = 0;
        this.z = 0;
        this.scaleY = 1;
        this.gravity = 30;
    }

    reset(x, y, z) {
        this.x = x;
        this.y = y;
        this.z = z;
        this.state = "FALLING";
        this.scaleY = 1;
    }

    update(dt) {
        console.log(this.y);
        if (this.state === "FALLING") {
            this.y -= dt * this.gravity;
            if (this.y <= this.scene.getAbsoluteGroundY()) {
                this.y = this.scene.getAbsoluteGroundY();
                this.state = "SQUASHING";
            }
        } else if (this.state === "SQUASHING") {
            this.scaleY -= dt * 5;
            if (this.scaleY <= 0.1) {
                this.state = "INACTIVE";
            }
        }
    }

    isFinished() {
        return this.state === "INACTIVE";
    }

    display() {
        if (this.state === "INACTIVE") return;

        this.scene.pushMatrix();
        this.scene.translate(this.x, this.y, this.z);

        if (this.state === "SQUASHING") {
            this.scene.scale(20, 1, 20); // Flattened
        } else {
            this.scene.scale(5, 4, 5); // Normal drop
        }

        // Optional: nice water color
        this.scene.setDefaultAppearance();
        this.scene.setAmbient(0.2, 0.4, 1.0, 1.0);
        this.scene.setDiffuse(0.2, 0.4, 1.0, 1.0);
        this.cylinder.display();

        this.scene.popMatrix();
    }
}
