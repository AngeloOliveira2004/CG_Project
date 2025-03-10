import {CGFobject} from '../lib/CGF.js';
/**
 * MyTriangle
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyTriangleBig extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [
            -2,0,0, //0
            2,0,0,  //1
            0,2,0,  //2
            -2,0,0, //3
            2,0,0,  //4
            0,2,0,  //5
        ];

        this.indices = [
            1,2,0,
            3,5,4
        ];

        this.normals = [
			0, 0, -1,
			0, 0, -1,
			0, 0, -1,
			0, 0, 1,
			0, 0, 1,
			0, 0, 1
		];

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    scale(s) {
        this.vertices = this.vertices.map(v => v * s);
        this.initGLBuffers();
    }
}