import { CGFobject, CGFappearance, CGFtexture} from '../../lib/CGF.js';
import { MyUnitCube } from "../auxiliaryClasses/MyUnitCube.js";
import { MyCylinder } from "../auxiliaryClasses/MyCylinder.js";
import { MyBucket } from '../auxiliaryClasses/MyBucket.js';
import { MySphere } from "./MySphere.js";
import { MyWaterDrop } from "../auxiliaryClasses/MyWaterDrop.js";

export class MyHeli extends CGFobject {
    constructor(scene, color , x , y , z) {
        super(scene);
        this.color = color || [0.8, 0.2, 0.2, 1];
        this.state = "LANDED"; // Starting state , helicopter is on top of the building
        this.targetTakeOffHeight = 20;
        this.takeOffAndLandingSpeed = 10;
        this.heliceRotationSpeed = 0.1; // Speed of the helice rotation
        this.heliceAngle = 0; // Angle of the helice rotation
        this.speedFactor = 1; // Default speed factor can be changed in the UI

        this.tilt = 0;               // current tilt value
        this.maxTilt = Math.PI / 18; // ~10 degrees
        this.tiltSpeed = 2;          // how fast tilt changes per second
        this.tiltTarget = 0;         // target tilt for smooth transitions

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

        this.heliportPosition = { x: x, y: y, z: z }; // Helicopter landing position
        this.readyToReturn = false; // Flag to check if the helicopter is ready to return (Which means it it is not moving)

        // Velocity vector
        this.velocity = { x: 0, y: 0, z: 0 };

        // Bucket
        this.bucket = new MyBucket(scene);

        this.waterDrop = new MyWaterDrop(scene);

        this.waterDropActive = false;
        this.waterDropY = 0;
        this.waterDropVelocity = -30; // units per second
        this.waterDropSquashed = false;

    }

