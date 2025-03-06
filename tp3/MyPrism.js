import {CGFobject} from '../lib/CGF.js';

/**
 * MyPrism
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyPrism extends CGFobject {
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

        for (let stack = 0; stack < this.stacks; stack++) {
            let z0 = stack / this.stacks; // Bottom z-coordinate
            let z1 = (stack + 1) / this.stacks; // Top z-coordinate

            for (let i = 0; i < this.slices; i++) {
                let theta = i * ang;
                let nextTheta = (i + 1) * ang;

                // Compute the vertices
                let x0 = Math.cos(theta);
                let y0 = Math.sin(theta);
                let x1 = Math.cos(nextTheta);
                let y1 = Math.sin(nextTheta);

                // Front Face Vertices
                this.vertices.push(x0, y0, z0); // Bottom left
                this.vertices.push(x1, y1, z0); // Bottom right
                this.vertices.push(x0, y0, z1); // Top left
                this.vertices.push(x1, y1, z1); // Top right

                // Back Face Vertices (duplicated for correct culling)
                this.vertices.push(x0, y0, z0); // Bottom left (back)
                this.vertices.push(x1, y1, z0); // Bottom right (back)
                this.vertices.push(x0, y0, z1); // Top left (back)
                this.vertices.push(x1, y1, z1); // Top right (back)

                // Compute normals (for smooth shading)
                let normalX = Math.cos(theta + ang / 2);
                let normalY = Math.sin(theta + ang / 2);
                let normalX1 = Math.cos(nextTheta + ang / 2);
                let normalY1 = Math.sin(nextTheta + ang / 2);

                // Normals for the front face
                this.normals.push(normalX, normalY, 0);
                this.normals.push(normalX1, normalY1, 0);
                this.normals.push(normalX, normalY, 0);
                this.normals.push(normalX1, normalY1, 0);

                // Normals for the back face (inverted direction)
                this.normals.push(-normalX, -normalY, 0);
                this.normals.push(-normalX1, -normalY1, 0);
                this.normals.push(-normalX, -normalY, 0);
                this.normals.push(-normalX1, -normalY1, 0);

                let baseIndex = (stack * this.slices + i) * 8;

                // Front Face Triangles
                this.indices.push(baseIndex, baseIndex + 1, baseIndex + 2);
                this.indices.push(baseIndex + 1, baseIndex + 3, baseIndex + 2);

                // Back Face Triangles (reversed order)
                this.indices.push(baseIndex + 4, baseIndex + 6, baseIndex + 5);
                this.indices.push(baseIndex + 5, baseIndex + 6, baseIndex + 7);
                
            }
        }

        // Set primitive type and initialize buffers
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
