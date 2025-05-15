import { CGFobject, CGFshader } from '../../lib/CGF.js';
import { MyWindow } from './MyWindow.js';

export class MyHeliport extends CGFobject {
    constructor(scene, textures) {
        super(scene);

        this.scene = scene;
        this.textures = textures;

        this.currentAltKey = "UP";
        this.window = new MyWindow(scene, 0.6, 0.6, this.textures.H);

        this.shader = new CGFshader(scene.gl, "shaders/heliport.vert", "shaders/heliport.frag");
        this.shader.setUniformsValues({ uMixFactor: 0 });

        this.mixFactor = 0;
        this.targetMix = 0;
        this.transitionSpeed = 0.1;
    }

    setState(state) {
        if (state === "takeoff") {
            this.currentAltKey = "UP";
            this.targetMix = 1;
        } else if (state === "landing") {
            this.currentAltKey = "DOWN";
            this.targetMix = 1;
        } else {
            this.targetMix = 0;
        }
    }


    update() {
        if (Math.abs(this.mixFactor - this.targetMix) > 0.01) {
            this.mixFactor += (this.targetMix - this.mixFactor) * this.transitionSpeed;
            this.shader.setUniformsValues({ uMixFactor: this.mixFactor });
        }
    }

    
    display() {
        this.scene.setActiveShader(this.shader);

        this.textures.H.bind(0);
        this.textures[this.currentAltKey].bind(1);

        this.shader.setUniformsValues({
            uTexture1: 0,
            uTexture2: 1,
            uMixFactor: this.mixFactor
        });

        this.window.display();

        this.scene.setActiveShader(this.scene.defaultShader);
    }
}
