import { CGFobject, CGFappearance, CGFtexture } from "../../lib/CGF.js";
import { MyCylinder } from "../auxiliaryClasses/MyCylinder.js";

/**
 * MyLake
 * Represents a cylindrical lake without a top, like a bucket.
 */
export class MyLake extends CGFobject {
    constructor(scene, height = 3, radius = 20) {
        super(scene);

        this.height = height;
        this.radius = radius;

        // Cylinder for the walls
        this.wall = new MyCylinder(scene, radius, radius, height, false, true);

        // Circle for the bottom
        this.water = new MyCylinder(scene, radius/2, radius/2, height/2, true, false);

        // Appearance for the lake walls
        this.wallAppearance = new CGFappearance(scene);
        this.wallTexture = new CGFtexture(scene, "textures/lakeTexture/lakeWall.jpg");
        this.wallAppearance.setTexture(this.wallTexture);
        this.wallAppearance.setTextureWrap('REPEAT', 'REPEAT');

        // Appearance for water, flat circle with the texture used in tp5
        this.waterAppearance = new CGFappearance(scene);
        this.waterTexture = new CGFtexture(scene, "textures/lakeTexture/waterTex.jpg");
        this.waterAppearance.setTexture(this.waterTexture);
        this.waterAppearance.setTextureWrap('REPEAT', 'REPEAT');
    }

    display() {
        this.scene.pushMatrix();
        this.scene.scale(this.scene.lakeRadius, 2, this.scene.lakeRadius);

        this.scene.pushMatrix();
        this.wallAppearance.apply();
        this.scene.gl.disable(this.scene.gl.CULL_FACE);
        this.wall.display();
        this.scene.gl.enable(this.scene.gl.CULL_FACE);
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.waterAppearance.apply();
        this.water.display();
        this.scene.popMatrix();

        this.scene.popMatrix();

    }
}
