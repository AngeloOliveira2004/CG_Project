import {CGFobject} from '../lib/CGF.js';
/**
 * MyTriangle
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyTriangle extends CGFobject {
    constructor(scene) {
		super(scene);
		this.initBuffers();
	}

    initBuffers() {
        this.vertices = [
            -1,-1,0, //0
            -1,1,0,  //1
            1,-1,0,  //2
            -1,-1,0, //3
            -1,1,0,  //4
            1,-1,0  //5
        ];

        this.indices = [
            1,0,2,
            5,3,4
        ];

        this.normals = [
            0, 0, -1,
            0, 0, -1,
            0, 0, -1,
            0, 0, 1,
            0, 0, 1,
            0, 0, 1
        ]

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    setVertices(v0, v1, v2) {
        this.vertices = [
            v0[0], v0[1], v0[2],
            v1[0], v1[1], v1[2],
            v2[0], v2[1], v2[2]
        ];
    }
}