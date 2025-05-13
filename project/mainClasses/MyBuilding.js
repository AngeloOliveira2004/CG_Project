import { CGFobject, CGFappearance, CGFtexture, CGFshader} from '../../lib/CGF.js';
import { MyUnitCube } from '../auxiliaryClasses/MyUnitCube.js';
import { MyWindow } from './MyWindow.js';
import { MyHeliportLight } from './MyHeliportLights.js';

export class MyBuilding extends CGFobject {
    constructor(scene, width, floors, windowsPerFloor, windowTexture, doorTexture, signTexture, heliportTexture, buildingColor) {
        super(scene);
        this.unitCube = new MyUnitCube(scene, buildingColor);
        this.width = width;
        this.floors = floors;
        this.windowsPerFloor = windowsPerFloor;
        this.windowTexture = windowTexture;
        this.currentTexturePath = "textures/windowTextures/window1.jpg";
        this.buildingColor = buildingColor;
        this.window = new MyWindow(scene, 0.6, 0.6, windowTexture);
        this.door = new MyWindow(scene, 0.6, 0.6, doorTexture);
        this.sign = new MyWindow(scene, 1.5, 0.6, signTexture);
        this.heliport = new MyWindow(scene, 0.6, 0.6, heliportTexture);

        this.heliportState = "idle"; // or "up" / "down"
        this.lastSwitchTime = 0;
        this.textureBlinkInterval = 400;
        this.currentHeliportTexture = 0;

        this.mixFactor = 0.0;

        // Load all three textures
        this.heliportTextures = {
            H: heliportTexture, // original "H"
            UP: new CGFtexture(scene, 'textures/helicopterTexture/heliportUP.jpg'),
            DOWN: new CGFtexture(scene, 'textures/helicopterTexture/heliportDOWN.jpg')
        };

        this.heliportLights = [
            new MyHeliportLight(scene),
            new MyHeliportLight(scene),
            new MyHeliportLight(scene),
            new MyHeliportLight(scene),
        ];
        
        // Appearance for the building color
        this.buildingAppearance = new CGFappearance(scene);
        this.buildingAppearance.setAmbient(
            this.buildingColor[0] * 0.3,
            this.buildingColor[1] * 0.3,
            this.buildingColor[2] * 0.3,
            this.buildingColor[3]
        );
        this.buildingAppearance.setDiffuse(...buildingColor);
        this.buildingAppearance.setSpecular(0.1, 0.1, 0.1, 1);
        this.buildingAppearance.setShininess(10);

        this.heliShader = new CGFshader(scene.gl, "shaders/heliportAnimation.vert", "shaders/heliportAnimation.frag");
        this.heliShader.setUniformsValues({ mixFactor: 0.0 });
        this.heliShader.setUniformsValues({ uSampler0: 0, uSampler1: 1 }); // liga os samplers às textures

    }

    getCurrentBuildingHeight() {
        return this.floors + 2;
    }

