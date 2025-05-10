#ifdef GL_ES
precision highp float;
#endif

attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uNMatrix;
uniform float timeFactor; // Tempo para animar

varying vec4 coords;

void main() {
    // Introduzir uma oscilação baseada no tempo
    float oscillation = sin(timeFactor * 3.0 + aVertexPosition.y * 5.0 + aVertexPosition.x * 10.0) * 0.1;

    // Pequena deslocação no eixo X para simular o movimento da chama
    vec3 animatedPosition = aVertexPosition + vec3(oscillation, 0.0, 0.0);

    gl_Position = uPMatrix * uMVMatrix * vec4(animatedPosition, 1.0);

    coords = gl_Position;
}

