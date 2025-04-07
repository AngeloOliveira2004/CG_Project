import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { MyUnitCube } from './MyUnitCube.js';

export class MyBuilding extends CGFobject {
    constructor(scene, width, floors, windowsPerFloor, windowTexture, buildingColor) {
        super(scene);
        this.unitCube = new MyUnitCube(scene);
        this.width = width;
        this.floors = floors;
        this.windowsPerFloor = windowsPerFloor;
        this.windowTexture = windowTexture;
        this.buildingColor = buildingColor;

        // Appearance for the building color
        this.buildingAppearance = new CGFappearance(scene);
        this.buildingAppearance.setAmbient(...buildingColor);
        this.buildingAppearance.setDiffuse(...buildingColor);
        this.buildingAppearance.setSpecular(0.1, 0.1, 0.1, 1);
        this.buildingAppearance.setShininess(10);
    }

    display() {
        const moduleWidth = this.width / 3;

        // Left module
        this.scene.pushMatrix();
        this.scene.translate(-moduleWidth, this.floors / 2, -0.5);
        this.scene.scale(moduleWidth, this.floors, 4);
        this.buildingAppearance.apply();
        this.unitCube.display();
        this.scene.popMatrix();

        // Center module (full height)
        this.scene.pushMatrix();
        this.scene.translate(0, this.floors / 2, 0);
        this.scene.scale(moduleWidth, this.floors + 2, 5);
        this.buildingAppearance.apply();
        this.unitCube.display();
        this.scene.popMatrix();

        // Right module
        this.scene.pushMatrix();
        this.scene.translate(moduleWidth, this.floors / 2, -0.5);
        this.scene.scale(moduleWidth, this.floors, 4);
        this.buildingAppearance.apply();
        this.unitCube.display();
        this.scene.popMatrix();
    }
}