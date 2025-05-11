#ifdef GL_ES
precision highp float;
#endif

attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uNMatrix;
uniform float timeFactor;

// New deformation uniforms
uniform float flameWaviness;  // Overall deformation amount
uniform float flameSpeed;     // Animation speed
uniform float flameChaos;     // Randomness factor

varying vec2 vTextureCoord;
varying float vIntensity;
varying float vHeight;
varying vec3 vPosition;

// Improved noise function for organic deformation
float noise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f*f*(3.0-2.0*f);
    
    float n = i.x + i.y*57.0 + i.z*113.0;
    float a = fract(sin(n)*43758.5453);
    float b = fract(sin(n+1.0)*43758.5453);
    float c = fract(sin(n+57.0)*43758.5453);
    float d = fract(sin(n+58.0)*43758.5453);
    
    return mix(mix(a,b,f.x), mix(c,d,f.x), f.y);
}

void main() {
    vPosition = aVertexPosition;
    vHeight = clamp(aVertexPosition.y, 0.0, 1.0);
    
    // Base deformation parameters
    float time = timeFactor * flameSpeed;
    float chaos = flameChaos * (0.5 + noise(vec3(vPosition.x, 0.0, vPosition.z)));
    
    // Calculate multiple noise layers for organic deformation
    float n1 = noise(vec3(vPosition.x * 2.0, vPosition.y * 3.0 + time, vPosition.z * 2.0));
    float n2 = noise(vec3(vPosition.x * 4.0 - time, vPosition.y * 5.0, vPosition.z * 4.0 + time));
    float n3 = noise(vec3(vPosition.x * 1.0 + time, vPosition.y * 2.0 - time, vPosition.z * 1.0));
    
    // Combine noise layers
    float combinedNoise = (n1 * 0.6 + n2 * 0.3 + n3 * 0.1) * chaos;
    
    // Create actual vertex deformation (not just rotation)
    vec3 deformedPosition = aVertexPosition;
    
    // Horizontal deformation (more pronounced at top)
    deformedPosition.x += sin(time + vPosition.y * 5.0) * 0.3 * vHeight * flameWaviness;
    deformedPosition.x *= 1.0 + combinedNoise * 0.5;
    
    // Vertical stretching and compression
    deformedPosition.y *= 1.0 + (sin(time * 1.5) * 0.3 + 0.3) * vHeight;
    deformedPosition.y += combinedNoise * 0.2 * vHeight;
    
    // Depth deformation
    deformedPosition.z += cos(time * 0.7 + vPosition.y * 4.0) * 0.2 * vHeight * flameWaviness;
    deformedPosition.z *= 1.0 + combinedNoise * 0.3;
    
    // Edge curling effect
    float edgeFactor = length(aVertexPosition.xz);
    deformedPosition.xz *= 1.0 + edgeFactor * 0.5 * sin(time * 2.0 + vPosition.y * 6.0) * flameWaviness;
    
    // Apply transformations
    vTextureCoord = aTextureCoord;
    vIntensity = 0.8 + 0.2 * sin(time * 3.0 + vPosition.y * 8.0);
    
    gl_Position = uPMatrix * uMVMatrix * vec4(deformedPosition, 1.0);
}