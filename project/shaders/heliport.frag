#version 300 es
precision mediump float;

in vec2 vTexCoord;
out vec4 fragColor;

uniform sampler2D uTexture1; // "H"
uniform sampler2D uTexture2; // "UP" or "DOWN"
uniform float uMixFactor;

void main() {
    vec4 tex1 = texture(uTexture1, vTexCoord);
    vec4 tex2 = texture(uTexture2, vTexCoord);
    fragColor = mix(tex1, tex2, uMixFactor);
}
