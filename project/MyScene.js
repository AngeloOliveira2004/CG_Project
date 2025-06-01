import { CGFscene, CGFcamera, CGFaxis , CGFappearance, CGFtexture ,CGFshader, CGFlight} from "../lib/CGF.js";
import { MyPlane } from "./MyPlane.js";
import { MySphere } from "./mainClasses/MySphere.js";
import { MyPanorama } from "./mainClasses/MyPanorama.js";
import { MyBuilding } from "./mainClasses/MyBuilding.js";
import { MyForest } from "./mainClasses/MyForest.js";
import { MyHeli } from "./mainClasses/MyHeli.js";
import { MyLake } from "./auxiliaryClasses/MyLake.js";
import { MyFire } from "./mainClasses/MyFire.js";

/**
 * MyScene
 * @constructor
 */
export class MyScene extends CGFscene {
  constructor() {
    super();
  }
  init(application) {
    super.init(application);

    this.initCameras();

    this.previousTime = 0;

    //Background color
    this.gl.clearColor(0, 0, 0, 1.0);

    this.gl.clearDepth(100.0);
    this.gl.enable(this.gl.DEPTH_TEST);
    this.gl.enable(this.gl.CULL_FACE);
    this.gl.depthFunc(this.gl.LEQUAL);

    this.enableTextures(true);

    this.setUpdatePeriod(50);
    
    this.currentPanoramaIndex = 0;    

    //Initialize scene objects
    this.axis = new CGFaxis(this, 20, 1);
    this.plane = new MyPlane(this, 64, 0, 20, 0, 20);
    this.sphere = new MySphere(this, 100, 32, 16); // radius is 100 , can adjust the slices and stacks later
    this.panorama = new MyPanorama(this, new CGFtexture(this, "textures/panorama1.jpg")); // Initial panorama texture
    this.building = new MyBuilding(this, 15, 3, 4, new CGFtexture(this, "textures/windowTextures/window1.jpg"), new CGFtexture(this, "textures/doorTexture/door.jpg") , new CGFtexture(this, "textures/signTexture/bombeiros.png") , new CGFtexture(this, "textures/helicopterTexture/heliport.jpg") , [0.92, 0.90, 0.87, 0.1]); // width , height , windows per floor , window texture , color
    this.helicopter = new MyHeli(this, [0.2, 0.2, 0.2, 0.2], 0, 0, 0); // Helicopter object
    this.lake = new MyLake(this, 3, 60); // Lake object

    this.followHeliCam = false;

    this.lakePosition = { x: -100, z: 40 };
    this.lakeRadius = 40;

    this.forestScaleFactor = 5; // Scale factor for the forest
    this.forestPosition = { x: 20 * this.forestScaleFactor, z: 20 * this.forestScaleFactor }; // Position of the forest
    this.forestWidth = 15 * this.forestScaleFactor;
    this.forestDepth = 15 * this.forestScaleFactor;

    this.scaleBuilding = 10;
    this.translationBuilding = -5;

    this.leaveTexture = new CGFtexture(this, "textures/treeTextures/treeLeaves.jpg"); 
    this.leaveMaterial = new CGFappearance(this);
    this.leaveMaterial.setTexture(this.leaveTexture);
    this.leaveMaterial.setTextureWrap('REPEAT', 'REPEAT');

    this.trunkTexture = new CGFtexture(this, "textures/treeTextures/treeTrunk.jpg"); 
    this.trunkMaterial = new CGFappearance(this);
    this.trunkMaterial.setTexture(this.trunkTexture);
    this.trunkMaterial.setTextureWrap('REPEAT', 'REPEAT');
    this.trunkMaterial.setAmbient(0.4, 0.3, 0.2, 1);
    
    this.fire1Texture = new CGFtexture(this, "textures/fireTextures/fire1.jpg");
    this.fire1Material = new CGFappearance(this);
    this.fire1Material.setTexture(this.fire1Texture);
    this.fire1Material.setTextureWrap('REPEAT', 'REPEAT');
    this.fire1Material.setAmbient(0.4, 0.3, 0.2, 1);
    this.fire1Material.setDiffuse(0.4, 0.3, 0.2, 1);
    this.fire1Material.setSpecular(0.4, 0.3, 0.2, 1);

    this.fire2Texture = new CGFtexture(this, "textures/fireTextures/fire2.jpg");
    this.fire2Material = new CGFappearance(this);
    this.fire2Material.setTexture(this.fire2Texture);
    this.fire2Material.setTextureWrap('REPEAT', 'REPEAT');
    this.fire2Material.setAmbient(0.4, 0.3, 0.2, 1);
    this.fire2Material.setDiffuse(0.4, 0.3, 0.2, 1);
    this.fire2Material.setSpecular(0.4, 0.3, 0.2, 1);

    this.fireTrees = false;

    this.sharedFire = new MyFire(this,[this.fire1Texture,this.fire2Texture]);

    this.heliportLightShader = new CGFshader(this.gl, "shaders/heliportLight.vert", "shaders/heliportLight.frag");
    this.heliportLightShader.setUniformsValues({ uBaseColor: [1.0, 1.0, 0.0, 1.0] });

    //Initialize fire shaders
    this.fireShader = new CGFshader(this.gl, "shaders/fireAnimation.vert", "shaders/fireAnimation.frag");
    this.fireShader.setUniformsValues({ uSampler: 0 });
    this.startTime = null;
    
    this.forest = new MyForest(
      this, 
      4, 5, 15, 15, 8, 15, 0.6, 1.2, 0.7, 10, [
      [0, 0.5, 0],          
      [0.1, 0.6, 0.1],      
      [0, 0.4, 0],          
      [0.2, 0.5, 0.1],      
      [0, 0.3, 0.1]         
      ],
      1.5, 
      this.leaveMaterial, 
      this.trunkMaterial,
      [this.fire1Material, this.fire2Material],
      this.fireShader,
      this.sharedFire
    ); 
    
    //Textures for plane
    this.planeTexture = new CGFtexture(this, "textures/grass.jpg");
    this.planeMaterial = new CGFappearance(this);
    this.planeMaterial.setTexture(this.planeTexture);
    this.planeMaterial.setTextureWrap('REPEAT', 'REPEAT');

    //Texture for sphere
    this.sphereTexture = new CGFtexture(this, "textures/earth.jpg");
    this.gl.texParameteri(this.sphereTexture.texture, this.gl.TEXTURE_MAG_FILTER, this.gl.NEAREST);
    this.sphereMaterial = new CGFappearance(this);
    this.sphereMaterial.setTexture(this.sphereTexture);
    this.sphereMaterial.setTextureWrap('REPEAT', 'REPEAT');

    //Sounds
    this.sounds = {
      loadBucket: new Audio("sounds/bucketLoaded.mp3"),
      turnOnHeli: new Audio("sounds/heliOn.mp3"),
      missionAccomplished: new Audio("sounds/missionAccomplish.mp3"),
      missionStarted: new Audio("sounds/missionStarting.mp3"),
      waterDrop: new Audio("sounds/waterDrop.mp3"),
      heliStart: new Audio("sounds/heliStart.mp3")
    };

    this.missionStarted = false;
    this.soundsActivated = true;
    this.sounds.turnOnHeli.loop = true;
    this.initLights();

  }
  
