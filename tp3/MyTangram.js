import { MyDiamond } from "./MyDiamond.js";
import { MyTriangle } from "./MyTriangle.js";
import { MyParallelogram } from "./MyParallelogram.js";
import { MyTriangleSmall } from "./MyTriangleSmall.js";
import { MyTriangleBig} from "./MyTriangleBig.js";
import {CGFobject , CGFappearance} from '../lib/CGF.js';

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

        this.initMaterials();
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

    initMaterials() {
        // Material para o diamante (verde)
        this.materialDiamond = new CGFappearance(this.scene);
        this.materialDiamond.setAmbient(0.0, 0.5, 0.0, 1.0);  // Verde
        this.materialDiamond.setDiffuse(0.0, 1.0, 0.0, 1.0);
        this.materialDiamond.setSpecular(1.0, 1.0, 1.0, 1.0);  // Alta componente especular
        this.materialDiamond.setShininess(50.0);

        // Material para o triângulo pequeno 1 (roxo)
        this.materialTriangleSmall1 = new CGFappearance(this.scene);
        this.materialTriangleSmall1.setAmbient(0.5, 0.0, 0.5, 1.0);  // Roxo
        this.materialTriangleSmall1.setDiffuse(1.0, 0.0, 1.0, 1.0);
        this.materialTriangleSmall1.setSpecular(1.0, 1.0, 1.0, 1.0);  // Alta componente especular
        this.materialTriangleSmall1.setShininess(50.0);

        // Material para o triângulo pequeno 2 (rosa)
        this.materialTriangleSmall2 = new CGFappearance(this.scene);
        this.materialTriangleSmall2.setAmbient(1.0, 0.7, 0.8, 1.0);  // Rosa
        this.materialTriangleSmall2.setDiffuse(1.0, 0.5, 0.7, 1.0);
        this.materialTriangleSmall2.setSpecular(1.0, 1.0, 1.0, 1.0);  // Alta componente especular
        this.materialTriangleSmall2.setShininess(50.0);

        // Material para o paralelogramo (amarelo)
        this.materialParallelogram = new CGFappearance(this.scene);
        this.materialParallelogram.setAmbient(1.0, 1.0, 0.0, 1.0);  // Amarelo
        this.materialParallelogram.setDiffuse(1.0, 1.0, 0.0, 1.0);
        this.materialParallelogram.setSpecular(1.0, 1.0, 1.0, 1.0);  // Alta componente especular
        this.materialParallelogram.setShininess(50.0);

        // Material para o triângulo (vermelho)
        this.materialTriangle = new CGFappearance(this.scene);
        this.materialTriangle.setAmbient(1.0, 0.0, 0.0, 1.0);  // Vermelho
        this.materialTriangle.setDiffuse(1.0, 0.0, 0.0, 1.0);
        this.materialTriangle.setSpecular(1.0, 1.0, 1.0, 1.0);  // Alta componente especular
        this.materialTriangle.setShininess(50.0);

        // Material para o triângulo grande 1 (azul)
        this.materialTriangleBig1 = new CGFappearance(this.scene);
        this.materialTriangleBig1.setAmbient(0.0, 0.5, 1.0, 1.0);  // Azul
        this.materialTriangleBig1.setDiffuse(0.0, 0.5, 1.0, 1.0);
        this.materialTriangleBig1.setSpecular(1.0, 1.0, 1.0, 1.0);  // Alta componente especular
        this.materialTriangleBig1.setShininess(50.0);

        // Material para o triângulo grande 2 (laranja)
        this.materialTriangleBig2 = new CGFappearance(this.scene);
        this.materialTriangleBig2.setAmbient(1.0, 0.5, 0.0, 1.0);  // Laranja
        this.materialTriangleBig2.setDiffuse(1.0, 0.5, 0.0, 1.0);
        this.materialTriangleBig2.setSpecular(1.0, 1.0, 1.0, 1.0);  // Alta componente especular
        this.materialTriangleBig2.setShininess(50.0);
    }

    display() {
        this.scene.pushMatrix();
        this.scene.translate(-2, 2, 0);
    
        // Diamond
        //this.materialDiamond.apply();
        this.scene.customMaterial.apply();
        this.diamond.display();
    
        // Triangle Big 1
        this.scene.pushMatrix();
        this.scene.rotate(this.convert_deg_to_rad(180), 0, 0, 1);
        this.scene.translate(0, 1, 0);
        this.materialTriangleBig1.apply();
        this.triangleBig1.display();
        this.scene.popMatrix();
    
        // Triangle Big 2
        this.scene.pushMatrix();
        this.scene.translate(1, -4, 0);
        this.materialTriangleBig2.apply();
        this.triangleBig2.display();
        this.scene.popMatrix();
    
        // Triangle Small 1
        this.scene.pushMatrix();
        this.scene.rotate(this.convert_deg_to_rad(180), 0, 0, 1);
        this.scene.translate(1, 3, 0);
        this.materialTriangleSmall1.apply();
        this.triangleSmall1.display();
        this.scene.popMatrix();
    
        // Parallelogram
        this.scene.pushMatrix();
        this.scene.scale(1, -1, 0);
        this.scene.translate(2, 3, 0);
        this.materialParallelogram.apply();
        this.parallelogram.display();
        this.scene.popMatrix();
    
        // Triangle Small 2
        this.scene.pushMatrix();
        this.scene.rotate(this.convert_deg_to_rad(90), 0, 0, 1);
        this.scene.translate(-3, -5, 0);
        this.materialTriangleSmall2.apply();
        this.triangleSmall2.display();
        this.scene.popMatrix();
    
        // Triangle
        this.scene.pushMatrix();
        this.scene.scale(1, -1, 0);
        this.scene.translate(6, 3, 0);
        this.materialTriangle.apply();
        this.triangle.display();
        this.scene.popMatrix();
    
        this.scene.popMatrix();
    }

}