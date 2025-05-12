import { CGFobject, CGFappearance } from '../../lib/CGF.js';
import { MyQuad } from './MyQuad.js';

export class MyUnitCube extends CGFobject {
    constructor(scene, color, useOwnMaterial = true) {
        super(scene);
        this.color = color;
        this.useOwnMaterial = useOwnMaterial;
        if(useOwnMaterial) this.initMaterial();
        this.initFaces(scene);
    }

    initMaterial() {
        const [r, g, b, a] = this.color;
        this.material = new CGFappearance(this.scene);
        this.material.setAmbient(r * 0.2, g * 0.2, b * 0.2, a);
        this.material.setDiffuse(r, g, b, a);
        this.material.setSpecular(0.1, 0.1, 0.1, 1.0);
        this.material.setShininess(10);
    }

    initFaces(scene) {
        this.faces = [
            { quad: new MyQuad(scene), translate: [0, 0, 0.5], rotate: [] },                         // Front Face
            { quad: new MyQuad(scene), translate: [0, 0, -0.5], rotate: [Math.PI, 0, 1, 0] },        // Back Face
            { quad: new MyQuad(scene), translate: [-0.5, 0, 0], rotate: [-Math.PI / 2, 0, 1, 0] },   // Left Face
            { quad: new MyQuad(scene), translate: [0.5, 0, 0], rotate: [Math.PI / 2, 0, 1, 0] },     // Right Face
            { quad: new MyQuad(scene), translate: [0, 0.5, 0], rotate: [-Math.PI / 2, 1, 0, 0] },    // Top Face
            { quad: new MyQuad(scene), translate: [0, -0.5, 0], rotate: [Math.PI / 2, 1, 0, 0] }     // Bottom Face
        ];
    }

    display() {
        if (this.useOwnMaterial && this.material) {
            this.material.apply();
        }
    
        for (const { quad, translate, rotate } of this.faces) {
            this.scene.pushMatrix();
            this.scene.translate(...translate);
            if (rotate.length > 0) {
                this.scene.rotate(...rotate);
            }
            quad.display();
            this.scene.popMatrix();
        }
    }
    
    updateColor(newColor){
        // Normalize colors, since the interface gives colors from 0-255 , instead of 0-1 , so we should normalize them
        const color = newColor;
        let new_r = color[0] > 1 ? color[0] / 255 : color[0];
        let new_g = color[1] > 1 ? color[1] / 255 : color[1];
        let new_b = color[2] > 1 ? color[2] / 255 : color[2];
        let new_a = color[3];

        this.color = [new_r, new_g, new_b, new_a];

        this.material.setAmbient(new_r * 0.2, new_g * 0.2, new_b * 0.2, new_a);
        this.material.setDiffuse(new_r, new_g, new_b, new_a);
        this.material.setSpecular(0.1, 0.1, 0.1, 1.0);
        this.material.setShininess(10);
    }
}
