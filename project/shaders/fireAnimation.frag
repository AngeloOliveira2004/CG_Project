#ifdef GL_ES
precision highp float;
#endif

uniform float timeFactor;
uniform sampler2D uSampler;

varying vec2 vTextureCoord;
varying float vIntensity;
varying float vHeight;
varying vec3 vPosition;

// Improved noise function with better variation
float noise(vec2 st) {
    return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}

// More complex noise for better fire patterns
float fbm(vec2 p) {
    float f = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 4; i++) {
        f += amplitude * noise(p);
        p *= 2.0;
        amplitude *= 0.5;
    }
    return f;
}

void main() {
    // Calculate distance from center with some noise variation
    vec2 uv = vPosition.xz * 2.0;
    float distFromCenter = length(uv) * (0.9 + 0.1 * noise(uv + timeFactor * 0.5));
    
    // Base color gradient - more natural fire colors
    vec3 baseColor = mix(
        mix(
            vec3(1.0, 0.3, 0.0),  // Deep red at very bottom
            vec3(1.0, 0.5, 0.1),   // Orange in lower middle
            smoothstep(0.1, 0.4, vHeight)
        ),
        mix(
            vec3(1.0, 0.7, 0.2),   // Bright orange in upper middle
            vec3(1.0, 0.9, 0.5),   // Yellow-white at top
            smoothstep(0.6, 0.9, vHeight)
        ),
        smoothstep(0.3, 0.7, vHeight)
    );
    
    // Add blue tint at the very base for more realism
    if (vHeight < 0.15) {
        baseColor = mix(vec3(0.2, 0.3, 1.0), baseColor, smoothstep(0.05, 0.15, vHeight));
    }
    
    // Create dynamic noise patterns for flicker
    float noise1 = fbm(uv * 8.0 + vec2(timeFactor * 0.3, timeFactor * 0.2));
    float noise2 = fbm(uv * 4.0 - vec2(timeFactor * 0.4, timeFactor * 0.1));
    float dynamicNoise = mix(noise1, noise2, 0.5);
    
    // Apply noise to create more organic flame shapes
    float flameShape = smoothstep(0.3, 0.8, dynamicNoise) * 
                      (1.0 - smoothstep(0.7, 1.0, distFromCenter));
    
    // Final color with intensity variations
    vec3 color = baseColor * (0.8 + 0.2 * dynamicNoise) * flameShape;
    
    // Hot spots with more control over whiteness
    float hotspot = pow(1.0 - distFromCenter, 2.0) * pow(vHeight, 1.5);
    color = mix(color, vec3(1.0), hotspot * 0.6 * (0.8 + 0.2 * noise1));
    
    // Smoke effect at edges
    float smokeFactor = smoothstep(0.7, 0.9, distFromCenter);
    color = mix(color, vec3(0.3, 0.3, 0.3), smokeFactor * 0.5);
    
    // Alpha calculation with more natural falloff
    float baseAlpha = (0.4 + 0.6 * vHeight) * 
                     (1.0 - smoothstep(0.6, 1.0, distFromCenter));
    float alpha = baseAlpha * (0.8 + 0.2 * dynamicNoise);
    
    // Optional texture blending
    // vec4 texColor = texture2D(uSampler, vTextureCoord);
    // color = mix(color, texColor.rgb, 0.2);
    
    gl_FragColor = vec4(color, alpha);
}