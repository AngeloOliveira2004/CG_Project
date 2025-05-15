import { CGFinterface, dat } from '../lib/CGF.js';

/**
* MyInterface
* @constructor
*/
export class MyInterface extends CGFinterface {
    constructor() {
        super();
    }

    init(application) {
        // call CGFinterface init
        super.init(application);

        // init GUI. For more information on the methods, check:
        // https://github.com/dataarts/dat.gui/blob/master/API.md
        this.gui = new dat.GUI();

        const buildingFolder = this.gui.addFolder('🏢 Building Settings');
        buildingFolder.open(); // Optional: start with it open

        const helicopterFolder = this.gui.addFolder('🚁 Helicopter Settings')
        helicopterFolder.open(); // Optional: start with it open

        
        const missionFolder = this.gui.addFolder('🎖️ Mission Settings')
        missionFolder.open(); // Optional: start with it open

        const fireFolder = this.gui.addFolder('🔥 Fire Settings');
        fireFolder.open(); // Optional: start with it open

        const settingsFolder = this.gui.addFolder('⚙️ Settings');
        settingsFolder.open(); // Optional: start with it open
        

        this.scene.controls = {
            buildingWidth: 15,      // Initial value for building width
            floors: 3,              // Initial number of floors
            windowsPerFloor: 4,     // Initial number of windows per floor
            windowTexture: "textures/windowTextures/window2.jpg", // Initial window texture
            buildingColor: [0.92, 0.90, 0.87, 0.1], // Initial building color
        };

        this.scene.fireControls = {
            fireTrees: true, // Initial value for fire trees
        }

        this.scene.helicopterControls = {
            speedFactor: 1, // Speed factor for helicopter
        };

        const textures = [
            "Window 1",
            "Window 2",
            "Window 3"
        ];

        // Building settings

        buildingFolder.add(this.scene.controls, 'buildingWidth', 5, 30).step(1).name('Building Width').onChange(this.scene.onBuildingPropertyChanged.bind(this.scene));
        
        buildingFolder.add(this.scene.controls, 'floors', 1, 10).step(1).name('Number of Floors').onChange(this.scene.onBuildingPropertyChanged.bind(this.scene));
        
        buildingFolder.add(this.scene.controls, 'windowsPerFloor', 1, 10).step(1).name('Windows Per Floor').onChange(this.scene.onBuildingPropertyChanged.bind(this.scene));
        
        buildingFolder.add(this.scene.controls, 'windowTexture', textures).name('Window Texture').onChange(this.scene.onBuildingTextureColorChange.bind(this.scene));
        
        buildingFolder.addColor(this.scene.controls, 'buildingColor').name('Building Color').onChange(this.scene.onBuildingTextureColorChange.bind(this.scene));

        // Helicopter settings

        helicopterFolder.add(this.scene.helicopterControls, 'speedFactor', 0.1, 3).step(0.1).name('Speed Factor').onChange(this.scene.onHelicopterPropertyChanged.bind(this.scene));
        helicopterFolder.add(this.scene, 'followHeliCam').name('Follow Helicopter');

        // Mission settings

        missionFolder.add(this.scene, 'startMission').name('▶️ Start Mission');

        // Settings settings 

        settingsFolder.add(this.scene, 'soundsActivated').name('🔊 Sounds Activated');

        
        // Fire settings

        fireFolder.add(this.scene.fireControls, 'fireTrees').name('Set fire to trees').onChange(this.scene.onFirePropertyChanged.bind(this.scene));

        this.initKeys();
        
        return true;
    }

    initKeys() {
        // create reference from the scene to the GUI
        this.scene.gui = this;

        // disable the processKeyboard function
        this.processKeyboard = function () { };

        // create a named array to store which keys are being pressed
        this.activeKeys = {};
    }
    processKeyDown(event) {
        // called when a key is pressed down
        // mark it as active in the array
        this.activeKeys[event.code] = true;
    };

    processKeyUp(event) {
        // called when a key is released, mark it as inactive in the array
        this.activeKeys[event.code] = false;
    };

    isKeyPressed(keyCode) {
        // returns true if a key is marked as pressed, false otherwise
        return this.activeKeys[keyCode] || false;
    }

}