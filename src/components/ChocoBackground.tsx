import React, { useEffect, useRef } from "react";

interface ChocoBackgroundProps {
  darkMode: boolean;
}

export default function ChocoBackground({ darkMode }: ChocoBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Particle class for chocolate grains and floating powder dust
    class Particle {
      x: number;
      y: number;
      radius: number;
      color: string;
      speedX: number;
      speedY: number;
      opacity: number;
      rotation: number;
      rotationSpeed: number;

      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        // Grains vary from fine dust (1px) to chocolate chips/particles (6px)
        this.radius = Math.random() * 5 + 1;
        
        // Premium cocoa colors: Gold, deep cocoa brown, warm tan, creamy white
        const colors = darkMode
          ? ["rgba(212, 175, 55, 0.6)", "rgba(101, 67, 33, 0.8)", "rgba(139, 90, 43, 0.7)", "rgba(230, 204, 178, 0.5)"]
          : ["rgba(197, 160, 89, 0.5)", "rgba(92, 60, 28, 0.6)", "rgba(120, 80, 40, 0.5)", "rgba(245, 235, 224, 0.8)"];
        
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.speedX = Math.random() * 0.5 - 0.25; // Slow drift left-right
        this.speedY = Math.random() * 0.8 + 0.3;  // Drifts downwards slowly
        this.opacity = Math.random() * 0.5 + 0.2;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() * 0.02 - 0.01) * (Math.random() > 0.5 ? 1 : -1);
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.rotation += this.rotationSpeed;

        // Wrap around limits
        if (this.y > height) {
          this.y = -10;
          this.x = Math.random() * width;
        }
        if (this.x > width) {
          this.x = 0;
        } else if (this.x < 0) {
          this.x = width;
        }
      }

      draw(c: CanvasRenderingContext2D) {
        c.save();
        c.translate(this.x, this.y);
        c.rotate(this.rotation);
        c.globalAlpha = this.opacity;
        c.fillStyle = this.color;
        
        // Draw slightly irregular chocolate powder flakes or round dust particles
        if (this.radius > 3) {
          c.beginPath();
          // irregular flake shape
          c.moveTo(0, -this.radius);
          c.lineTo(this.radius * 0.8, -this.radius * 0.2);
          c.lineTo(this.radius * 0.5, this.radius * 0.8);
          c.lineTo(-this.radius * 0.6, this.radius * 0.5);
          c.lineTo(-this.radius * 0.8, -this.radius * 0.4);
          c.closePath();
          c.fill();
        } else {
          c.beginPath();
          c.arc(0, 0, this.radius, 0, Math.PI * 2);
          c.fill();
        }
        c.restore();
      }
    }

    const particles: Particle[] = [];
    // Standard particle count based on screen size (keeps it light but atmospheric)
    const particleCount = Math.floor((width * height) / 15000);
    const safeCount = Math.max(30, Math.min(particleCount, 120));

    for (let i = 0; i < safeCount; i++) {
      particles.push(new Particle());
    }

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", handleResize);

    // Main animation loop
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Create subtle luxury animated gradient backing
      const gradient = ctx.createRadialGradient(
        width / 2,
        height / 2,
        10,
        width / 2,
        height / 2,
        Math.max(width, height)
      );

      if (darkMode) {
        gradient.addColorStop(0, "rgba(28, 17, 10, 0.95)"); // Deep cocoa core
        gradient.addColorStop(0.5, "rgba(20, 10, 5, 0.98)");
        gradient.addColorStop(1, "rgba(10, 5, 2, 1)");      // Charcoal outer
      } else {
        gradient.addColorStop(0, "rgba(255, 253, 250, 0.9)"); // Creamy ivory core
        gradient.addColorStop(0.6, "rgba(252, 248, 242, 0.95)");
        gradient.addColorStop(1, "rgba(247, 240, 232, 1)");  // Soft chocolate white
      }

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // Render drifting chocolate dust
      particles.forEach((p) => {
        p.update();
        p.draw(ctx);
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
    };
  }, [darkMode]);

  return (
    <canvas
      id="choco-live-bg"
      ref={canvasRef}
      className="fixed inset-0 -z-50 pointer-events-none transition-all duration-700"
    />
  );
}
