import {CGFobject} from '../lib/CGF.js';

/**
 * MyUnitCube
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyUnitCube extends CGFobject {
	constructor(scene) {
		super(scene);
		this.initBuffers();
	}

	    /**
     * Called when user interacts with GUI to change object's complexity.
     * @param {integer} complexity - changes number of slices
     */
		updateBuffers(complexity){
			this.slices = 3 + Math.round(9 * complexity); //complexity varies 0-1, so slices varies 3-12
	
			// reinitialize buffers
			this.initBuffers();
			this.initNormalVizBuffers();
		}
	
	initBuffers() {
		
		this.vertices = [
			-0.5,-0.5,-0.5, // 0
            -0.5,-0.5,0.5, // 1
            -0.5,0.5,-0.5, // 2
            -0.5,0.5,0.5, // 3
            0.5,-0.5,-0.5, // 4
            0.5,-0.5,0.5, // 5
            0.5,0.5,-0.5, // 6
            0.5,0.5,0.5 // 7
		];

		//Counter-clockwise reference of vertices
		this.indices = [
			0, 1, 2, // left
			1, 3, 2, // left
			1, 5, 3, // front
			5, 7, 3, // front
			5, 4, 7, // right
			4, 6, 7, // right
			4, 0, 6, // back
			0, 2, 6, // back
			2, 3, 6, // top
			3, 7, 6, // top
			4, 5, 0, // bottom
			5, 1, 0 // bottom
		];

		this.normals = [
			-1, 0, 0, // normal for vertex 0
			-1, 0, 0, // normal for vertex 1
			-1, 0, 0, // normal for vertex 2
			-1, 0, 0, // normal for vertex 3
			1, 0, 0, // normal for vertex 4
			1, 0, 0, // normal for vertex 5
			1, 0, 0, // normal for vertex 6
			1, 0, 0, // normal for vertex 7
			0, 0, 1, // normal for vertex 0
			0, 0, 1, // normal for vertex 1
			0, 0, 1, // normal for vertex 2
			0, 0, 1, // normal for vertex 3
			0, 0, -1, // normal for vertex 4
			0, 0, -1, // normal for vertex 5
			0, 0, -1, // normal for vertex 6
			0, 0, -1, // normal for vertex 7
			0, 1, 0, // normal for vertex 0
			0, 1, 0, // normal for vertex 1
			0, 1, 0, // normal for vertex 2
			0, 1, 0, // normal for vertex 3
			0, -1, 0, // normal for vertex 4
			0, -1, 0, // normal for vertex 5
			0, -1, 0, // normal for vertex 6
			0, -1, 0 // normal for vertex 7
		];

		//The defined indices (and corresponding vertices)
		//will be read in groups of three to draw triangles
		this.primitiveType = this.scene.gl.TRIANGLES;

		this.initGLBuffers();
	}
}