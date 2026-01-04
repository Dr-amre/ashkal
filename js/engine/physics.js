/* ===================================================
   ASHKAL - Physics Engine
   Physics simulation for typography animations
   =================================================== */

class PhysicsEngine {
    constructor() {
        this.gravity = { x: 0, y: 980 }; // Pixels per second squared
        this.friction = 0.98;
        this.bounciness = 0.7;
        this.windForce = { x: 0, y: 0 };
        this.particles = [];
    }

    /**
     * Apply gravity to a letter/particle
     */
    applyGravity(letter, deltaTime) {
        if (!letter.velocity) {
            letter.velocity = { x: 0, y: 0 };
        }

        letter.velocity.x += this.gravity.x * deltaTime;
        letter.velocity.y += this.gravity.y * deltaTime;
    }

    /**
     * Apply wind force
     */
    applyWind(letter, deltaTime) {
        if (!letter.velocity) {
            letter.velocity = { x: 0, y: 0 };
        }

        letter.velocity.x += this.windForce.x * deltaTime;
        letter.velocity.y += this.windForce.y * deltaTime;
    }

    /**
     * Apply friction
     */
    applyFriction(letter) {
        if (!letter.velocity) return;

        letter.velocity.x *= this.friction;
        letter.velocity.y *= this.friction;
    }

    /**
     * Update position based on velocity
     */
    updatePosition(letter, deltaTime) {
        if (!letter.velocity) return;

        letter.offsetX += letter.velocity.x * deltaTime;
        letter.offsetY += letter.velocity.y * deltaTime;
    }

    /**
     * Check and handle boundary collision
     */
    checkBoundaries(letter, bounds) {
        const { minX, maxX, minY, maxY } = bounds;
        const x = letter.x + letter.offsetX;
        const y = letter.y + letter.offsetY;
        const halfWidth = letter.width / 2;

        // Left/Right boundaries
        if (x - halfWidth < minX) {
            letter.offsetX = minX - letter.x + halfWidth;
            letter.velocity.x *= -this.bounciness;
        } else if (x + halfWidth > maxX) {
            letter.offsetX = maxX - letter.x - halfWidth;
            letter.velocity.x *= -this.bounciness;
        }

        // Top/Bottom boundaries
        if (y < minY) {
            letter.offsetY = minY - letter.y;
            letter.velocity.y *= -this.bounciness;
        } else if (y > maxY) {
            letter.offsetY = maxY - letter.y;
            letter.velocity.y *= -this.bounciness;
        }
    }

    /**
     * Spring force towards original position
     */
    applySpring(letter, stiffness = 0.1, damping = 0.8) {
        if (!letter.velocity) {
            letter.velocity = { x: 0, y: 0 };
        }

        // Force towards original position
        const forceX = -letter.offsetX * stiffness;
        const forceY = -letter.offsetY * stiffness;

        letter.velocity.x = (letter.velocity.x + forceX) * damping;
        letter.velocity.y = (letter.velocity.y + forceY) * damping;

        letter.offsetX += letter.velocity.x;
        letter.offsetY += letter.velocity.y;
    }

    /**
     * Magnetic attraction/repulsion to a point
     */
    applyMagneticForce(letter, point, strength = 100, isAttraction = true) {
        const dx = point.x - (letter.x + letter.offsetX);
        const dy = point.y - (letter.y + letter.offsetY);
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 1) return;

        // Inverse square law
        let force = strength / (distance * distance);
        force = Math.min(force, 50); // Cap the force

        if (!isAttraction) force = -force;

        const angle = Math.atan2(dy, dx);

        if (!letter.velocity) {
            letter.velocity = { x: 0, y: 0 };
        }

