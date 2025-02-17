import {CGFobject} from '../lib/CGF.js';
/**
 * MyTriangle
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyTriangleGenerator extends CGFobject {
    constructor(scene,side) {
		super(scene);
		this.initBuffers(side);
	}
	
	initBuffers(side) {
		this.vertices = [
			-side, 0, 0,	//0
			0, side, 0,	//1
			side, 0, 0,	//2
		];

		//Counter-clockwise reference of vertices
		this.indices = [
			0, 2, 1
		];

		//The defined indices (and corresponding vertices)
		//will be read in groups of three to draw triangles
		this.primitiveType = this.scene.gl.TRIANGLES;

		this.initGLBuffers();
    }
}