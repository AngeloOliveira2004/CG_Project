import { CGFobject } from '../lib/CGF.js';

/**
 * MyCylinder
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyCylinder extends CGFobject {
    constructor(scene, slices, stacks) {
        super(scene);
        this.slices = slices;
        this.stacks = stacks;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];

        let ang = (2 * Math.PI) / this.slices; // Angle per slice

        // Create lateral vertices & normals (shared among stacks)
        for (let i = 0; i < this.slices; i++) {
            let theta = i * ang;
            let x = Math.cos(theta);
            let y = Math.sin(theta);

            // Create a vertex for each stack level
            for (let stack = 0; stack <= this.stacks; stack++) {
                let z = stack / this.stacks; // Normalized height

                this.vertices.push(x, y, z);
                this.normals.push(x, y, 0); // Normalized normals
            }
        }

        // Create indices for lateral faces (both sides)
        for (let i = 0; i < this.slices; i++) {
            let nextSlice = (i + 1) % this.slices; // Connect last slice to the first

            for (let stack = 0; stack < this.stacks; stack++) {
                let current = i * (this.stacks + 1) + stack;
                let next = nextSlice * (this.stacks + 1) + stack;

                // Front face
                this.indices.push(current, next, current + 1);
                this.indices.push(next, next + 1, current + 1);

                // Back face (reversed order)
                this.indices.push(current + 1, next + 1, next);
                this.indices.push(current + 1, next, current);
            }
        }

        // Add center vertices for the caps (only 2 vertices needed)
        let bottomCenter = this.vertices.length / 3;
        let topCenter = bottomCenter + 1;
        this.vertices.push(0, 0, 0); // Bottom center vertex
        this.normals.push(0, 0, -1); // Normal pointing down
        this.vertices.push(0, 0, 1); // Top center vertex
        this.normals.push(0, 0, 1); // Normal pointing up

        // Indices for caps
        for (let i = 0; i < this.slices; i++) {
            let nextSlice = (i + 1) % this.slices;
            let bottomVertex = i * (this.stacks + 1);
            let topVertex = bottomVertex + this.stacks;

            // Bottom cap (clockwise for correct face culling)
            this.indices.push(bottomVertex, nextSlice * (this.stacks + 1), bottomCenter);

            // Top cap (counter-clockwise for correct face culling)
            this.indices.push(topCenter, nextSlice * (this.stacks + 1) + this.stacks, topVertex);
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
