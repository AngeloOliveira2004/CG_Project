import { CGFobject, CGFappearance, CGFtexture} from '../../lib/CGF.js';
import { MyUnitCube } from "../auxiliaryClasses/MyUnitCube.js";
import { MyPyramid } from "../auxiliaryClasses/MyPyramid.js";
import { MyCylinder } from "../auxiliaryClasses/MyCylinder.js";
import { MySphere } from "./MySphere.js";

export class MyHeli extends CGFobject {
    constructor(scene, color) {
        super(scene);
        this.color = color || [0.8, 0.2, 0.2, 1];
        const [r, g, b, a] = this.color;
        this.helicopterApperance = new CGFappearance(this.scene);
        this.helicopterApperance.setAmbient(r * 0.2, g * 0.2, b * 0.2, a);
        this.helicopterApperance.setDiffuse(r, g, b, a);
        this.helicopterApperance.setSpecular(0.1, 0.1, 0.1, 1.0);
        this.helicopterApperance.setShininess(10);

        this.secondaryColor = [0.8, 0.2, 0.2, 1];

        // Hull components
        this.body = new MySphere(scene, 10, 16, 8);
        this.skid = new MyCylinder(scene, 50, 8, 20);
        this.tail = new MyUnitCube(scene, this.color); //Used for tail and helices
        this.helices = new MyUnitCube(scene, this.secondaryColor); //Used for tail and helices

    }

    display() {

        this.helicopterApperance.apply();

        // Main body (ellipsoid)
        this.scene.pushMatrix();
        this.scene.scale(1, 1, 2); // Ellipsoid shape
        this.body.display();
        this.scene.popMatrix();

        // Skid 1
        this.scene.pushMatrix();
        this.scene.translate(-10, -12, -10);
        this.scene.rotate(Math.PI / 2, 1, 0, 0); // Rotate to align with the body
        this.skid.display();
        this.scene.popMatrix();

        // Skid 2
        this.scene.pushMatrix();
        this.scene.translate(10, -12, -10);
        this.scene.rotate(Math.PI / 2, 1, 0, 0); // Rotate to align with the body
        this.skid.display();
        this.scene.popMatrix();

        // Skid Connector Left1
        this.scene.pushMatrix();
        this.scene.translate(-10, -12, -5); // Move toward the middle between body and skid
        this.scene.rotate(-Math.PI / 4, 0, 0, 1); // 45° rotation around Z-axis
        this.scene.scale(0.4, 0.4, 0.4); // Thin and long connector
        this.skid.display();
        this.scene.popMatrix();

        // Skid Connector Left2
        this.scene.pushMatrix();
        this.scene.translate(-10, -12, 5); // Move toward the middle between body and skid
        this.scene.rotate(-Math.PI / 4, 0, 0, 1); // 45° rotation around Z-axis
        this.scene.scale(0.4, 0.4, 0.4); // Thin and long connector
        this.skid.display();
        this.scene.popMatrix();

        // Skid Connector Right1
        this.scene.pushMatrix();
        this.scene.translate(10, -12, -5);
        this.scene.rotate(Math.PI / 4, 0, 0, 1); // 45° in the opposite direction
        this.scene.scale(0.4, 0.4, 0.4); // Thin and long connector
        this.skid.display();
        this.scene.popMatrix();

        // Skid Connector Right2
        this.scene.pushMatrix();
        this.scene.translate(10, -12, 5);
        this.scene.rotate(Math.PI / 4, 0, 0, 1); // 45° in the opposite direction
        this.scene.scale(0.4, 0.4, 0.4); // Thin and long connector
        this.skid.display();
        this.scene.popMatrix();

        // Tail 1
        this.scene.pushMatrix();
        this.scene.scale(2,5,13);
        this.scene.translate(0, 0, -1.6);
        this.tail.display();
        this.scene.popMatrix();

        // Tail 2
        this.scene.pushMatrix();
        this.scene.rotate(Math.PI / 4, 1, 0, 0); // Rotate to align the tail properly
        this.scene.scale(2,5,12);
        this.scene.translate(0, -3.3, -1.8);
        this.tail.display();
        this.scene.popMatrix();

        // Helice 1
        this.scene.pushMatrix();
        this.scene.translate(0, 10.2, 0);
        this.scene.scale(2,0.4,30);
        this.helices.display();
        this.scene.popMatrix();

        // Helice 2
        this.scene.pushMatrix();
        this.scene.translate(0, 10.4, 0);
        this.scene.rotate(Math.PI/2, 0, 1, 0);
        this.scene.scale(2,0.4,30);
        this.helices.display();
        this.scene.popMatrix();

        // Helice 3
        this.scene.pushMatrix();
        this.scene.rotate(-Math.PI / 4, 1, 0, 0); // Rotate to align the tail properly
        this.scene.scale(1,10,1);
        this.scene.translate(-2, 2.5, -17);
        this.helices.display();
        this.scene.popMatrix();

        // Helice 4
        this.scene.pushMatrix();
        this.scene.rotate(Math.PI / 4, 1, 0, 0); // Rotate to align the tail properly
        this.scene.scale(1,10,1);
        this.scene.translate(-2, -1.7, -25);
        this.helices.display();
        this.scene.popMatrix();


    }
}