#version 300 es
precision mediump float;

uniform float uTime;
uniform vec4 uBaseColor;

out vec4 fragColor;

void main(void) {
    float intensity = 0.5 + 0.5 * sin(uTime); // Smooth glow 0.0 to 1.0
    fragColor = vec4(uBaseColor.rgb * intensity, 1.0);
}
