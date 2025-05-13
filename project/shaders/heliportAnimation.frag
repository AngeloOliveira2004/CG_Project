// heliportAnimation.frag
precision mediump float;

uniform sampler2D uSampler0; // Base texture (H)
uniform sampler2D uSampler1; // Target texture (UP or DOWN)
uniform float mixFactor;

varying vec2 vTextureCoord;

void main() {
    vec4 base = texture2D(uSampler0, vTextureCoord);
    vec4 overlay = texture2D(uSampler1, vTextureCoord);
    float smoothFactor = smoothstep(0.0, 1.0, mixFactor);
    gl_FragColor = mix(base, overlay, smoothFactor);
}