    update(delta_t) {

        if (this.state === "TAKING_OFF" || this.state === "MOVING" || this.state === "RETURNING" || this.state === "LANDING") {
            this.heliceAngle += Math.PI / 2 * this.heliceRotationSpeed; // Rotate the helice
        }

        if (this.state === "TAKING_OFF") {
            if (this.scene.building.heliportState !== "takeoff") {
                this.setHeliportState("takeoff");
            }

            this.position.y += this.takeOffAndLandingSpeed * this.speedFactor * delta_t;
    
            if (this.position.y >= this.targetTakeOffHeight) {
                this.position.y = this.targetTakeOffHeight;
                this.state = "MOVING";
                this.setHeliportState("idle");
            }
        }
        else if (this.state === "MOVING") {
            this.position.x += this.velocity.x * delta_t;
            this.position.z += this.velocity.z * delta_t;
        }
        else if (this.state === "RETURNING") {
            const dx = this.heliportPosition.x - this.position.x;
            const dz = this.heliportPosition.z - this.position.z;
            const dist = Math.sqrt(dx * dx + dz * dz);
        
            const speed = Math.sqrt(this.velocity.x ** 2 + this.velocity.z ** 2);
        
            if (!this.readyToReturn) {
                // If the helicopter is not ready to return, it should decelerate
                if (speed > 0) {

                    this.decelerate(1);
        
                    this.position.x += this.velocity.x * delta_t;
                    this.position.z += this.velocity.z * delta_t;
                } else {
                    // It has stopped , so now is ready to go back
                    this.readyToReturn = true;
                }
            }else {
                // This is the case when the helicopter is ready to return , we first need to change it's direction to match the heliport direction in direct line

                if(!this.faceDirection(dx, dz, delta_t)) return;

                if (dist > 5) {
                    this.accelerate(1);
        
                    this.position.x += this.velocity.x * delta_t;
                    this.position.z += this.velocity.z * delta_t;
                } else {
                    // Reached heliport , change state to landing
                    this.position.x = this.heliportPosition.x;
                    this.position.z = this.heliportPosition.z;
                    this.velocity = { x: 0, y: -this.takeOffAndLandingSpeed * this.speedFactor, z: 0 };
                    this.readyToReturn = false;
                    this.state = "LANDING";
                    this.setHeliportState("landing");
                }
            }
        }        
        else if (this.state === "LANDING") {

            this.tilt = 0; // Reset tilt to 0 when landing
            this.tiltTarget = 0; // Reset target tilt to 0 when landing

            this.position.y += this.velocity.y * delta_t;

            this.heliceRotationSpeed = Math.max(0, this.heliceRotationSpeed - 0.08 * delta_t);

            if (this.position.y <= 0) {
                this.position.y = 0;
                this.velocity = { x: 0, y: 0, z: 0 };
                this.state = "LANDED";
                this.heliceRotationSpeed = 0.1; // Reset rotation speed
                this.setHeliportState("idle");
                this.scene.stopAllSounds();
            }
        }
        else if (this.state === "DESCENDING_TO_LOAD") {
            this.tiltTarget = 0;

            this.velocity = { x: 0, y: -this.takeOffAndLandingSpeed * this.speedFactor, z: 0 };
            this.position.y += this.velocity.y * delta_t;

            this.heliceAngle += Math.PI / 2 * this.heliceRotationSpeed;
          
            if (this.bucketTouchesWater()) {
              this.velocity = { x: 0, y: 0, z: 0 };
              this.state = "LOADING";
              this.bucket.fill();
            }
        }
        else if (this.state === "TAKING_OFF_WITH_WATER") {
            this.position.y += this.takeOffAndLandingSpeed * this.speedFactor * delta_t;
        
            this.heliceAngle += Math.PI / 2 * this.heliceRotationSpeed;
        
            if (this.position.y >= this.targetTakeOffHeight) {
                this.position.y = this.targetTakeOffHeight;
                this.state = "MOVING";
            }
        }
        else if (this.state === "LOADING") {
            this.heliceAngle += Math.PI / 2 * this.heliceRotationSpeed;
        }

        // Smooth tilt transition
        const tiltDiff = this.tiltTarget - this.tilt;
        const tiltStep = this.tiltSpeed * delta_t;

        if (Math.abs(tiltDiff) <= tiltStep) {
            this.tilt = this.tiltTarget;
        } else {
            this.tilt += Math.sign(tiltDiff) * tiltStep;
        }

        if (this.waterDropActive) {
            this.waterDrop.update(delta_t);
            if (this.waterDrop.isFinished()) {
                this.waterDropActive = false;
            }
        }               

    }
    
    turn(v) {
        this.orientation += v;

        // Made this part to make sure we also change the velocity direction
        const speed = Math.sqrt(this.velocity.x ** 2 + this.velocity.z ** 2);
        this.velocity.x = speed * Math.sin(this.orientation);
        this.velocity.z = speed * Math.cos(this.orientation);
    }
    

    accelerate(v) {
        // Increase speed while maintaining direction
        const factor = this.speedFactor || 1;
        const currentSpeed = Math.sqrt(this.velocity.x ** 2 + this.velocity.z ** 2);
        const newSpeed = Math.max(0, currentSpeed + v * factor);
    
        this.velocity.x = newSpeed * Math.sin(this.orientation);
        this.velocity.z = newSpeed * Math.cos(this.orientation);

        this.tiltTarget = this.maxTilt; // tilt forward
    }
    

    decelerate(v) {
        // Decrease speed while maintaining direction
        const factor = this.speedFactor || 1;
        const speed = Math.sqrt(this.velocity.x ** 2 + this.velocity.z ** 2);
        const newSpeed = Math.max(0, speed - v * factor);

        if (speed > 0) {
            const dirX = this.velocity.x / speed;
            const dirZ = this.velocity.z / speed;
            this.velocity.x = dirX * newSpeed;
            this.velocity.z = dirZ * newSpeed;
        }


        this.tiltTarget = -this.maxTilt; // tilt backward
    }
    

    faceDirection(dx, dz, delta_t) {
        const targetAngle = Math.atan2(dx, dz); // Poiting towards the heliport
        const angleDiff = targetAngle - this.orientation;
    
        // Correct the angle so it matches the PI to -PI range
        const correctedDiff = Math.atan2(Math.sin(angleDiff), Math.cos(angleDiff));
    
        const rotationSpeed = 2;
        const angleStep = rotationSpeed * delta_t;
    
        if (Math.abs(correctedDiff) <= angleStep) {
            this.orientation = targetAngle;
            return true;
        } else {
            this.orientation += Math.sign(correctedDiff) * angleStep;
            return false;
        }
    }

