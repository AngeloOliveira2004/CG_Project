import { MyDiamond } from "./MyDiamond.js";
import { MyTriangle } from "./MyTriangle.js";
import { MyParallelogram } from "./MyParallelogram.js";
import { MyTriangleSmall } from "./MyTriangleSmall.js";
import { MyTriangleBig} from "./MyTriangleBig.js";
import {CGFobject} from '../lib/CGF.js';

/**
 * MyTangram
 * @constructor
 * @param scene - Reference to MyScene object
 */

export class MyTangram extends CGFobject {

    constructor(scene) {
        super(scene);
        this.diamond = new MyDiamond(scene);
        this.triangleSmall1 = new MyTriangleSmall(scene);
        this.triangleSmall2 = new MyTriangleSmall(scene);
        this.parallelogram = new MyParallelogram(scene);
        this.triangle = new MyTriangle(scene);
        this.triangleBig1 = new MyTriangleBig(scene);
        this.triangleBig2 = new MyTriangleBig(scene);
    }

    convert_deg_to_rad(degrees) {
        return degrees * Math.PI / 180;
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


    initBuffers(){
        
    }

    display() {

        this.scene.pushMatrix();
        this.scene.translate(-2, 2, 0);
        // Diamond
        this.diamond.display();


        // Triangle Big 1
        this.scene.pushMatrix();
        this.scene.rotate(this.convert_deg_to_rad(180), 0, 0, 1);
        this.scene.translate(0,1,0);
        this.triangleBig1.display();
        this.scene.popMatrix();

        
        // Triangle Big 2
        this.scene.pushMatrix();
        this.scene.translate(1,-4,0);
        this.triangleBig2.display();
        this.scene.popMatrix();

        
        // Triangle Small 1
        this.scene.pushMatrix();
        this.scene.rotate(this.convert_deg_to_rad(180), 0, 0, 1);
        this.scene.translate(1,3,0);
        this.triangleSmall1.display();
        this.scene.popMatrix();


        // Parallelogram
        this.scene.pushMatrix();
        this.scene.scale(1,-1,0);
        this.scene.translate(2,3,0);

        this.parallelogram.display();
        this.scene.popMatrix();

        
        // Triangle Small 2
        this.scene.pushMatrix();
        this.scene.rotate(this.convert_deg_to_rad(90), 0, 0, 1);
        this.scene.translate(-3,-5,0);
        this.triangleSmall2.display();
        this.scene.popMatrix();

        

        // Triangle
        this.scene.pushMatrix();
        this.scene.scale(1,-1,0);
        this.scene.translate(6,3,0);
        this.triangle.display();
        this.scene.popMatrix();

        this.scene.popMatrix();
        
    
    }



}