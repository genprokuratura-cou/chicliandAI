// Main Application for Frame Sync & Motion Sync Visualization

class MouseSyncVisualizer {
    constructor() {
        this.currentTab = 'overview';
        this.animations = {};
        this.init();
    }

    init() {
        this.setupTabs();
        this.setupCanvas('overviewCanvas');
        this.setupCanvas('frameSyncCanvas');
        this.setupCanvas('motionSyncCanvas');
        this.setupCanvas('comparisonCanvas');
        this.setupCanvas('techCanvas');
        this.setupCanvas('latencyGraph');
        this.setupEventListeners();
        this.startOverviewAnimation();
    }

    setupTabs() {
        const tabBtns = document.querySelectorAll('.tab-btn');
        const tabContents = document.querySelectorAll('.tab-content');

        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const tabId = btn.dataset.tab;
                
                // Update active button
                tabBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                // Update active content
                tabContents.forEach(content => {
                    content.classList.remove('active');
                    if (content.id === tabId) {
                        content.classList.add('active');
                    }
                });

                this.currentTab = tabId;
                this.stopAllAnimations();
                this.startAnimationForTab(tabId);
            });
        });
    }

    setupCanvas(canvasId) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const resizeCanvas = () => {
            const rect = canvas.parentElement.getBoundingClientRect();
            canvas.width = rect.width - 40;
            canvas.height = 400;
        };
        
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
        
        return { canvas, ctx };
    }

    setupEventListeners() {
        // Overview controls
        document.getElementById('startOverview')?.addEventListener('click', () => this.startOverviewAnimation());
        document.getElementById('stopOverview')?.addEventListener('click', () => this.stopAnimation('overview'));

        // Frame Sync controls
        document.getElementById('startFrameSync')?.addEventListener('click', () => this.startFrameSyncAnimation());
        document.getElementById('stopFrameSync')?.addEventListener('click', () => this.stopAnimation('frameSync'));
        
        document.getElementById('fsPollRateSlider')?.addEventListener('input', (e) => {
            document.getElementById('fsPollRate').textContent = e.target.value;
        });
        
        document.getElementById('fsFPSSlider')?.addEventListener('input', (e) => {
            document.getElementById('fsFPS').textContent = e.target.value;
        });
        
        document.getElementById('fsJitterSlider')?.addEventListener('input', (e) => {
            document.getElementById('fsJitter').textContent = e.target.value;
        });

        // Motion Sync controls
        document.getElementById('startMotionSync')?.addEventListener('click', () => this.startMotionSyncAnimation());
        document.getElementById('stopMotionSync')?.addEventListener('click', () => this.stopAnimation('motionSync'));
        
        document.getElementById('msPollRateSlider')?.addEventListener('input', (e) => {
            document.getElementById('msPollRate').textContent = e.target.value;
        });
        
        document.getElementById('msJitterSlider')?.addEventListener('input', (e) => {
            document.getElementById('msJitter').textContent = e.target.value;
        });
        
        document.getElementById('msPredictionToggle')?.addEventListener('change', (e) => {
            document.getElementById('msPrediction').textContent = e.target.checked ? 'Активно' : 'Отключено';
        });

        // Comparison controls
        document.getElementById('startComparison')?.addEventListener('click', () => this.startComparisonAnimation());
        document.getElementById('stopComparison')?.addEventListener('click', () => this.stopAnimation('comparison'));

        // Tech details controls
        document.getElementById('startTech')?.addEventListener('click', () => this.startTechAnimation());
        document.getElementById('stopTech')?.addEventListener('click', () => this.stopAnimation('tech'));
    }

    stopAllAnimations() {
        Object.keys(this.animations).forEach(key => {
            if (this.animations[key]) {
                cancelAnimationFrame(this.animations[key]);
                this.animations[key] = null;
            }
        });
    }

    stopAnimation(type) {
        if (this.animations[type]) {
            cancelAnimationFrame(this.animations[type]);
            this.animations[type] = null;
        }
    }

    startAnimationForTab(tabId) {
        switch(tabId) {
            case 'overview':
                this.startOverviewAnimation();
                break;
            case 'frame-sync':
                this.startFrameSyncAnimation();
                break;
            case 'motion-sync':
                this.startMotionSyncAnimation();
                break;
            case 'comparison':
                this.startComparisonAnimation();
                break;
            case 'tech-details':
                this.startTechAnimation();
                break;
        }
    }

    // Overview Animation
    startOverviewAnimation() {
        const { canvas, ctx } = this.setupCanvas('overviewCanvas');
        if (!canvas) return;

        let time = 0;
        const packets = [];
        const frames = [];

        const animate = () => {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            time += 0.02;

            // Draw GPU frames
            if (time % 0.5 < 0.02) {
                frames.push({ x: 0, alpha: 1 });
            }

            frames.forEach((frame, i) => {
                frame.x += 3;
                frame.alpha -= 0.005;
                
                ctx.fillStyle = `rgba(255, 107, 107, ${frame.alpha})`;
                ctx.fillRect(frame.x, 50, 60, 80);
                
                ctx.fillStyle = '#ffffff';
                ctx.font = '12px Arial';
                ctx.fillText('Кадр', frame.x + 10, 95);

                if (frame.alpha <= 0) frames.splice(i, 1);
            });

            // Draw mouse packets
            if (Math.random() > 0.7) {
                packets.push({ x: 0, y: 200, alpha: 1 });
            }

            packets.forEach((packet, i) => {
                packet.x += 4;
                packet.alpha -= 0.008;
                
                ctx.beginPath();
                ctx.arc(packet.x, packet.y, 15, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(78, 205, 196, ${packet.alpha})`;
                ctx.fill();
                
                ctx.fillStyle = '#ffffff';
                ctx.font = '10px Arial';
                ctx.fillText('Данные', packet.x - 20, packet.y + 25);

                if (packet.alpha <= 0) packets.splice(i, 1);
            });

            // Draw sync line
            ctx.strokeStyle = 'rgba(255, 230, 109, 0.5)';
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 5]);
            ctx.beginPath();
            ctx.moveTo(0, 150);
            ctx.lineTo(canvas.width, 150);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.fillStyle = '#ffe66d';
            ctx.font = '14px Arial';
            ctx.fillText('Синхронизация', canvas.width - 120, 145);

            // Labels
            ctx.fillStyle = '#00d9ff';
            ctx.font = '16px Arial';
            ctx.fillText('GPU Рендеринг', 20, 30);
            ctx.fillText('Данные Мыши', 20, 180);

            this.animations.overview = requestAnimationFrame(animate);
        };

        animate();
    }

    // Frame Sync Animation
    startFrameSyncAnimation() {
        const { canvas, ctx } = this.setupCanvas('frameSyncCanvas');
        if (!canvas) return;

        let time = 0;
        const fps = parseInt(document.getElementById('fsFPSSlider')?.value || 144);
        const pollRate = parseInt(document.getElementById('fsPollRateSlider')?.value || 1000);
        const jitter = parseFloat(document.getElementById('fsJitterSlider')?.value || 2);

        const frameInterval = 1000 / fps;
        const pollInterval = 1000 / pollRate;

        const framePackets = [];
        const mousePackets = [];
        let latencyData = [];
        let jitterData = [];

        const animate = () => {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            time += 16;

            // Generate frame packets
            if (time % frameInterval < 20) {
                framePackets.push({ 
                    x: 0, 
                    alpha: 1,
                    latency: Math.random() * 3 + 4
                });
            }

            // Generate mouse packets with jitter
            if (time % pollInterval < 20) {
                const jitterOffset = (Math.random() - 0.5) * jitter * 2;
                mousePackets.push({ 
                    x: 0, 
                    y: 200, 
                    alpha: 1,
                    jitter: jitterOffset
                });
                
                // Update metrics
                latencyData.push(mousePackets[mousePackets.length - 1].jitter + 5);
                jitterData.push(Math.abs(jitterOffset));
                
                if (latencyData.length > 50) latencyData.shift();
                if (jitterData.length > 50) jitterData.shift();
                
                const avgLatency = latencyData.reduce((a, b) => a + b, 0) / latencyData.length;
                const avgJitter = jitterData.reduce((a, b) => a + b, 0) / jitterData.length;
                
                document.getElementById('fsLatency').textContent = avgLatency.toFixed(1);
                document.getElementById('fsJitter').textContent = avgJitter.toFixed(1);
            }

            // Draw frame packets
            framePackets.forEach((packet, i) => {
                packet.x += 2;
                packet.alpha -= 0.005;
                
                const gradient = ctx.createLinearGradient(packet.x, 50, packet.x + 80, 50);
                gradient.addColorStop(0, `rgba(255, 107, 107, ${packet.alpha})`);
                gradient.addColorStop(1, `rgba(255, 107, 107, ${packet.alpha * 0.5})`);
                
                ctx.fillStyle = gradient;
                ctx.fillRect(packet.x, 50, 80, 60);
                
                ctx.fillStyle = '#ffffff';
                ctx.font = '12px Arial';
                ctx.fillText(`FPS: ${fps}`, packet.x + 10, 85);

                if (packet.alpha <= 0) framePackets.splice(i, 1);
            });

            // Draw mouse packets
            mousePackets.forEach((packet, i) => {
                packet.x += 3;
                packet.alpha -= 0.008;
                
                ctx.beginPath();
                ctx.arc(packet.x, packet.y + packet.jitter, 12, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(78, 205, 196, ${packet.alpha})`;
                ctx.fill();
                
                ctx.strokeStyle = `rgba(78, 205, 196, ${packet.alpha})`;
                ctx.lineWidth = 2;
                ctx.stroke();

                if (packet.alpha <= 0) mousePackets.splice(i, 1);
            });

            // Draw timeline
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(50, 30);
            ctx.lineTo(50, 350);
            ctx.stroke();

            ctx.fillStyle = '#a0a0a0';
            ctx.font = '12px Arial';
            for (let i = 0; i <= 10; i++) {
                const y = 350 - (i * 32);
                ctx.beginPath();
                ctx.moveTo(45, y);
                ctx.lineTo(55, y);
                ctx.stroke();
                ctx.fillText(`${i * 10}мс`, 20, y + 4);
            }

            // Labels
            ctx.fillStyle = '#00d9ff';
            ctx.font = '14px Arial';
            ctx.fillText('Время', 20, 380);
            ctx.fillText('Frame Sync', canvas.width / 2 - 40, 30);

            this.animations.frameSync = requestAnimationFrame(animate);
        };

        animate();
    }

    // Motion Sync Animation
    startMotionSyncAnimation() {
        const { canvas, ctx } = this.setupCanvas('motionSyncCanvas');
        if (!canvas) return;

        let time = 0;
        const pollRate = parseInt(document.getElementById('msPollRateSlider')?.value || 1000);
        const jitter = parseFloat(document.getElementById('msJitterSlider')?.value || 1);
        const predictionEnabled = document.getElementById('msPredictionToggle')?.checked || true;

        const pollInterval = 1000 / pollRate;
        const sensorPackets = [];
        const gamePackets = [];
        let latencyData = [];

        const animate = () => {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            time += 16;

            // Generate sensor packets with prediction
            if (time % pollInterval < 20) {
                const jitterOffset = predictionEnabled ? (Math.random() - 0.5) * jitter : (Math.random() - 0.5) * jitter * 3;
                
                sensorPackets.push({ 
                    x: 0, 
                    y: 150, 
                    alpha: 1,
                    jitter: jitterOffset,
                    predicted: predictionEnabled
                });

                latencyData.push(Math.abs(jitterOffset) + 2);
                if (latencyData.length > 50) latencyData.shift();
                
                const avgLatency = latencyData.reduce((a, b) => a + b, 0) / latencyData.length;
                const avgJitter = latencyData.reduce((a, b) => Math.abs(a - avgLatency), 0) / latencyData.length;
                
                document.getElementById('msLatency').textContent = avgLatency.toFixed(1);
                document.getElementById('msJitter').textContent = avgJitter.toFixed(1);
            }

            // Generate game cycle packets
            if (time % 16.67 < 20) {
                gamePackets.push({ x: 0, alpha: 1 });
            }

            // Draw game cycle
            gamePackets.forEach((packet, i) => {
                packet.x += 2;
                packet.alpha -= 0.005;
                
                ctx.fillStyle = `rgba(149, 225, 211, ${packet.alpha})`;
                ctx.fillRect(packet.x, 50, 50, 70);
                
                ctx.fillStyle = '#ffffff';
                ctx.font = '11px Arial';
                ctx.fillText('Игра', packet.x + 10, 90);

                if (packet.alpha <= 0) gamePackets.splice(i, 1);
            });

            // Draw sensor packets
            sensorPackets.forEach((packet, i) => {
                packet.x += 3;
                packet.alpha -= 0.008;
                
                ctx.beginPath();
                ctx.arc(packet.x, packet.y + packet.jitter, 15, 0, Math.PI * 2);
                
                const gradient = ctx.createRadialGradient(
                    packet.x, packet.y + packet.jitter, 0,
                    packet.x, packet.y + packet.jitter, 15
                );
                gradient.addColorStop(0, `rgba(243, 129, 129, ${packet.alpha})`);
                gradient.addColorStop(1, `rgba(243, 129, 129, ${packet.alpha * 0.3})`);
                
                ctx.fillStyle = gradient;
                ctx.fill();
                
                if (packet.predicted) {
                    ctx.strokeStyle = '#00ff88';
                    ctx.lineWidth = 2;
                    ctx.stroke();
                }

                if (packet.alpha <= 0) sensorPackets.splice(i, 1);
            });

            // Draw prediction line
            if (predictionEnabled) {
                ctx.strokeStyle = 'rgba(0, 255, 136, 0.3)';
                ctx.lineWidth = 2;
                ctx.setLineDash([10, 5]);
                ctx.beginPath();
                ctx.moveTo(0, 150);
                ctx.lineTo(canvas.width, 150);
                ctx.stroke();
                ctx.setLineDash([]);

                ctx.fillStyle = '#00ff88';
                ctx.font = '12px Arial';
                ctx.fillText('Предсказание движения', canvas.width - 150, 145);
            }

            // Timeline
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(50, 30);
            ctx.lineTo(50, 350);
            ctx.stroke();

            ctx.fillStyle = '#00ff88';
            ctx.font = '14px Arial';
            ctx.fillText('Motion Sync', canvas.width / 2 - 40, 30);

            this.animations.motionSync = requestAnimationFrame(animate);
        };

        animate();
    }

    // Comparison Animation
    startComparisonAnimation() {
        const { canvas, ctx } = this.setupCanvas('comparisonCanvas');
        if (!canvas) return;

        let time = 0;
        const technologies = [
            { name: 'Frame Sync', color: '#00d9ff', latency: 6, jitter: 2 },
            { name: 'Motion Sync', color: '#00ff88', latency: 3, jitter: 1 },
            { name: 'Без синхр.', color: '#ff6b6b', latency: 10, jitter: 5 }
        ];

        const packets = technologies.map(() => []);
        const latencyGraph = {
            frameSync: [],
            motionSync: [],
            noSync: []
        };

        const animate = () => {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            time += 16;

            // Generate packets for each technology
            technologies.forEach((tech, techIndex) => {
                if (Math.random() > 0.5) {
                    const jitter = (Math.random() - 0.5) * tech.jitter * 2;
                    packets[techIndex].push({
                        x: 0,
                        y: 100 + techIndex * 80,
                        alpha: 1,
                        jitter: jitter,
                        latency: tech.latency + jitter
                    });

                    // Update latency graph
                    const graphKey = techIndex === 0 ? 'frameSync' : techIndex === 1 ? 'motionSync' : 'noSync';
                    latencyGraph[graphKey].push(tech.latency + jitter);
                    if (latencyGraph[graphKey].length > 100) latencyGraph[graphKey].shift();
                }
            });

            // Draw packets
            packets.forEach((techPackets, techIndex) => {
                const tech = technologies[techIndex];
                
                techPackets.forEach((packet, i) => {
                    packet.x += 2;
                    packet.alpha -= 0.005;
                    
                    ctx.beginPath();
                    ctx.arc(packet.x, packet.y + packet.jitter, 10, 0, Math.PI * 2);
                    ctx.fillStyle = `${tech.color}${Math.floor(packet.alpha * 255).toString(16).padStart(2, '0')}`;
                    ctx.fill();

                    if (packet.alpha <= 0) techPackets.splice(i, 1);
                });

                // Label
                ctx.fillStyle = tech.color;
                ctx.font = '12px Arial';
                ctx.fillText(tech.name, 10, 90 + techIndex * 80);
            });

            // Draw latency graph at bottom
            const graphHeight = 100;
            const graphY = canvas.height - graphHeight - 20;
            
            ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
            ctx.fillRect(50, graphY, canvas.width - 100, graphHeight);

            // Draw grid lines
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
            ctx.lineWidth = 1;
            for (let i = 0; i <= 5; i++) {
                const y = graphY + (i * graphHeight / 5);
                ctx.beginPath();
                ctx.moveTo(50, y);
                ctx.lineTo(canvas.width - 50, y);
                ctx.stroke();
            }

            // Draw latency lines
            ['frameSync', 'motionSync', 'noSync'].forEach((key, index) => {
                const data = latencyGraph[key];
                const color = technologies[index].color;
                
                if (data.length < 2) return;

                ctx.strokeStyle = color;
                ctx.lineWidth = 2;
                ctx.beginPath();

                data.forEach((value, i) => {
                    const x = 50 + (i / 100) * (canvas.width - 100);
                    const y = graphY + graphHeight - (value / 15) * graphHeight;
                    
                    if (i === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                });

                ctx.stroke();
            });

            // Graph labels
            ctx.fillStyle = '#a0a0a0';
            ctx.font = '11px Arial';
            ctx.fillText('15мс', canvas.width - 45, graphY + 15);
            ctx.fillText('0мс', canvas.width - 45, graphY + graphHeight - 5);
            ctx.fillText('Задержка (мс)', canvas.width / 2 - 40, graphY - 10);

            this.animations.comparison = requestAnimationFrame(animate);
        };

        animate();
    }

    // Tech Details Animation
    startTechAnimation() {
        const { canvas, ctx } = this.setupCanvas('techCanvas');
        if (!canvas) return;

        let time = 0;
        const connectionType = document.getElementById('connectionType')?.value || 'usb';
        
        const connectionSpecs = {
            usb: { speed: 8000, latency: 0.5, color: '#00d9ff', name: 'USB Wired' },
            wireless: { speed: 1000, latency: 1, color: '#00ff88', name: '2.4 GHz Wireless' },
            bluetooth: { speed: 125, latency: 8, color: '#aa96da', name: 'Bluetooth' }
        };

        const spec = connectionSpecs[connectionType];
        const packets = [];
        const waves = [];

        const animate = () => {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            time += 0.03;

            // Draw connection type info
            ctx.fillStyle = spec.color;
            ctx.font = '16px Arial';
            ctx.fillText(`${spec.name} - ${spec.speed} Гц`, 20, 30);
            ctx.fillText(`Задержка: ${spec.latency}мс`, 20, 55);

            // Draw mouse
            const mouseX = 100;
            const mouseY = canvas.height / 2;
            
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.ellipse(mouseX, mouseY, 40, 60, 0, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = '#333';
            ctx.beginPath();
            ctx.arc(mouseX, mouseY - 20, 15, 0, Math.PI * 2);
            ctx.fill();

            // Generate packets based on connection type
            const interval = 1000 / spec.speed;
            if (time % (interval / 10) < 0.1) {
                packets.push({
                    x: mouseX + 40,
                    y: mouseY,
                    alpha: 1,
                    size: 8
                });
            }

            // Draw packets
            packets.forEach((packet, i) => {
                packet.x += 5;
                packet.alpha -= 0.01;
                packet.size *= 0.99;
                
                ctx.beginPath();
                ctx.arc(packet.x, packet.y, packet.size, 0, Math.PI * 2);
                ctx.fillStyle = `${spec.color}${Math.floor(packet.alpha * 255).toString(16).padStart(2, '0')}`;
                ctx.fill();

                if (packet.alpha <= 0 || packet.size < 1) packets.splice(i, 1);
            });

            // Draw wireless waves
            if (connectionType !== 'usb') {
                for (let i = 0; i < 3; i++) {
                    const waveRadius = ((time * 2 + i * 30) % 150);
                    const waveAlpha = 1 - (waveRadius / 150);
                    
                    ctx.beginPath();
                    ctx.arc(mouseX + 100, mouseY, waveRadius, -0.3, 0.3);
                    ctx.strokeStyle = `${spec.color}${Math.floor(waveAlpha * 100).toString(16).padStart(2, '0')}`;
                    ctx.lineWidth = 2;
                    ctx.stroke();
                }
            }

            // Draw PC
            const pcX = canvas.width - 100;
            const pcY = canvas.height / 2;
            
            ctx.fillStyle = '#444';
            ctx.fillRect(pcX - 30, pcY - 50, 60, 100);
            
            ctx.fillStyle = '#00ff88';
            ctx.fillRect(pcX - 20, pcY - 40, 40, 30);
            
            // Connection indicator
            ctx.beginPath();
            ctx.arc(pcX, pcY + 40, 10, 0, Math.PI * 2);
            ctx.fillStyle = packets.length > 0 ? '#00ff88' : '#ff6b6b';
            ctx.fill();

            // Draw signal strength
            ctx.fillStyle = '#ffffff';
            ctx.font = '12px Arial';
            ctx.fillText('Сигнал:', pcX - 30, pcY + 80);
            
            for (let i = 0; i < 4; i++) {
                const barHeight = 15 + i * 5;
                const isActive = i < (packets.length > 0 ? 4 : 1);
                
                ctx.fillStyle = isActive ? spec.color : '#333';
                ctx.fillRect(pcX - 25 + i * 12, pcY + 85, 8, -barHeight);
            }

            this.animations.tech = requestAnimationFrame(animate);
        };

        animate();
    }
}

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new MouseSyncVisualizer();
});