    updateHeli(controls) {
        this.speedFactor = controls.speedFactor;
    }   
    
    isHelicopterOverLake(scene) {
        const helicopterGlobalX = this.position.x;
        const helicopterGlobalZ = this.position.z + scene.scaleBuilding * scene.translationBuilding;
    
        const dx = helicopterGlobalX - scene.lakePosition.x;
        const dz = helicopterGlobalZ - scene.lakePosition.z;
    
        const distanceXZ = Math.sqrt(dx * dx + dz * dz);
        return distanceXZ < scene.lakeRadius;
    }

    isHelicopterOverForest(scene) {
        // Since forest now is like a rectangle we need to check if the helicopter is inside the rectangle , not only inside the radius

        const heliX = this.position.x;
        const heliZ = this.position.z + scene.scaleBuilding * scene.translationBuilding;
    
        const forestX = scene.forestPosition.x;
        const forestZ = scene.forestPosition.z;
        const halfWidth = scene.forestWidth / 2;
        const halfDepth = scene.forestDepth / 2;
    
        const inX = heliX >= (forestX - halfWidth) && heliX <= (forestX + halfWidth);
        const inZ = heliZ >= (forestZ - halfDepth) && heliZ <= (forestZ + halfDepth);
    
        return inX && inZ;
    }    
    

    bucketIsEmpty() {
        return this.bucket.isEmpty();
    }

    bucketTouchesWater() {
        const worldY = this.position.y + 13 - 22;
        const groundY = this.scene.getAbsoluteGroundY();
        return worldY <= groundY + 0.5;
    }

    bucketIsFilled() {
        return !this.bucket.isEmpty();
    }
      
    emptyBucket() {
        this.bucket.empty();
    }

    startWaterDrop() {
        this.waterDropActive = true;
        const dropX = this.position.x;
        const dropY = this.position.y + 13 - 22;
        const dropZ = this.position.z;
        console.log("Drop position: ", dropX, dropY, dropZ);
        this.waterDrop.reset(dropX, dropY, dropZ);
    }    
      
    display() {

        this.scene.pushMatrix();
        this.scene.translate(this.position.x, this.position.y+13, this.position.z); // Position the helicopter , in the spot where is alligned with the axis
        this.scene.rotate(this.orientation, 0, 1, 0);
        this.scene.rotate(this.tilt, 1, 0, 0); // Apply pitch (tilt)


        // Main body (ellipsoid)
        this.scene.pushMatrix();
        this.scene.scale(1, 1, 2); // Ellipsoid shape
        this.helicopterTexture.apply();
        this.body.display();
        this.scene.popMatrix();

        // Bucket
        if (this.state !== "TAKING_OFF" && this.state !== "LANDING" && this.state !== "LANDED") {
            // Generate the bucket

            this.scene.pushMatrix();
        
            this.scene.translate(0, -22, 0);
            this.scene.scale(5, 4, 5);

            this.bucket.display();
        
            this.scene.popMatrix();

            // Generate the cables holding the bucket

            this.helicopterApperance.apply();
            
            this.scene.pushMatrix();
            this.scene.translate(0, -13, 0);
                    
            const cablePositions = [
                [-3, 0, -3],
                [-3, 0,  3],
                [ 3, 0, -3],
                [ 3, 0,  3],
            ];
            
            for (let pos of cablePositions) {
                this.scene.pushMatrix();
                this.scene.translate(pos[0], -4.5, pos[2]);
                this.scene.scale(0.3, 1, 0.3); // Scale down the cable
                this.skid.display();
                this.scene.popMatrix();
            }

            this.scene.popMatrix();
        }
        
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

        if (this.waterDropActive) {
            this.waterDrop.display();
        }
    }
    
    setHeliportState(state) {
        if (this.scene.building && typeof this.scene.building.setHeliportState === 'function') {
            this.scene.building.setHeliportState(state);
        }
    }
    
}