  initLights() {
  
    this.lights[0].setPosition(1, 1, 0.5, 0);
    this.lights[0].setAmbient(0.3, 0.3, 0.3, 1.0);
    this.lights[0].setDiffuse(1.0, 0.95, 0.8, 1.0);
    this.lights[0].setSpecular(1.0, 1.0, 1, 1.0);
    this.lights[0].enable();
    this.lights[0].update();

    this.lights[1].setPosition(0, 1, 0, 0);
    this.lights[1].setAmbient(0.1, 0.1, 0.2, 1.0);
    this.lights[1].setDiffuse(0.3, 0.3, 0.5, 1.0);
    this.lights[1].setSpecular(1, 1, 1, 1.0);
    this.lights[1].enable();
    this.lights[1].update();
    
  
  }

  initCameras() {
    this.camera = new CGFcamera(
      Math.PI/2,  // 90 degrees in radians - good starting point for panoramic views
      1,        // Near clipping plane
      5000,       // Far clipping plane - make sure this is larger than your sphere radius
      vec3.fromValues(0, 150, 150),  // Camera position - starting at center
      vec3.fromValues(0, 0, 1)  // Look at / target position - looking in -Z direction initially
    );
  }
  checkKeys() {
    var text = "Keys pressed: ";
    var keysPressed = false;

    // Check for key codes e.g. in https://keycode.info/
    if (this.gui.isKeyPressed("KeyW")) {
      if (this.helicopter.state == "MOVING") {
        this.helicopter.accelerate(1);
      }
      text += " W ";
      keysPressed = true;
    }

    if (this.gui.isKeyPressed("KeyS")) {
      if (this.helicopter.state == "MOVING") {
        this.helicopter.decelerate(1); // Break
      }
      text += " S ";
      keysPressed = true;
    }

    if (this.gui.isKeyPressed("KeyA")) {
      if (this.helicopter.state == "MOVING") {
        this.helicopter.turn(0.05);  // Rotate left
      }
      text += " A ";
      keysPressed = true;
    }

    if (this.gui.isKeyPressed("KeyD")) {
      if (this.helicopter.state == "MOVING") {
        this.helicopter.turn(-0.05); // Rotate right
      }
      text += " D ";
      keysPressed = true;
    }

    if (this.gui.isKeyPressed("KeyR")) {
      this.helicopter.position = { x: 0, y: 0, z: 0 };
      this.helicopter.orientation = 0;
      this.helicopter.velocity = { x: 0, y: 0, z: 0 };
      this.helicopter.state = "LANDED";

      this.helicopter.tilt = 0; // Reset tilt to 0 when landing
      this.helicopter.tiltTarget = 0; // Reset target tilt to 0 when landing

      text += " R ";
      keysPressed = true;
    }

    if (this.gui.isKeyPressed("KeyP")) {
      if (this.helicopter.state == "LANDED") {

        this.playSound(this.sounds.heliStart);

        setTimeout(() => {
          this.playSound(this.sounds.turnOnHeli);
        }, 3000);

        this.helicopter.state = "TAKING_OFF";
      }
    
      if (this.helicopter.state == "LOADING") {
        if (this.missionStarted) {
          this.playSound(this.sounds.loadBucket);
        }
        this.helicopter.state = "TAKING_OFF_WITH_WATER";
      }
    }       

    if (this.gui.isKeyPressed("KeyL")) {
      const overLake = this.helicopter.isHelicopterOverLake(this);
    
      if (this.helicopter.state == "MOVING") {
        if (overLake && this.helicopter.bucketIsEmpty()) {
          this.helicopter.state = "DESCENDING_TO_LOAD";
        } else if (!overLake && this.helicopter.bucketIsEmpty()) {
          this.helicopter.state = "RETURNING";
        }
      }
    }

    if (this.gui.isKeyPressed("KeyO")) {
      if (this.helicopter.bucketIsFilled() && this.helicopter.isHelicopterOverForest(this) && this.forest.isBurning()) {
        this.helicopter.emptyBucket();
        this.playSound(this.sounds.waterDrop);
        this.helicopter.startWaterDrop();

        if(this.missionStarted){
          setTimeout(() => {
            this.playSound(this.sounds.missionAccomplished);
          }, 7000);
        }

      }
    }
    
    if (keysPressed)
      console.log(text);
  }

