attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix; //Model View Matrix
uniform mat4 uPMatrix; //Projection Matrix
uniform mat4 uNMatrix; //Normal Transformation Matrix

uniform float timeFactor; // A uniform variable for time-based animation

varying vec4 coords; 


void main() {

	gl_Position = uPMatrix * uMVMatrix * vec4(aVertexPosition , 1.0);

    coords = gl_Position;
}