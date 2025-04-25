import { CGFobject } from "../../lib/CGF.js";
import { MyTriangle } from '../auxiliaryClasses/MyTriangle.js';

export class MyFire extends CGFobject {
    constructor(scene, numFlames = 5, areaSize = 2.0, textures) {
        super(scene);
        this.flames = [];
        this.numFlames = numFlames;
        this.areaSize = areaSize;
        this.textures = textures; // Array of fire materials

        this.initFlames();
    }

    initFlames() {
        for (let i = 0; i < this.numFlames; i++) {
            const flame = new MyTriangle(this.scene);

            // Random position and size
            const x = (Math.random() - 0.5) * this.areaSize;
            const z = (Math.random() - 0.5) * this.areaSize;
            const scale = 0.5 + Math.random();

            // Alternate between available materials
            const material = this.textures[i % this.textures.length];

            this.flames.push({ flame, x, z, scale, material });
        }
    }

    display() {
        this.scene.pushMatrix();

        
        for (const f of this.flames) {
            this.scene.pushMatrix();
            this.scene.translate(f.x, 0, f.z);
            this.scene.scale(f.scale, f.scale, f.scale);
            f.material.apply(); // Apply alternating material
            f.flame.display();
            this.scene.popMatrix();
        }
        this.scene.popMatrix();
    }
}
