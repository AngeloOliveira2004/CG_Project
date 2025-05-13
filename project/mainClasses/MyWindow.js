import { CGFobject , CGFappearance , CGFtexture } from "../../lib/CGF.js";

export class MyWindow extends CGFobject {
    constructor(scene, width, height , texture) {
        super(scene);
        this.width = width;
        this.height = height;
        this.texture = texture;
         // ou qualquer textura tua
        this.scene.gl.texParameteri(this.texture, scene.gl.TEXTURE_MAG_FILTER, scene.gl.NEAREST);
        this.windowMaterial = new CGFappearance(scene);
        this.windowMaterial.setTexture(this.texture);
        this.windowMaterial.setTextureWrap('WRAP', 'WRAP');

        this.initBuffers();
    }

    display(useMaterial = true) {
        this.scene.pushMatrix();
    
        if (useMaterial) {
            this.windowMaterial.apply();
        }
    
        super.display();
        this.scene.popMatrix();
    }
    

    initBuffers() {
        const halfWidth = this.width / 2;
        const halfHeight = this.height / 2;

        this.vertices = [
            -halfWidth, -halfHeight, 0,  
             halfWidth, -halfHeight, 0,  
            -halfWidth,  halfHeight, 0,  
             halfWidth,  halfHeight, 0   
        ];

        this.indices = [
            0, 1, 2,
            1, 3, 2
        ];

        this.normals = [
            0, 0, 1,
            0, 0, 1,
            0, 0, 1,
            0, 0, 1
        ];

        this.texCoords = [
            0, 1,
            1, 1,
            0, 0,
            1, 0
        ];

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    updateTexture(newTexture){
        this.texture = newTexture;
        this.windowMaterial.setTexture(this.texture);
        this.windowMaterial.setTextureWrap('WRAP', 'WRAP');
    }
}