  update(t) {
    if (this.previousTime == null)
      this.previousTime = t;

    let delta_t = (t - this.previousTime) / 1000.0;
    this.previousTime = t;

    if (this.startTimeShader == null) this.startTimeShader = t;
    let relativeTimeShader = (t - this.startTimeShader) / 1000.0;
    this.fireShader.setUniformsValues({ uTime: relativeTimeShader });

    this.checkKeys();
    this.helicopter.update(delta_t);
    this.building.update(t);

    if (this.building.heliportState === "takeoff" || this.building.heliportState === "landing") {
        if (this.startTime === null) this.startTime = t;
        const relativeTime = (t - this.startTime) / (200.0 / this.helicopter.speedFactor);
        this.heliportLightShader.setUniformsValues({ uTime: relativeTime });
    } else {
        this.heliportLightShader.setUniformsValues({ uTime: 0.0 });
    }


    for(let i = 0; i < this.forest.trees.length; i++) {
      let tree = this.forest.trees[i].tree;

      tree.update(delta_t);
    }

    this.forest.displayFires();

    if (this.followHeliCam) {
      const localPos = this.helicopter.position;
      const orientation = this.helicopter.orientation;
    
      // Apply building offset (like in helicopter display)
      const offsetY = this.building.getCurrentBuildingHeight() * 10;
      const offsetZ = this.scaleBuilding * this.translationBuilding;
    
      const worldPos = {
        x: localPos.x,
        y: localPos.y + offsetY,
        z: localPos.z + offsetZ
      };
    
      const offsetBack = 60;
      const offsetUp = 80;
    
      // Direction vector (local to world)
      const camX = worldPos.x - offsetBack * Math.sin(orientation);
      const camY = worldPos.y + offsetUp;
      const camZ = worldPos.z - offsetBack * Math.cos(orientation);
    
      this.camera.setPosition(vec3.fromValues(camX, camY, camZ));
      this.camera.setTarget(vec3.fromValues(worldPos.x, worldPos.y + 10, worldPos.z));
    }                 

  }

