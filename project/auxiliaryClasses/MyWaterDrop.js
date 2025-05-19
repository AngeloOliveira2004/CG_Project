import { CGFobject , CGFappearance, CGFtexture} from "../../lib/CGF.js";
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

        this.waterAppearance = new CGFappearance(scene);
        this.waterTexture = new CGFtexture(scene, "textures/lakeTexture/waterTex.jpg");
        this.waterAppearance.setTexture(this.waterTexture);
        this.waterAppearance.setTextureWrap('REPEAT', 'REPEAT');
    }

    reset(x, y, z) {
        this.x = x;
        this.y = y;
        this.z = z;
        this.state = "FALLING";
        this.scaleY = 1;
    }

    update(dt) {
        if (this.state === "FALLING") {
            this.y -= dt * 30; // With 30 being a acceleration for gravity
            if (this.y <= this.scene.getAbsoluteGroundY()) {
                this.y = this.scene.getAbsoluteGroundY();
                this.state = "SQUASHING";
            }
        } else if (this.state === "SQUASHING") {
            this.scaleY -= dt * 5;
            if (this.scaleY <= 0.1) {
                this.state = "INACTIVE";
                this.scene.forest.extinguishAllFires();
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
            this.scene.scale(30, 1, 30); // Flattened
        } else {
            this.scene.scale(5, 4, 5); // Normal drop
        }

        this.waterAppearance.apply();
        this.cylinder.display();

        this.scene.popMatrix();
    }
}
