import {CGFobject} from '../lib/CGF.js';
/**
 * MyTriangle
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyTriangleSmall extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [
            -1,0,0, //0
            1,0,0,  //1
            0,1,0,  //2
        ];

        this.indices = [
            0,1,2,
            1,0,2,
        ];

        this.normals = [
            0, 0, 1, // normal for vertex 0
            0, 0, 1, // normal for vertex 1
            0, 0, 1, // normal for vertex 2
            0, 0, -1,
            0, 0, -1,
            0, 0, -1
        ];

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    scale(s) {
        this.vertices = this.vertices.map(v => v * s);
        this.initGLBuffers();
    }
}