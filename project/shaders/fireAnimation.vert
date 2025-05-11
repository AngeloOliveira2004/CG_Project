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

// Simple pseudo-random function
float rand(vec2 co) {
    return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
}

// Improved noise function that doesn't rely on texture sampling
float noise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    
    // Quintic interpolation
    vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    
    float n000 = rand(i.xy + i.z * 0.1);
    float n100 = rand((i + vec3(1.0, 0.0, 0.0)).xy + i.z * 0.1);
    float n010 = rand((i + vec3(0.0, 1.0, 0.0)).xy + i.z * 0.1);
    float n110 = rand((i + vec3(1.0, 1.0, 0.0)).xy + i.z * 0.1);
    float n001 = rand(i.xy + (i.z + 1.0) * 0.1);
    float n101 = rand((i + vec3(1.0, 0.0, 1.0)).xy + (i.z + 1.0) * 0.1);
    float n011 = rand((i + vec3(0.0, 1.0, 1.0)).xy + (i.z + 1.0) * 0.1);
    float n111 = rand((i + vec3(1.0, 1.0, 1.0)).xy + (i.z + 1.0) * 0.1);
    
    // Tri-linear interpolation
    float nx00 = mix(n000, n100, u.x);
    float nx10 = mix(n010, n110, u.x);
    float nx01 = mix(n001, n101, u.x);
    float nx11 = mix(n011, n111, u.x);
    
    float nxy0 = mix(nx00, nx10, u.y);
    float nxy1 = mix(nx01, nx11, u.y);
    
    return mix(nxy0, nxy1, u.z);
}

void main() {
    vPosition = aVertexPosition;
    vHeight = clamp(aVertexPosition.y, 0.0, 1.0);
    
    // Multi-frequency noise for more organic movement
    float n1 = noise(vec3(aVertexPosition * 5.0 + timeFactor * 0.5));
    float n2 = noise(vec3(aVertexPosition * 10.0 + timeFactor * 1.0));
    float n3 = noise(vec3(aVertexPosition * 20.0 + timeFactor * 2.0));
    
    float combinedNoise = n1 * 0.5 + n2 * 0.3 + n3 * 0.2;
    
    // Enhanced flame movement with turbulence
    vec3 displacement = vec3(
        combinedNoise * 0.5 * pow(vHeight, 2.0),
        abs(combinedNoise) * 0.4 * vHeight,
        combinedNoise * 0.5 * vHeight
    );
    
    // Add upward pulsing that varies with height
    float pulse = sin(timeFactor * 3.0 + aVertexPosition.x * 5.0) * 
                 0.2 * smoothstep(0.0, 0.5, vHeight);
    displacement.y += pulse;
    
    // Apply more movement at the edges
    float edgeFactor = length(aVertexPosition.xz) / 0.5;
    displacement.xz *= mix(0.8, 1.5, edgeFactor);
    
    // Scale vertices with height-based adjustment
    vec3 scaledPosition = aVertexPosition * 1.5;
    
    // Apply slight twist based on height and time
    float twistAngle = vHeight * 0.5 * sin(timeFactor * 1.2);
    float cosA = cos(twistAngle);
    float sinA = sin(twistAngle);
    vec3 twistedPos = scaledPosition;
    twistedPos.x = scaledPosition.x * cosA - scaledPosition.z * sinA;
    twistedPos.z = scaledPosition.x * sinA + scaledPosition.z * cosA;
    
    vec3 animatedPosition = twistedPos + displacement;
    
    // Texture coordinates with subtle movement
    vTextureCoord = aTextureCoord;
    vTextureCoord.x += sin(timeFactor * 0.3 + aVertexPosition.y * 3.0) * 0.02;
    vTextureCoord.y += cos(timeFactor * 0.4 + aVertexPosition.x * 2.0) * 0.03;
    
    // More dynamic intensity calculation
    vIntensity = 0.8 + 0.2 * sin(timeFactor * 5.0 + aVertexPosition.y * 8.0);
    vIntensity *= 0.9 + 0.1 * noise(vec3(aVertexPosition * 3.0 + timeFactor * 0.7));
    
    gl_Position = uPMatrix * uMVMatrix * vec4(animatedPosition, 1.0);
}