import { CGFobject, CGFappearance, CGFtexture} from '../../lib/CGF.js';
import { MyUnitCube } from "../auxiliaryClasses/MyUnitCube.js";
import { MyCylinder } from "../auxiliaryClasses/MyCylinder.js";
import { MySphere } from "./MySphere.js";

export class MyHeli extends CGFobject {
    constructor(scene, color , x , y , z) {
        super(scene);
        this.color = color || [0.8, 0.2, 0.2, 1];
        this.state = "LANDED"; // Starting state , helicopter is on top of the building
        this.targetTakeOffHeight = 10;
        this.takeOffSpeed = 10;
        this.heliceRotationSpeed = 0.1; // Speed of the helice rotation
        this.heliceAngle = 0; // Angle of the helice rotation


        this.texture = new CGFtexture(scene, "textures/helicopterTexture/helicopter.png");

        const [r, g, b, a] = this.color;
        this.helicopterApperance = new CGFappearance(this.scene);
        this.helicopterApperance.setAmbient(r * 0.2, g * 0.2, b * 0.2, a);
        this.helicopterApperance.setDiffuse(r, g, b, a);
        this.helicopterApperance.setSpecular(0.1, 0.1, 0.1, 1.0);
        this.helicopterApperance.setShininess(10);

        // Create the appearance with texture
        this.helicopterTexture = new CGFappearance(scene);
        this.helicopterTexture.setTexture(this.texture);
        this.helicopterTexture.setTextureWrap('REPEAT', 'REPEAT');
        
    
        this.secondaryColor = [0.4, 0.1, 0, 1];

        // Hull components
        this.body = new MySphere(scene, 10, 16, 8);
        this.skid = new MyCylinder(scene, 50, 8, 20);
        this.tail = new MyUnitCube(scene, this.secondaryColor); //Used for tail
        this.helices = new MyUnitCube(scene, this.color); //Used for helices

        this.x = x || 0;
        this.y = y || 0;
        this.z = z || 0;


        // Position and orientation
        this.position = { x: x || 0, y: y || 0, z: z || 0 };
        this.orientation = 0; // Orientation in radians

        // Velocity vector
        this.velocity = { x: 0, y: 0, z: 0 };

    }

    update(delta_t) {

        if (this.state === "TAKING_OFF" || this.state === "MOVING") {
            this.heliceAngle += Math.PI / 2 * this.heliceRotationSpeed; // Rotate the helice
        }
    

        if (this.state === "TAKING_OFF") {
            this.position.y += this.takeOffSpeed * delta_t;
    
            if (this.position.y >= this.targetTakeOffHeight) {
                this.position.y = this.targetTakeOffHeight;
                this.state = "MOVING";
            }
        }
        else if (this.state === "MOVING") {
            this.position.x += this.velocity.x * delta_t;
            this.position.z += this.velocity.z * delta_t;
        }
    }
    

    turn(v) {
        this.orientation += v;
    }

    accelerate(v) {
        // Increase/decrease speed while maintaining direction
        const currentSpeed = Math.sqrt(this.velocity.x ** 2 + this.velocity.z ** 2);
        let newSpeed = Math.max(0, currentSpeed + v);
        
        this.velocity.x = newSpeed * Math.sin(this.orientation);
        this.velocity.z = newSpeed * Math.cos(this.orientation);
    }

    display() {

        this.scene.pushMatrix();
        this.scene.translate(this.position.x, this.position.y+13, this.position.z); // Position the helicopter , in the spot where is alligned with the axis
        this.scene.rotate(this.orientation, 0, 1, 0);

        // Main body (ellipsoid)
        this.scene.pushMatrix();
        this.scene.scale(1, 1, 2); // Ellipsoid shape
        this.helicopterTexture.apply();
        this.body.display();
        this.scene.popMatrix();

        this.helicopterApperance.apply();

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

        // Helice Holder
        this.scene.pushMatrix();
        this.scene.rotate(Math.PI , 1, 0, 0); // Rotate to align the tail properly
        this.scene.scale(0.4,0.4,0.4);
        this.scene.translate(0, -40, 0.4);
        this.skid.display();
        this.scene.popMatrix();

        // Helice 1
        this.scene.pushMatrix();
        this.scene.rotate(this.heliceAngle, 0 , 1, 0); // Rotate the helice
        this.scene.translate(0, 12.2, 0);
        this.scene.scale(2,0.4,30);
        this.helices.display();
        this.scene.popMatrix();

        // Helice 2
        this.scene.pushMatrix();
        this.scene.rotate(this.heliceAngle, 0 , 1, 0); // Rotate the helice
        this.scene.translate(0, 13.2, 0);
        this.scene.rotate(Math.PI/2, 0, 1, 0);
        this.scene.scale(2,0.4,30);
        this.helices.display();
        this.scene.popMatrix();

        // Helice 3
        this.scene.pushMatrix();
        this.scene.rotate(this.heliceAngle * 5 , 1, 0, 0);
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

        this.scene.popMatrix(); // Pop the helicopter matrix
    }
}