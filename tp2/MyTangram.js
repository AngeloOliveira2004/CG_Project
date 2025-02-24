import {CGFobject} from '../lib/CGF.js';
import { MyDiamond } from "./MyDiamond.js";
import { MyTriangle } from "./MyTriangle.js";
import { MyParallelogram } from "./MyParallelogram.js";
import { MyTriangleSmall } from "./MyTriangleSmall.js";
import { MyTriangleBig} from "./MyTriangleBig.js";

/**
 * MyTriangle
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyTangram extends CGFobject {
    constructor(scene) {
        super(scene);
        
        this.diamond = new MyDiamond(scene);
        this.triangle = new MyTriangle(scene);
        this.parallelogram = new MyParallelogram(scene);
        this.smallTriangle = new MyTriangleSmall(scene);
        this.smallTriangle2 = new MyTriangleSmall(scene);
        this.bigTriangle = new MyTriangleBig(scene);
        this.bigTriangle2 = new MyTriangleBig(scene);
    }

    toRad (ang) {
        return Math.PI * ang / 180;
    }

    display(){

        this.diamond.display();
        this.scene.pushMatrix();
        this.scene.rotate(this.toRad(180), 0, 0, 1);
        this.scene.translate(0, 1, 0);
        this.bigTriangle.display();
        this.scene.popMatrix();
        this.scene.pushMatrix();
        this.scene.rotate(this.toRad(180), 0, 0, 1);
        this.scene.translate(1, 3, 0);
        this.smallTriangle.display();
        this.scene.popMatrix();
        this.scene.pushMatrix();
        this.scene.translate(1, -4, 0);
        this.bigTriangle2.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(5, -4, 0);
        this.scene.scale(-1, 1, 0);

        this.parallelogram.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        
        this.scene.translate(5, -3, 0);
        this.scene.rotate(this.toRad(90), 0, 0, 1);
        this.smallTriangle2.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(6, -3, 0);
        this.scene.rotate(this.toRad(-90), 0, 0, 1);
        this.triangle.display();
        this.scene.popMatrix();
        
    }

}