  setDefaultAppearance() {
    this.setAmbient(0.5, 0.5, 0.5, 1.0);
    this.setDiffuse(0.5, 0.5, 0.5, 1.0);
    this.setSpecular(0.5, 0.5, 0.5, 1.0);
    this.setShininess(10.0);
  }
  display() {
    // ---- BEGIN Background, camera and axis setup
    // Clear image and depth buffer everytime we update the scene
    this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
    this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
    // Initialize Model-View matrix as identity (no transformation
    this.updateProjectionMatrix();
    this.loadIdentity();
    // Apply transformations corresponding to the camera position relative to the origin
    this.applyViewMatrix();

    // Draw axis
    this.axis.display();

    this.setDefaultAppearance();

    this.lights[0].update();
    this.lights[1].update();

    // Draw the panorama
    this.panorama.display();
    
    // Draw the base plane
    this.pushMatrix();
    this.planeMaterial.apply();
    this.scale(400, 1, 400);
    this.rotate(-Math.PI / 2, 1, 0, 0);
    this.plane.display();
    this.popMatrix();

    // Code for sphere
    // this.sphereMaterial.apply();
    // this.pushMatrix();
    // this.translate(0, 5, 0);
    // this.sphere.display();
    // this.popMatrix();

    // Draw the building
    this.pushMatrix();
    this.scale(this.scaleBuilding, this.scaleBuilding, this.scaleBuilding);
    this.translate(0, 0, this.translationBuilding);
    this.building.display();
    this.popMatrix();

    
    // Draw the helicopter
    this.pushMatrix();
    let helicopterHeight = this.building.getCurrentBuildingHeight();
    this.translate(0, helicopterHeight*10, this.scaleBuilding*this.translationBuilding);
    this.helicopter.display();
    this.popMatrix();

    // Draw the forest
    this.pushMatrix();
    this.scale(this.forestScaleFactor, this.forestScaleFactor, this.forestScaleFactor);
    this.translate(this.forestPosition.x / this.forestScaleFactor, 0, this.forestPosition.z / this.forestScaleFactor);
    this.forest.display();
    this.forest.displayFires(this.previousTime);
    this.popMatrix();

    // Draw the lake
    this.pushMatrix();
    this.translate(this.lakePosition.x , 0.1, this.lakePosition.z);
    this.lake.display();
    this.popMatrix();
  }

  getAbsoluteGroundY() {
    const buildingHeight = this.building.getCurrentBuildingHeight();
    const buildingScaleY = 10;
    return -buildingHeight * buildingScaleY;
  }
  

  onBuildingPropertyChanged() {
    this.building.updateBuilding(this.controls);
  }

  onBuildingTextureColorChange() {
    this.building.updateBuildingColor(this.controls);
  }

  onHelicopterPropertyChanged() {
    this.helicopter.updateHeli(this.helicopterControls);
  }

  onPanoramaTextureChanged() {
    const value = this.panoramaControls.selectedPanoramaIndex;
    if (value === this.currentPanoramaIndex) return;

    this.currentPanoramaIndex = value;
    this.panorama.updatePanoramaTexture(this.panoramaControls);
  }

  playSound(sound){
    if (this.soundsActivated) {
        try {
            sound.play();
        } catch (e) {
            console.warn("Error playing sound:", e);
        }
    }
  }

  startMission() {
    try {
        this.playSound(this.sounds.missionStarted);
        this.missionStarted = true;
    } catch (e) {
        console.warn("Error playing mission sound:", e);
    }
  }

  onFirePropertyChanged(){
    if(this.fireControls.fireTrees){
      this.forest.setFire();
    }else{
      this.forest.extinguishAllFires();
    }
  }

  updateSoundVolumes() {
    for (const key in this.sounds) {
      const sound = this.sounds[key];
      sound.volume = this.soundsActivated ? 1 : 0;
    }
  }

  stopAllSounds() {
    for (const key in this.sounds) {
      const sound = this.sounds[key];
      sound.pause();
      sound.currentTime = 0;
    }
    this.missionStarted = false;
  }
  
  
}
