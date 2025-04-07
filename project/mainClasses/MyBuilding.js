import { CGFobject, CGFappearance } from '../../lib/CGF.js';
import { MyUnitCube } from '../auxiliaryClasses/MyUnitCube.js';
import { MyWindow } from './MyWindow.js';

export class MyBuilding extends CGFobject {
    constructor(scene, width, floors, windowsPerFloor, windowTexture, buildingColor) {
        super(scene);
        this.unitCube = new MyUnitCube(scene);
        this.width = width;
        this.floors = floors;
        this.windowsPerFloor = windowsPerFloor;
        this.windowTexture = windowTexture;
        this.buildingColor = buildingColor;
        this.window = new MyWindow(scene, 0.8, 0.8, windowTexture);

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
        this.scene.translate(0, this.floors - 1, 0);
        this.scene.scale(moduleWidth, this.floors + 1, 5);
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

        for (let i = 0; i < this.floors; i++) {
            for (let j = 0; j < this.windowsPerFloor; j++) {
                this.scene.pushMatrix();
                const spacing = moduleWidth / (this.windowsPerFloor + 1);
                const x = -moduleWidth / 2 + spacing * (j + 1);
                const y = i + 0.5;
                const z = 2.51;
                this.scene.translate(x, y, z);
                this.window.display();
                this.scene.popMatrix();
            }
        }
        
    }
}