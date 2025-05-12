#ifdef GL_ES
precision highp float;
#endif

attribute vec3 aVertexPosition;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;

uniform float timeFactor;

varying vec2 vTextureCoord;

void main() {
    vec3 pos = aVertexPosition;

    float wobble = sin(timeFactor + pos.y * 5.0) * 0.1;

    pos.x += wobble * (1.0 - pos.y);
    pos.z += cos(timeFactor + pos.y * 3.0) * 0.1;

    gl_Position = uPMatrix * uMVMatrix * vec4(pos, 1.0);
    vTextureCoord = aTextureCoord;
}