        letter.velocity.x += Math.cos(angle) * force;
        letter.velocity.y += Math.sin(angle) * force;
    }

    /**
     * Repulsion between letters
     */
    applyLetterRepulsion(letters, strength = 50, minDistance = 20) {
        for (let i = 0; i < letters.length; i++) {
            for (let j = i + 1; j < letters.length; j++) {
                const a = letters[i];
                const b = letters[j];

                const dx = (b.x + b.offsetX) - (a.x + a.offsetX);
                const dy = (b.y + b.offsetY) - (a.y + a.offsetY);
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < minDistance && distance > 0) {
                    const force = (minDistance - distance) / minDistance * strength;
                    const angle = Math.atan2(dy, dx);

                    if (!a.velocity) a.velocity = { x: 0, y: 0 };
                    if (!b.velocity) b.velocity = { x: 0, y: 0 };

                    a.velocity.x -= Math.cos(angle) * force;
                    a.velocity.y -= Math.sin(angle) * force;
                    b.velocity.x += Math.cos(angle) * force;
                    b.velocity.y += Math.sin(angle) * force;
                }
            }
        }
    }

    /**
     * Orbit around a point
     */
    applyOrbit(letter, center, radius, speed, time) {
        const angle = time * speed + (letter.index || 0) * 0.5;

        letter.offsetX = Math.cos(angle) * radius - (letter.x - center.x);
        letter.offsetY = Math.sin(angle) * radius - (letter.y - center.y);
    }

    /**
     * Create explosion effect
     */
    explode(letters, center, force = 500) {
        for (const letter of letters) {
            const dx = (letter.x + letter.offsetX) - center.x;
            const dy = (letter.y + letter.offsetY) - center.y;
            const distance = Math.sqrt(dx * dx + dy * dy) || 1;
            const angle = Math.atan2(dy, dx);

            if (!letter.velocity) {
                letter.velocity = { x: 0, y: 0 };
            }

            const strength = force / Math.max(distance, 50);
            letter.velocity.x += Math.cos(angle) * strength;
            letter.velocity.y += Math.sin(angle) * strength;
        }
    }

    /**
     * Create implosion effect (gather to center)
     */
    implode(letters, center, force = 0.1) {
        for (const letter of letters) {
            const targetX = center.x - letter.x;
            const targetY = center.y - letter.y;

            letter.offsetX = MathUtils.lerp(letter.offsetX, targetX, force);
            letter.offsetY = MathUtils.lerp(letter.offsetY, targetY, force);
        }
    }

    /**
     * Shake effect
     */
    shake(letter, intensity = 5, decay = 0.95) {
        if (!letter.shakeIntensity) {
            letter.shakeIntensity = intensity;
        }

        letter.offsetX += (Math.random() - 0.5) * letter.shakeIntensity;
        letter.offsetY += (Math.random() - 0.5) * letter.shakeIntensity;

        letter.shakeIntensity *= decay;

        if (letter.shakeIntensity < 0.1) {
            letter.shakeIntensity = 0;
        }
    }

    /**
     * Jitter effect (continuous small random movement)
     */
    jitter(letter, intensity = 2, speed = 10, time = 0) {
        const noiseX = MathUtils.noise(letter.index * 0.5, time * speed) * intensity;
        const noiseY = MathUtils.noise(letter.index * 0.5 + 100, time * speed) * intensity;

        letter.offsetX = noiseX;
        letter.offsetY = noiseY;
    }

    /**
     * Simulate fluid/liquid movement
     */
    applyFluidForce(letters, time, viscosity = 0.1) {
        for (const letter of letters) {
            const noiseScale = 0.002;
            const timeScale = 0.5;

            const nx = MathUtils.noise(
                (letter.x + letter.offsetX) * noiseScale,
                (letter.y + letter.offsetY) * noiseScale,
                time * timeScale
            );

            const ny = MathUtils.noise(
                (letter.x + letter.offsetX) * noiseScale + 100,
                (letter.y + letter.offsetY) * noiseScale + 100,
                time * timeScale
            );

            if (!letter.velocity) {
                letter.velocity = { x: 0, y: 0 };
            }

            letter.velocity.x += (nx - 0.5) * viscosity * 100;
            letter.velocity.y += (ny - 0.5) * viscosity * 100;
        }
    }

    /**
     * Create particle for effects
     */
    createParticle(x, y, options = {}) {
        return {
            x: x,
            y: y,
            vx: options.vx || (Math.random() - 0.5) * 10,
            vy: options.vy || (Math.random() - 0.5) * 10,
            life: options.life || 1,
            decay: options.decay || 0.02,
            size: options.size || 3,
            color: options.color || '#ffffff',
            opacity: 1
        };
    }

    /**
     * Update particles
     */
    updateParticles(deltaTime) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];

            p.x += p.vx;
            p.y += p.vy;
            p.vy += this.gravity.y * deltaTime * 0.01;
            p.life -= p.decay;
            p.opacity = p.life;

            if (p.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    /**
     * Render particles
     */
    renderParticles(ctx) {
        for (const p of this.particles) {
            ctx.save();
            ctx.globalAlpha = p.opacity;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    /**
     * Emit particles from a letter
     */
    emitParticles(letter, count = 5, options = {}) {
        for (let i = 0; i < count; i++) {
            const particle = this.createParticle(
                letter.x + letter.offsetX,
                letter.y + letter.offsetY,
                {
                    vx: (Math.random() - 0.5) * 8,
                    vy: (Math.random() - 0.5) * 8 - 3,
                    color: options.color || letter.color,
                    size: options.size || 2 + Math.random() * 3,
                    ...options
                }
            );
            this.particles.push(particle);
        }
    }

    /**
     * Reset physics state for all letters
     */
    reset(letters) {
        for (const letter of letters) {
            letter.offsetX = 0;
            letter.offsetY = 0;
            letter.velocity = { x: 0, y: 0 };
            letter.rotation = 0;
            letter.scale = 1;
            letter.opacity = 1;
        }
        this.particles = [];
    }
}

// Global instance
const Physics = new PhysicsEngine();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PhysicsEngine;
}
