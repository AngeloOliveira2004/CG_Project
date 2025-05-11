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
varying vec2 vTextureCoord;
varying float vIntensity;
varying float vHeight;
varying vec3 vPosition;

// Improved noise function with better smoothing
float hash(float n) {
    return fract(sin(n) * 43758.5453);
}

float noise(vec3 x) {
    // Setup grid
    vec3 p = floor(x);
    vec3 f = fract(x);
    
    // Smooth interpolation function (quintic)
    f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    
    // Grid point indices
    float n = p.x + p.y * 57.0 + p.z * 113.0;
    
    // Interpolate between corner values
    float res = mix(
        mix(
            mix(hash(n + 0.0), hash(n + 1.0), f.x),
            mix(hash(n + 57.0), hash(n + 58.0), f.x),
            f.y),
        mix(
            mix(hash(n + 113.0), hash(n + 114.0), f.x),
            mix(hash(n + 170.0), hash(n + 171.0), f.x),
            f.y),
        f.z);
    
    return res;
}

// FBM (Fractal Brownian Motion) for more detail in the noise
float fbm(vec3 x) {
    float v = 0.0;
    float a = 0.5;
    vec3 shift = vec3(100.0);
    
    // Add noise at different frequencies and amplitudes
    for (int i = 0; i < 5; ++i) {
        v += a * noise(x);
        x = x * 2.0 + shift;
        a *= 0.5;
    }
    
    return v;
}

void main() {
    vPosition = aVertexPosition;
    vHeight = smoothstep(0.0, 1.0, aVertexPosition.y);
    
    // Base animation time with different speeds
    float baseTime = timeFactor * 1.5;
    
    // Calculate smooth, continuous noise values
    float fbm1 = fbm(vec3(aVertexPosition.x * 2.0, aVertexPosition.y + baseTime * 0.7, aVertexPosition.z * 2.0));
    float fbm2 = fbm(vec3(aVertexPosition.x * 3.0 + 17.0, aVertexPosition.y * 1.5 + baseTime * 0.9, aVertexPosition.z * 3.0 + 17.0));
    
    // Create fluid, non-teleporting displacement
    vec3 displacement = vec3(0.0);
    
    // Side-to-side movement (more pronounced at the top)
    displacement.x = sin(baseTime * 1.7 + aVertexPosition.y * 3.0 + fbm1 * 5.0) * 0.15 * vHeight;
    
    // Forward/backward movement
    displacement.z = cos(baseTime * 1.5 + aVertexPosition.y * 2.5 + fbm2 * 5.0) * 0.15 * vHeight;
    
    // Vertical stretching/pulsing (subtle)
    float verticalPulse = sin(baseTime * 0.5 + fbm1 * 3.0) * 0.1 + 0.9;
    
    // Apply smooth height variation that preserves the base position
    vec3 scaledPosition = aVertexPosition;
    scaledPosition.y *= mix(1.0, verticalPulse + fbm2 * 0.3, vHeight);
    
    // Apply continuous twist (more pronounced at the top)
    float twistFactor = vHeight * sin(baseTime * 0.8 + fbm1 * 2.0) * 0.6;
    float cosT = cos(twistFactor);
    float sinT = sin(twistFactor);
    
    vec3 twistedPos = scaledPosition;
    twistedPos.x = scaledPosition.x * cosT - scaledPosition.z * sinT;
    twistedPos.z = scaledPosition.x * sinT + scaledPosition.z * cosT;
    
    // Combine all transformations
    vec3 finalPosition = twistedPos + displacement;
    
    // Add subtle thickness variation (outward bulging)
    finalPosition.xz *= 1.0 + 0.2 * sin(baseTime * 2.0 + aVertexPosition.y * 5.0) * vHeight;
    
    // Enhanced flickering at the edges
    float edgeFactor = length(aVertexPosition.xz);
    float edgeFlicker = fbm(vec3(edgeFactor * 10.0, baseTime * 3.0, 0.0)) * vHeight;
    finalPosition.xz += finalPosition.xz * edgeFlicker * 0.15;
    
    // Animate texture coordinates for subtle internal movement
    vTextureCoord = aTextureCoord;
    vTextureCoord.x += sin(baseTime * 0.8 + vHeight * 4.0) * 0.03;
    vTextureCoord.y += cos(baseTime * 0.7 + fbm1 * 2.0) * 0.04;
    
    // Vary intensity based on height and time for flickering effect
    vIntensity = 0.7 + 0.3 * fbm(vec3(vHeight * 5.0, baseTime * 2.0, fbm2 * 3.0));
    
    gl_Position = uPMatrix * uMVMatrix * vec4(finalPosition, 1.0);
}
