// fireAnimation.vert
precision mediump float;

attribute vec3 aVertexPosition;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform float uTime;
uniform float uFlameOffset;

varying vec2 vTextureCoord;

void main() {
    vec3 pos = aVertexPosition;

    if (pos.y > 0.4) {
        pos.x += 0.05 * sin(uTime * 5.0 + pos.y * 10.0 + uFlameOffset);
        pos.y += 0.025 * sin(uTime * 10.0 + pos.x * 15.0 + uFlameOffset);
    }

    gl_Position = uPMatrix * uMVMatrix * vec4(pos, 1.0);
    vTextureCoord = aTextureCoord;
}
