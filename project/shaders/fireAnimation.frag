#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;

uniform sampler2D uSampler;
uniform sampler2D uSampler2;
uniform float timeFactor;

void main() {
    // Animate both textures in the same direction
    vec2 offset = vec2(timeFactor * 0.01, timeFactor * 0.01);

    // Sample both textures with animated offset
    vec4 color = texture2D(uSampler, vTextureCoord + offset);
    vec4 filter = texture2D(uSampler2, vTextureCoord + offset + vec2(0.1, 0.1));

    // Combine them 
    color += filter * 0.5;

    gl_FragColor = color;
}
