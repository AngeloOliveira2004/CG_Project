import { CGFobject, CGFshader } from '../../lib/CGF.js';
import { MyWindow } from './MyWindow.js';

export class MyHeliport extends CGFobject {
    constructor(scene, textures) {
        super(scene);

        this.scene = scene;
        this.textures = textures;

        this.goingUp = true;
        this.hasTransition = false;
        this.forceReturnToH = false;

        this.currentAltKey = "UP";
        this.window = new MyWindow(scene, 0.6, 0.6, this.textures.H);

        this.shader = new CGFshader(scene.gl, "shaders/heliport.vert", "shaders/heliport.frag");
        this.shader.setUniformsValues({ uMixFactor: 0 });

        this.mixFactor = 0;
        this.transitionSpeed = 0.2;
    }

    setState(state) {
        if (state === "takeoff") {
            this.currentAltKey = "UP";
            this.hasTransition = true;
            this.forceReturnToH = false;
        } else if (state === "landing") {
            this.currentAltKey = "DOWN";
            this.hasTransition = true;
            this.forceReturnToH = false;
        } else {
            this.hasTransition = false;
            this.forceReturnToH = true; // Trigger return to H
        }
    }

    update() {
        // Case 1: Transition is active (blinking between H and alt)
        if (this.hasTransition) {
            const direction = this.goingUp ? 1 : -1;
            this.mixFactor += direction * this.transitionSpeed * (this.goingUp ? (1 - this.mixFactor) : this.mixFactor);

            if (this.mixFactor >= 0.99) {
                this.mixFactor = 1;
                this.goingUp = false;
            } else if (this.mixFactor <= 0.01) {
                this.mixFactor = 0;
                this.goingUp = true;
            }
        }

        // Case 2: Return back to H when idle
        else if (this.forceReturnToH && this.mixFactor > 0.01) {
            this.mixFactor -= this.transitionSpeed * this.mixFactor;
            if (this.mixFactor < 0.01) {
                this.mixFactor = 0;
                this.forceReturnToH = false;
            }
        }

        this.shader.setUniformsValues({ uMixFactor: this.mixFactor });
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
