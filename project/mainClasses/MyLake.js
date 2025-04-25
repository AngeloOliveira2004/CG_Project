import { CGFobject, CGFappearance, CGFtexture} from '../../lib/CGF.js';

export class MyLake extends CGFobject {
    constructor(scene, radius = 5) {
        super(scene);
        this.radius = radius;
        this.initBuffers();
    }

    initBuffers() {
        const slices = 40;
        this.vertices = [];
        this.indices = [];

        this.vertices.push(0, 0, 0); // center
        for (let i = 0; i <= slices; i++) {
            const angle = 2 * Math.PI * i / slices;
            const x = Math.cos(angle) * this.radius;
            const z = Math.sin(angle) * this.radius;
            this.vertices.push(x, 0, z);
        }

        for (let i = 1; i <= slices; i++) {
            this.indices.push(0, i, i + 1);
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    display() {
        this.scene.pushMatrix();
        this.scene.setDefaultAppearance(); // Replace with water material
        super.display();
        this.scene.popMatrix();
    }
}