    display() {
        const moduleWidth = this.width / 3;

        // Left module
        this.generate_side_modules(-moduleWidth);

        // Center module (full height)
        this.scene.pushMatrix();
        this.scene.translate(0, (this.floors + 2) / 2, 0);
        this.scene.scale(moduleWidth, this.floors + 2, 5);
        this.buildingAppearance.apply();
        this.unitCube.display();
        this.scene.popMatrix();

        // Door (window with different texture)
        this.scene.pushMatrix();
        this.scene.translate(0, 0.4, 2.51); // Adjust position for the door
        this.scene.scale(1, 1.5, 0.1); // Scale the door to fit the window size
        this.door.display();
        this.scene.popMatrix();

        // Sign
        this.scene.pushMatrix();
        this.scene.translate(0, 1.2, 2.51); // Adjust position for the sign
        this.scene.scale(1, 1, 0.1); // Scale the sign to fit the window size
        this.sign.display();
        this.scene.popMatrix();

        // Right module
        this.generate_side_modules(moduleWidth);

        // Windows for main module
        for (let i = 1; i < this.floors + 1; i++) {
            for (let j = 0; j < this.windowsPerFloor; j++) {
                this.scene.pushMatrix();
                const spacing = moduleWidth / (this.windowsPerFloor + 1);
                const x = -moduleWidth / 2 + spacing * (j + 1);
                const y = i + 1;
                const z = 2.51;
                this.scene.translate(x, y, z);
                this.window.display();
                this.scene.popMatrix();
            }
        }

        // Heliport
        this.scene.pushMatrix();
        this.scene.translate(0, this.floors + 2.01, 0);
        this.scene.rotate(-Math.PI / 2, 1, 0, 0);
        this.scene.scale(5, 5, 0.1);

        this.scene.setActiveShader(this.heliShader);

        this.heliportTextures.H.bind(0);
        const targetTexture = this.heliportState === "takeoff"
            ? this.heliportTextures.UP
            : this.heliportTextures.DOWN;
        targetTexture.bind(1);
        
        this.heliShader.setUniformsValues({
            mixFactor: this.mixFactor
        });
        
        this.heliport.display(false);

        this.scene.setActiveShader(this.scene.defaultShader);
        this.scene.popMatrix();

        // Heliport Lights
        const heliY = this.floors + 2.05;
        const offset = 1.5;

        const positions = [
            [-offset, heliY, -offset],
            [-offset, heliY,  offset],
            [ offset, heliY, -offset],
            [ offset, heliY,  offset],
        ];

        for (let i = 0; i < 4; i++) {
            this.scene.pushMatrix();
            this.scene.translate(...positions[i]);
            this.scene.scale(0.2, 0.2, 0.2);
            this.heliportLights[i].display();
            this.scene.popMatrix();
        }        
    }

    generate_side_modules(width){
        this.scene.pushMatrix();
        this.scene.translate(width, (this.floors / 2) + 0.5, -0.5);
        this.scene.scale(Math.abs(width), this.floors + 1, 4);
        this.buildingAppearance.apply();
        this.unitCube.display();
        this.scene.popMatrix();

        // Windows for side modules
        for (let i = 0; i < this.floors; i++) {
            for (let j = 0; j < this.windowsPerFloor; j++) {
                this.scene.pushMatrix();
                const spacing = Math.abs(width) / (this.windowsPerFloor + 1);
                const x = width - spacing * (j + 1);
                const y = i + 1;
                const z = 1.51;
                this.scene.translate(x+Math.abs(width/2), y, z);
                this.window.display();
                this.scene.popMatrix();
            }
        }
    }

    updateBuilding(controls) {
        this.width = controls.buildingWidth;
        this.floors = controls.floors;
        this.windowsPerFloor = controls.windowsPerFloor;
    }

    updateBuildingColor(controls) {
        // Update the building color
        let newWindowTexturePath = this.extractWindowTexture(controls.windowTexture);
        if (this.currentTexturePath != newWindowTexturePath) {
            this.windowTexture = new CGFtexture(this.scene, newWindowTexturePath);
            this.currentTexturePath = newWindowTexturePath;
            this.window.updateTexture(this.windowTexture);
        }

        this.unitCube.updateColor(controls.buildingColor);
        this.buildingColor = controls.buildingColor;
    }

    extractWindowTexture(textureName){
        switch(textureName){
            case 'Window 1':
                return 'textures/windowTextures/window1.jpg';
            case 'Window 2':
                return 'textures/windowTextures/window2.jpg';
            case 'Window 3':
                return 'textures/windowTextures/window3.jpg';
        }
    }

    update(t) {
        if (this.heliportState === "idle") return;

        for (let light of this.heliportLights) {
            light.update(t);
        }

        const duration = 100;
        const elapsed = t - this.lastSwitchTime;
        this.mixFactor = Math.min(elapsed / duration, 1.0);
        this.heliShader.setUniformsValues({ mixFactor: this.mixFactor });
        
        if (t - this.lastSwitchTime > this.textureBlinkInterval) {
            this.lastSwitchTime = t;
        }
    }

    setHeliportState(state) {
        this.heliportState = state;
        this.lastSwitchTime = performance.now();
        this.mixFactor = 0.0;

        if (state === "idle") {
        for (let light of this.heliportLights) {
            light.reset();
        }
        }
    }    
    
    
}