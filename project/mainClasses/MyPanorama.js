import { CGFobject, CGFappearance, CGFtexture} from "../../lib/CGF.js";
import { MySphere } from "./MySphere.js";


export class MyPanorama extends CGFobject {
    constructor(scene, texture) {
        super(scene);
        this.scene = scene;
        
        // Create the appearance with emissive only
        this.material = new CGFappearance(scene);
        this.material.setEmission(1, 1, 1, 1);
        this.material.setAmbient(0, 0, 0, 1);
        this.material.setDiffuse(0, 0, 0, 1);
        this.material.setSpecular(0, 0, 0, 1);
        this.material.setTexture(texture);
        this.material.setTextureWrap('CLAMP_TO_EDGE', 'CLAMP_TO_EDGE');
        
        // Create an inverted sphere with a large radius
        this.sphere = new MySphere(scene, 200, 50, 50, true); // Pass true for inverted
    }
    
    display() {
        this.scene.pushMatrix();
    
        // Move to camera position
        const camPos = this.scene.camera.position;
        this.scene.translate(camPos[0], camPos[1], camPos[2]);
    
        this.scene.gl.depthMask(false);                // Don't write to depth buffer
        this.scene.gl.enable(this.scene.gl.CULL_FACE); // Make sure culling is enabled
        this.scene.gl.cullFace(this.scene.gl.FRONT);   // Cull front faces (so back faces render)
    
        this.material.apply();
        this.sphere.display();
    
        // Restore default state
        this.scene.gl.cullFace(this.scene.gl.BACK);
        this.scene.gl.depthMask(true);
    
        this.scene.popMatrix();
    }

    updatePanoramaTexture(controls) {
        const panoramaValue = parseInt(controls.selectedPanoramaIndex);
        const newTexturePath = `textures/panorama${panoramaValue + 1}.jpg`;
        const newTexture = new CGFtexture(this.scene, newTexturePath);
        this.material.setTexture(newTexture);
    }
    
        

    
}