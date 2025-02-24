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
        ];

        this.indices = [
            0,1,2,
            1,0,2,
        ];

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    setColor(hexadecimalValue) {
        // Ensure the value is a string and properly formatted
        let hexString = hexadecimalValue.toString(16).padStart(8, 'f'); // Pad to ensure it has 8 characters
    
        let r = parseInt(hexString.slice(0, 2), 16) / 255;
        let g = parseInt(hexString.slice(2, 4), 16) / 255;
        let b = parseInt(hexString.slice(4, 6), 16) / 255;
        let a = hexString.length > 6 ? parseInt(hexString.slice(6, 8), 16) / 255 : 1.0; // Default alpha to 1
    
        this.colors = [
            r, g, b, a,
            r, g, b, a,
            r, g, b, a
        ];
        
        this.initGLBuffers();
    }
    
    scale(s) {
        this.vertices = this.vertices.map(v => v * s);
        this.initGLBuffers();
    }
}