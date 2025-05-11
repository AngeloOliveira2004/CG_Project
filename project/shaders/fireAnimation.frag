#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;

uniform sampler2D uSampler;   // Base texture (e.g., flame)
uniform sampler2D uSampler2;  // Distortion or filter texture
uniform float timeFactor;

void main() {
    // Animate both textures in the same direction
    vec2 offset = vec2(timeFactor * 0.01, timeFactor * 0.01);

    // Sample both textures with animated offset
    vec4 color = texture2D(uSampler, vTextureCoord + offset);
    vec4 filter = texture2D(uSampler2, vTextureCoord + offset + vec2(0.1, 0.1));

    // Combine them — tweak the influence of filter as desired
    color += filter * 0.5;

    gl_FragColor = color;
}
