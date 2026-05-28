/* ==========================================================================
   RE:CORE CORE SYSTEM ENGINE (app.js)
   Description: Circuit Background, Debugger Emulator, CFG Patcher, Audio Synthesis, and Commands
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    // -------------------------------------------------------------
    // 1. DATA STORES: RE TOOLCHAIN DATABASE
    // -------------------------------------------------------------
    const toolDatabase = {
        x64dbg: {
            title: "x64dbg // Dynamic System Debugger",
            tags: ["Type: Dynamic Analysis", "License: Open Source", "Platform: Windows x64/x32"],
            description: "An open-source x64/x32 debugger for Windows. Used heavily for dynamic analysis, malware analysis, executable cracking, and binary patching. It provides real-time state analysis of memory registers, disassembly views, and the call stack. Includes an extensible plugin architecture to bypass protectors.",
            specs: [
                { feature: "Disassembly Engine", capability: "Capstone" },
                { feature: "GUI Platform", capability: "Qt5" },
                { feature: "Target Formats", capability: "PE32, PE32+ (EXE, DLL, SYS)" },
                { feature: "Plugin API", capability: "C/C++ & Python Bindings" }
            ],
            hotkeys: [
                { key: "F9", action: "Run Executable" },
                { key: "F8", action: "Step Over Instruction" },
                { key: "F7", action: "Step Into Subroutine" },
                { key: "F2", action: "Toggle Software Breakpoint" }
            ]
        },
        ida: {
            title: "IDA Pro // Interactive Disassembler",
            tags: ["Type: Static / Disassembler", "License: Proprietary", "Platform: Multi-Platform"],
            description: "The gold standard for static analysis. IDA Pro translates raw machine code byte paths into human-readable assembly instructions. Its legendary graph view visualizes software control flow. Featuring high-grade decompilers (Hex-Rays), it reconstructs high-level C/C++ pseudo-code from binary blocks.",
            specs: [
                { feature: "Decompiler Engine", capability: "Hex-Rays Decompiler" },
                { feature: "Graph Mode", capability: "Interactive CFG Graphs" },
                { feature: "Scripting Engine", capability: "IDC & IDAPython" },
                { feature: "Supported CPUs", capability: "Over 80 Microprocessors" }
            ],
            hotkeys: [
                { key: "Spacebar", action: "Toggle Graph / Flat view" },
                { key: "F5", action: "Generate Decompiled C Pseudo-code" },
                { key: "N", action: "Rename Register / Variable" },
                { key: "G", action: "Jump to Address / Offset" }
            ]
        },
        ghidra: {
            title: "Ghidra // NSA Reverse Engineering Suite",
            tags: ["Type: SRE Suite", "License: Open Source (FOSS)", "Platform: Java-based Cross-Platform"],
            description: "Created and maintained by the National Security Agency (NSA), Ghidra is an extremely powerful Software Reverse Engineering suite. It includes full decompilation capabilities, collaborative analysis servers, and support for thousands of processor instructions out of the box.",
            specs: [
                { feature: "Analysis Core", capability: "Sleigh Processor Specification" },
                { feature: "Primary Language", capability: "Java & Jython Support" },
                { feature: "Key Strength", capability: "FOSS Unlimited Decompiler" },
                { feature: "Collaboration", capability: "Shared Server Multi-user repository" }
            ],
            hotkeys: [
                { key: "F", action: "Filter Symbol Tree list" },
                { key: "L", action: "Edit Label / Name" },
                { key: "C", action: "Clear Instruction type" },
                { key: "Ctrl+E", action: "Display Decompiler Console" }
            ]
        },
        frida: {
            title: "Frida // Dynamic Instrumentation Toolkit",
            tags: ["Type: Hooking / Scripting", "License: Open Source", "Platform: Linux, Windows, macOS, Android, iOS"],
            description: "A world-class dynamic instrumentation toolkit for developers, reverse engineers, and security researchers. Frida allows you to inject custom scripts (written in Javascript) into running native processes. You can hook functions, spy on APIs, trace crypto-key loads, and bypass SSL pinning live.",
            specs: [
                { feature: "Hooking Core", capability: "QuickJS / V8 Injection Engine" },
                { feature: "Tracer Support", capability: "frida-trace CLI command" },
                { feature: "Operational Mode", capability: "In-process Agent / Out-of-process monitor" },
                { feature: "Language API", capability: "JS, Python, Swift, .NET" }
            ],
            hotkeys: [
                { key: "frida -p", action: "Attach to Process PID" },
                { key: "Interceptor", action: "JS hook wrapper for functions" },
                { key: "Stalker", action: "Thread-level code tracing engine" },
                { key: "Memory.read", action: "Direct raw RAM pointer scraper" }
            ]
        }
    };

    // -------------------------------------------------------------
    // 2. AUDIO SYNTHESIS SYSTEM (Web Audio API)
    // -------------------------------------------------------------
    let audioCtx = null;
    let audioEnabled = false;

    function initAudio() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
    }

    const audioToggleBtn = document.getElementById("audio-toggle");
    audioToggleBtn.addEventListener("click", () => {
        audioEnabled = !audioEnabled;
        if (audioEnabled) {
            initAudio();
            audioToggleBtn.innerHTML = `<span>🔊</span> AUDIO: ON`;
            audioToggleBtn.classList.add("accent-green-btn");
            logToConsole("audio", "Audio synthesis engine online. Oscillator synth primed.");
            playSynthTone(523.25, "sine", 0.08, 0.2); // C5 chime
            setTimeout(() => playSynthTone(659.25, "sine", 0.08, 0.2), 100); // E5 chime
        } else {
            audioToggleBtn.innerHTML = `<span>🔇</span> AUDIO: OFF`;
            audioToggleBtn.classList.remove("accent-green-btn");
            logToConsole("system", "Audio synthesis engine deactivated.");
        }
    });

    // Sound effect synthesizer helpers
    function playSynthTone(freq, type = "sine", gainVal = 0.05, duration = 0.1) {
        if (!audioEnabled || !audioCtx) return;
        
        try {
            // Check if context is suspended (browser policy)
            if (audioCtx.state === 'suspended') {
                audioCtx.resume();
            }

            const osc = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();

            osc.type = type;
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

            gainNode.gain.setValueAtTime(gainVal, audioCtx.currentTime);
            // Exponential decay
            gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

            osc.connect(gainNode);
            gainNode.connect(audioCtx.destination);

            osc.start();
            osc.stop(audioCtx.currentTime + duration);
        } catch (e) {
            console.error("Audio Synthesis error: ", e);
        }
    }

    function playBeepClick() {
        playSynthTone(1200, "square", 0.02, 0.05);
    }

    function playBeepEnter() {
        playSynthTone(880, "triangle", 0.05, 0.15);
        setTimeout(() => playSynthTone(1320, "triangle", 0.05, 0.1), 80);
    }

    function playBeepSuccess() {
        playSynthTone(523.25, "sine", 0.08, 0.15); // C5
        setTimeout(() => playSynthTone(659.25, "sine", 0.08, 0.15), 100); // E5
        setTimeout(() => playSynthTone(783.99, "sine", 0.08, 0.15), 200); // G5
        setTimeout(() => playSynthTone(1046.50, "sine", 0.12, 0.3), 300); // C6
    }

    function playBeepFailure() {
        playSynthTone(220, "sawtooth", 0.1, 0.25); // A3
        setTimeout(() => playSynthTone(180, "sawtooth", 0.1, 0.3), 150); // F#3
    }

    // -------------------------------------------------------------
    // 3. FULL BACKGROUND ANIMATED PCB CANVAS
    // -------------------------------------------------------------
    const canvas = document.getElementById("circuit-bg");
    const ctx = canvas.getContext("2d");

    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    window.addEventListener("resize", () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        drawGridLayout(); // Re-trigger CFG SVG layout checks on resize
    });

    // Circuit tracks data
    const nodes = [];
    const pathways = [];

    // Create a static-feeling circuit grid
    function initCircuits() {
        nodes.length = 0;
        pathways.length = 0;
        
        // Spawn main logic chips represented as node anchor clusters
        const cols = 5;
        const rows = 4;
        const colSpacing = width / cols;
        const rowSpacing = height / rows;

        for (let i = 1; i < cols; i++) {
            for (let j = 1; j < rows; j++) {
                // Add jitter
                const x = i * colSpacing + (Math.random() * 80 - 40);
                const y = j * rowSpacing + (Math.random() * 80 - 40);
                nodes.push({ x, y, size: Math.random() * 3 + 2, pulse: Math.random() > 0.5 });
            }
        }

        // Draw connections (conducting paths)
        for (let idx = 0; idx < nodes.length; idx++) {
            const start = nodes[idx];
            // Find 2 closest nodes to connect to (excluding self)
            const nearest = [...nodes]
                .map((node, i) => ({ node, dist: Math.hypot(node.x - start.x, node.y - start.y), idx: i }))
                .filter(item => item.idx !== idx)
                .sort((a, b) => a.dist - b.dist)
                .slice(0, 2);

            nearest.forEach(target => {
                // Create highly structured circuit corners (45/90 degrees)
                const midX = start.x + (target.node.x - start.x) / 2;
                const pathType = Math.random() > 0.5;
                
                pathways.push({
                    start: { x: start.x, y: start.y },
                    target: { x: target.node.x, y: target.node.y },
                    points: [
                        { x: start.x, y: start.y },
                        pathType 
                            ? { x: midX, y: start.y } 
                            : { x: start.x, y: start.y + (target.node.y - start.y) / 2 },
                        pathType 
                            ? { x: midX, y: target.node.y } 
                            : { x: target.node.x, y: start.y + (target.node.y - start.y) / 2 },
                        { x: target.node.x, y: target.node.y }
                    ],
                    signals: [],
                    lastSpawn: 0
                });
            });
        }
    }

    // Signals representing active bits traveling along PCB
    function spawnCircuitSignal(path) {
        path.signals.push({
            pointIndex: 0,
            progress: 0,
            speed: Math.random() * 0.02 + 0.015,
            color: Math.random() > 0.6 ? '#bd00ff' : '#00f0ff'
        });
    }

    // Mouse click circuit ripple triggers
    canvas.addEventListener("click", (e) => {
        playBeepClick();
        
        // Spawn energetic signal packets near click coordinates
        pathways.forEach(path => {
            const d1 = Math.hypot(path.start.x - e.clientX, path.start.y - e.clientY);
            if (d1 < 250 && path.signals.length < 3) {
                spawnCircuitSignal(path);
            }
        });
    });

    function animateCircuits() {
        ctx.clearRect(0, 0, width, height);

        // Drawing board grid background lines
        ctx.strokeStyle = "rgba(0, 240, 255, 0.02)";
        ctx.lineWidth = 1;
        const gridGap = 40;
        for (let x = 0; x < width; x += gridGap) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
        }
        for (let y = 0; y < height; y += gridGap) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }

        // Draw conducting paths
        ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
        ctx.lineWidth = 1.5;
        pathways.forEach(path => {
            ctx.beginPath();
            ctx.moveTo(path.points[0].x, path.points[0].y);
            for (let i = 1; i < path.points.length; i++) {
                ctx.lineTo(path.points[i].x, path.points[i].y);
            }
            ctx.stroke();

            // Periodic auto signal generation
            const now = Date.now();
            if (now - path.lastSpawn > 8000 && Math.random() > 0.98) {
                spawnCircuitSignal(path);
                path.lastSpawn = now;
            }

            // Animate pulses traversing tracks
            for (let sIdx = path.signals.length - 1; sIdx >= 0; sIdx--) {
                const signal = path.signals[sIdx];
                signal.progress += signal.speed;

                if (signal.progress >= 1) {
                    signal.progress = 0;
                    signal.pointIndex++;
                }

                if (signal.pointIndex >= path.points.length - 1) {
                    // Signal reached terminal node, delete
                    path.signals.splice(sIdx, 1);
                    continue;
                }

                // Interpolate position along current line segment
                const currPt = path.points[signal.pointIndex];
                const nextPt = path.points[signal.pointIndex + 1];
                const sigX = currPt.x + (nextPt.x - currPt.x) * signal.progress;
                const sigY = currPt.y + (nextPt.y - currPt.y) * signal.progress;

                // Draw glowing electron point
                ctx.beginPath();
                ctx.arc(sigX, sigY, 2.5, 0, Math.PI * 2);
                ctx.fillStyle = signal.color;
                ctx.shadowColor = signal.color;
                ctx.shadowBlur = 8;
                ctx.fill();
                ctx.shadowBlur = 0; // Reset
            }
        });

        // Draw solder pad nodes
        nodes.forEach(node => {
            ctx.beginPath();
            ctx.arc(node.x, node.y, node.size, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(0, 240, 255, 0.15)";
            ctx.strokeStyle = "rgba(0, 240, 255, 0.4)";
            ctx.lineWidth = 1;
            ctx.fill();
            ctx.stroke();

            if (node.pulse) {
                // Neon node glow aura
                ctx.beginPath();
                ctx.arc(node.x, node.y, node.size + 4, 0, Math.PI * 2);
                ctx.strokeStyle = "rgba(0, 240, 255, 0.08)";
                ctx.stroke();
            }
        });

        requestAnimationFrame(animateCircuits);
    }

    initCircuits();
    animateCircuits();

    // -------------------------------------------------------------
    // 4. INTERACTIVE TOOL SELECT SYSTEM (Left Panel Tabs)
    // -------------------------------------------------------------
    const toolTabs = document.querySelectorAll(".tool-tabs .tab-btn");
    
    function populateToolCard(toolKey) {
        const data = toolDatabase[toolKey];
        if (!data) return;

        document.getElementById("tool-title").innerText = data.title;
        
        // Populate custom tags
        const tagsContainer = document.querySelector(".tool-meta");
        tagsContainer.innerHTML = "";
        data.tags.forEach(tag => {
            const span = document.createElement("span");
            span.className = "meta-tag";
            span.innerText = tag;
            tagsContainer.appendChild(span);
        });

        document.getElementById("tool-desc").innerHTML = data.description;

        // Populate technical metrics table
        const specsBody = document.getElementById("tool-specs-body");
        specsBody.innerHTML = "";
        data.specs.forEach(spec => {
            const tr = document.createElement("tr");
            tr.innerHTML = `<td>${spec.feature}</td><td><strong>${spec.capability}</strong></td>`;
            specsBody.appendChild(tr);
        });

        // Populate Hotkeys List
        const hotkeysGrid = document.getElementById("tool-hotkeys-list");
        hotkeysGrid.innerHTML = "";
        data.hotkeys.forEach(hk => {
            const row = document.createElement("div");
            row.className = "hotkey-row";
            row.innerHTML = `<span class="hotkey-action">${hk.action}</span><span class="hotkey-key">${hk.key}</span>`;
            hotkeysGrid.appendChild(row);
        });
    }

    // Default select x64dbg
    populateToolCard("x64dbg");

    toolTabs.forEach(tab => {
        tab.addEventListener("click", () => {
            playBeepClick();
            toolTabs.forEach(btn => btn.classList.remove("active"));
            tab.classList.add("active");
            
            const toolKey = tab.getAttribute("data-tool");
            populateToolCard(toolKey);
            logToConsole("system", `Queried database stack for tool: [${toolKey.toUpperCase()}]`);
        });
    });

    // -------------------------------------------------------------
    // 5. HUD WORKSPACE MAIN TABS (Center panel)
    // -------------------------------------------------------------
    const wsTabs = document.querySelectorAll(".workspace-tab-btn");
    const wsContents = document.querySelectorAll(".workspace-content");

    wsTabs.forEach(tab => {
        tab.addEventListener("click", () => {
            playBeepClick();
            wsTabs.forEach(btn => btn.classList.remove("active"));
            tab.classList.add("active");

            const targetWs = tab.getAttribute("data-workspace");
            wsContents.forEach(content => {
                content.classList.remove("active");
                if (content.id === `workspace-${targetWs}`) {
                    content.classList.add("active");
                }
            });

            logToConsole("system", `Active viewport switched to: [VISUALIZER: ${targetWs.toUpperCase()}]`);
            
            // Recalculate Control Flow lines when visualizer 1 loads
            if (targetWs === "patcher") {
                setTimeout(drawGridLayout, 50);
            }
        });
    });

    // -------------------------------------------------------------
    // 6. VISUALIZER 1: CONTROL FLOW GRAPH & CRACKER ENGINE
    // -------------------------------------------------------------
    let isBinaryPatched = false;

    // SVG routing paths update calculation
    function drawGridLayout() {
        const patcherContent = document.getElementById("workspace-patcher");
        if (!patcherContent.classList.contains("active")) return;

        const startNode = document.getElementById("cfg-node-start");
        const decNode = document.getElementById("cfg-node-decision");
        const succNode = document.getElementById("cfg-node-success");
        const failNode = document.getElementById("cfg-node-fail");
        const svg = document.getElementById("cfg-lines");

        if (!startNode || !decNode || !succNode || !failNode || !svg) return;

        // Get relative bounds
        const containerRect = svg.getBoundingClientRect();

        const getCenterCoords = (elem) => {
            const rect = elem.getBoundingClientRect();
            return {
                x: (rect.left + rect.width / 2) - containerRect.left,
                y: (rect.top + rect.height / 2) - containerRect.top,
                top: rect.top - containerRect.top,
                bottom: rect.bottom - containerRect.top,
                left: rect.left - containerRect.left,
                right: rect.right - containerRect.left
            };
        };

        const startPt = getCenterCoords(startNode);
        const decPt = getCenterCoords(decNode);
        const succPt = getCenterCoords(succNode);
        const failPt = getCenterCoords(failNode);

        // Path from start to decision node
        const p1 = document.getElementById("path-start-to-decision");
        p1.setAttribute("d", `M ${startPt.x},${startPt.bottom} L ${decPt.x},${decPt.top}`);

        // Path to success (green branch)
        const pSucc = document.getElementById("path-to-success");
        // Route from bottom corners of decision to top center of targets
        pSucc.setAttribute("d", `M ${decPt.left},${decPt.y} C ${decPt.left - 50},${decPt.y + 40} ${succPt.x},${succPt.top - 40} ${succPt.x},${succPt.top}`);

        // Path to failure (red branch)
        const pFail = document.getElementById("path-to-fail");
        pFail.setAttribute("d", `M ${decPt.right},${decPt.y} C ${decPt.right + 50},${decPt.y + 40} ${failPt.x},${failPt.top - 40} ${failPt.x},${failPt.top}`);

        // Setup animated offset particle trajectory coordinates
        updateCFGParticleFlow();
    }

    function updateCFGParticleFlow() {
        const p1 = document.getElementById("path-start-to-decision");
        const pSucc = document.getElementById("path-to-success");
        const pFail = document.getElementById("path-to-fail");
        const particle = document.getElementById("pulse-particle-main");

        if (!p1 || !pSucc || !pFail || !particle) return;

        const path1Str = p1.getAttribute("d");
        const pathSuccStr = pSucc.getAttribute("d");
        const pathFailStr = pFail.getAttribute("d");

        // Combine string routes so particle does one continuous loop: Start -> Check -> Result
        let fullPath;
        if (!isBinaryPatched) {
            particle.classList.remove("patched-flow");
            fullPath = `${path1Str} ${pathFailStr}`;
        } else {
            particle.classList.add("patched-flow");
            fullPath = `${path1Str} ${pathSuccStr}`;
        }

        // Apply path to SVG runner element using raw CSS custom path rule
        particle.style.offsetPath = `path('${fullPath}')`;
    }

    // Call layout paths initially
    setTimeout(drawGridLayout, 300);

    // Toggle patch click events
    const btnPatch = document.getElementById("btn-toggle-patch");
    const btnRunPatched = document.getElementById("btn-run-patched");

    btnPatch.addEventListener("click", () => {
        isBinaryPatched = !isBinaryPatched;

        const asmOp = document.getElementById("asm-op-patch");
        const asmArgs = document.getElementById("asm-args-patch");
        const asmBytes = document.getElementById("asm-bytes-patch");
        const asmComment = document.getElementById("asm-comment-patch");
        const patchLine = document.getElementById("patchable-asm-line");
        
        const patchStatus = document.getElementById("patch-status");
        const patchHex = document.getElementById("patch-hex-diff");
        
        const cfgAsm = document.getElementById("cfg-asm-check");
        const cfgLbl = document.getElementById("cfg-patch-lbl");
        const decNode = document.getElementById("cfg-node-decision");

        if (isBinaryPatched) {
            playBeepEnter();
            // Patch logic: Change "JZ" (74 18) to "JNZ" (75 18) or unconditional "JMP" (EB 18)
            asmOp.innerText = "jnz";
            asmOp.className = "asm-op accent-green";
            asmBytes.innerText = "75 18";
            asmComment.innerText = "; Patched: Jump if key is valid (bypass invalid flag)";
            patchLine.className = "asm-line patched-branch";

            patchStatus.innerText = "CRACKED // MODIFIED";
            patchStatus.className = "accent-green";
            patchHex.innerHTML = `<span class="accent-red">74 18</span> ➡️ <span class="accent-green">75 18 (JZ ➡️ JNZ)</span>`;

            cfgAsm.innerText = "jnz loc_fail (BYPASSED)";
            cfgAsm.className = "accent-green";
            cfgLbl.innerText = "STATE: PATCHED (SUCCESS FLAGGED)";
            cfgLbl.className = "accent-green";
            decNode.classList.add("patched");

            logToConsole("system", "Patch applied to operational memory space at 0x7FF7492B1052.");
            logToConsole("debug", "Modifying offset 0x00001052: JZ (0x74) ➡️ JNZ (0x75). Checking validation bypass.");
        } else {
            playBeepClick();
            // Reset to unpatched
            asmOp.innerText = "jz";
            asmOp.className = "asm-op accent-purple";
            asmBytes.innerText = "74 18";
            asmComment.innerText = "; Jump if key is invalid (0)";
            patchLine.className = "asm-line active-branch";

            patchStatus.innerText = "ORIGINAL UNPATCHED";
            patchStatus.className = "accent-purple";
            patchHex.innerText = "74 18 ➡️ UNTOUCHED";

            cfgAsm.innerText = "jz loc_fail";
            cfgAsm.className = "accent-purple";
            cfgLbl.innerText = "STATE: ORIGINAL";
            cfgLbl.className = "accent-purple";
            decNode.classList.remove("patched");

            logToConsole("system", "Original bytes restored at instruction offset 0x7FF7492B1052.");
        }

        updateCFGParticleFlow();
    });

    btnRunPatched.addEventListener("click", () => {
        logToConsole("debug", "Spawning cracked process thread ... [PID: 4322]");
        logToConsole("debug", "Initializing license key stack integrity check: target input: [INVALID_LICENSE]");

        setTimeout(() => {
            logToConsole("debug", "Executing validation subroutine 'validate_license()'...");
        }, 300);

        setTimeout(() => {
            logToConsole("debug", "validate_license() returned 0x00000000 (Access Denied / Key Mismatch).");
            logToConsole("debug", "Inspecting test condition branch: RAX is 0.");
        }, 600);

        setTimeout(() => {
            if (isBinaryPatched) {
                playBeepSuccess();
                logToConsole("success", "BRANCH OVERRIDE: Patched JNZ checks RAX != 0. Since RAX == 0 (False check), the jump to loc_fail is BYPASSED!");
                logToConsole("success", "EXECUTION ROUTED: Proceeding to loc_success (Access Granted) block.");
                logToConsole("success", "CRACK SUCCESSFUL: Binary patched successfully. Program unlocked!");
            } else {
                playBeepFailure();
                logToConsole("warn", "BRANCH EVALUATION: JZ taken. RAX is 0 (License key invalid!).");
                logToConsole("warn", "EXECUTION ROUTED: Jumping to loc_fail (0x7FF7492B105B).");
                logToConsole("warn", "EXECUTION REJECTED: Program closed. Terminal state: ACCESS DENIED.");
            }
        }, 900);
    });

    // -------------------------------------------------------------
    // 7. VISUALIZER 2: DYNAMIC x64dbg CPU EMULATOR
    // -------------------------------------------------------------
    const debugInstructions = [
        { addr: "0x7FF7C0E11A10", op: "mov", args: "rsi, 0x7FF7C01402", comment: "; rsi = input buffer ptr ('RECKR')" },
        { addr: "0x7FF7C0E11A1A", op: "mov", args: "rdi, 0x7FF7C01450", comment: "; rdi = key buffer ptr ('RECRK')" },
        { addr: "0x7FF7C0E11A24", op: "xor", args: "rcx, rcx", comment: "; rcx = 0 (loop array index i)" },
        { addr: "0x7FF7C0E11A27", op: "mov", args: "al, [rsi + rcx]", comment: "; loc_loop: Load user character" },
        { addr: "0x7FF7C0E11A2B", op: "mov", args: "bl, [rdi + rcx]", comment: "; Load correct character" },
        { addr: "0x7FF7C0E11A2F", op: "cmp", args: "al, bl", comment: "; Compare registers AL vs BL" },
        { addr: "0x7FF7C0E11A31", op: "jne", args: "loc_fail", comment: "; If mismatch (EFLAGS Zero = 0), jump to fail" },
        { addr: "0x7FF7C0E11A37", op: "inc", args: "rcx", comment: "; Increment loop index i" },
        { addr: "0x7FF7C0E11A3A", op: "cmp", args: "rcx, 0x05", comment: "; Finished checking 5 characters?" },
        { addr: "0x7FF7C0E11A3E", op: "jl", args: "loc_loop", comment: "; If i < 5, loop back to comparison" },
        { addr: "0x7FF7C0E11A44", op: "mov", args: "eax, 1", comment: "; Success: Set validation return to 1" },
        { addr: "0x7FF7C0E11A49", op: "jmp", args: "loc_exit", comment: "; Jump to procedure exit" },
        { addr: "0x7FF7C0E11A4D", op: "xor", args: "eax, eax", comment: "; loc_fail: clear eax (failure code 0)" },
        { addr: "0x7FF7C0E11A4F", op: "ret", args: "", comment: "; loc_exit: Return to caller function" }
    ];

    const initialRegistersState = {
        RAX: "0x0000000000000000",
        RBX: "0x0000000000000000",
        RCX: "0x0000000000000000",
        RDX: "0x0000000000000000",
        RSI: "0x00007FF7C0E14020",
        RDI: "0x00007FF7C0E14050",
        RSP: "0x0000009695CFF530",
        RIP: "0x00007FF7C0E11A10",
        ZF: "1"
    };

    let registers = { ...initialRegistersState };
    let debuggerInstructionPointer = 0; // Index in debugInstructions array
    let matchedCount = 0;

    const mockInputKey = "RECKR"; // Key provided by mock user
    const mockCorrectKey = "RECRK"; // Server-matched expected license

    const mockStack = [
        { offset: "[RSP + 0x18]", val: "0x00007FF7C0E14020", desc: "User input string ptr ('RECKR')" },
        { offset: "[RSP + 0x10]", val: "0x0000000000000005", desc: "Input buffer size (5)" },
        { offset: "[RSP + 0x08]", val: "0x00007FF7C0E123DF", desc: "Return address (license_check+0x8a)" },
        { offset: "[RSP + 0x00]", val: "0x0000009695CFF570", desc: "Saved RBP address frame pointer" }
    ];

    // Populate debugger layout elements
    function populateDebuggerUI() {
        // Build disassembly rows
        const disasmContainer = document.getElementById("dbg-instructions-container");
        disasmContainer.innerHTML = "";

        debugInstructions.forEach((inst, idx) => {
            const row = document.createElement("div");
            row.className = "dbg-asm-row";
            if (idx === debuggerInstructionPointer) {
                row.classList.add("dbg-current-eip");
            }
            if (inst.addr === "0x7FF7C0E11A10") {
                row.classList.add("dbg-breakpoint");
            }

            const bullet = document.createElement("span");
            bullet.className = "dbg-bullet";
            if (inst.addr === "0x7FF7C0E11A10") {
                bullet.classList.add("dbg-breakpoint");
            }
            row.appendChild(bullet);

            row.innerHTML += `
                <span class="dbg-addr">${inst.addr}</span>
                <span class="dbg-op">${inst.op}</span>
                <span class="dbg-args">${inst.args}</span>
                <span class="dbg-comment">${inst.comment}</span>
            `;
            disasmContainer.appendChild(row);
        });

        // Build Registers table rows
        const regBody = document.getElementById("dbg-registers-body");
        regBody.innerHTML = "";
        
        Object.keys(registers).forEach(reg => {
            const tr = document.createElement("tr");
            tr.id = `reg-row-${reg}`;
            
            // Format friendly values for readable column
            let descVal = registers[reg];
            if (reg === "RAX" || reg === "RBX") {
                // Show ASCII character if valid
                const byteVal = parseInt(registers[reg].slice(-2), 16);
                if (byteVal >= 32 && byteVal <= 126) {
                    descVal = `'${String.fromCharCode(byteVal)}' (0x${byteVal.toString(16).toUpperCase()})`;
                }
            } else if (reg === "RCX") {
                descVal = `Index: ${parseInt(registers[reg])}`;
            } else if (reg === "ZF") {
                descVal = `Zero Flag = ${registers[reg]}`;
            }

            tr.innerHTML = `<td>${reg}</td><td>${registers[reg]}</td><td>${descVal}</td>`;
            regBody.appendChild(tr);
        });

        // Build stack entries list
        const stackContainer = document.getElementById("dbg-stack-container");
        stackContainer.innerHTML = "";
        mockStack.forEach((entry, idx) => {
            const div = document.createElement("div");
            div.className = "stack-row";
            if (idx === 3) div.classList.add("active-sp"); // Current RSP top

            div.innerHTML = `
                <span class="stack-offset">${entry.offset}</span>
                <span class="stack-val">${entry.val}</span>
                <span class="stack-comment">${entry.desc}</span>
            `;
            stackContainer.appendChild(div);
        });
    }

    populateDebuggerUI();

    // Trigger update register highlighter styling
    function updateRegisterValue(reg, newVal) {
        if (registers[reg] !== newVal) {
            registers[reg] = newVal;
            const row = document.getElementById(`reg-row-${reg}`);
            if (row) {
                row.className = "register-highlight";
                // Let highlight decay
                setTimeout(() => {
                    row.classList.remove("register-highlight");
                }, 1000);
            }
        }
    }

    // Main single-stepping machine runner
    function stepDebugger() {
        if (debuggerInstructionPointer >= debugInstructions.length) {
            logToConsole("system", "Debugger target halted or terminated. Please reset.");
            return;
        }

        playBeepClick();
        const currentInst = debugInstructions[debuggerInstructionPointer];
        logToConsole("debug", `EIP = ${currentInst.addr} : ${currentInst.op} ${currentInst.args}`);

        const loopIndex = parseInt(registers.RCX, 16);

        // Core instructions state machine emulator
        switch (debuggerInstructionPointer) {
            case 0: // MOV RSI, ptr to user input
                updateRegisterValue("RSI", "0x00007FF7C0E14020");
                debuggerInstructionPointer++;
                break;
            case 1: // MOV RDI, ptr to target key
                updateRegisterValue("RDI", "0x00007FF7C0E14050");
                debuggerInstructionPointer++;
                break;
            case 2: // XOR RCX, RCX
                updateRegisterValue("RCX", "0x0000000000000000");
                debuggerInstructionPointer++;
                break;
            case 3: // MOV AL, [RSI + RCX] (user key char)
                if (loopIndex < mockInputKey.length) {
                    const char = mockInputKey.charCodeAt(loopIndex);
                    const hexStr = "0x" + char.toString(16).padStart(16, "0");
                    updateRegisterValue("RAX", hexStr);
                    logToConsole("debug", `Loaded user character index ${loopIndex}: '${mockInputKey[loopIndex]}'`);
                }
                debuggerInstructionPointer++;
                break;
            case 4: // MOV BL, [RDI + RCX] (correct key char)
                if (loopIndex < mockCorrectKey.length) {
                    const char = mockCorrectKey.charCodeAt(loopIndex);
                    const hexStr = "0x" + char.toString(16).padStart(16, "0");
                    updateRegisterValue("RBX", hexStr);
                    logToConsole("debug", `Loaded correct character index ${loopIndex}: '${mockCorrectKey[loopIndex]}'`);
                }
                debuggerInstructionPointer++;
                break;
            case 5: // CMP AL, BL
                const alVal = parseInt(registers.RAX.slice(-2), 16);
                const blVal = parseInt(registers.RBX.slice(-2), 16);
                if (alVal === blVal) {
                    updateRegisterValue("ZF", "1");
                    logToConsole("debug", `Comparison passed: '${String.fromCharCode(alVal)}' == '${String.fromCharCode(blVal)}'. Zero Flag set (ZF = 1).`);
                } else {
                    updateRegisterValue("ZF", "0");
                    logToConsole("debug", `Comparison MISMATCH: '${String.fromCharCode(alVal)}' != '${String.fromCharCode(blVal)}'. Zero Flag cleared (ZF = 0).`);
                }
                debuggerInstructionPointer++;
                break;
            case 6: // JNE loc_fail
                if (registers.ZF === "0") {
                    logToConsole("warn", "Zero Flag is 0: Key mismatch detected. JUMP TAKEN to failure branch loc_fail!");
                    debuggerInstructionPointer = 12; // Jump to failure segment (xor eax, eax)
                } else {
                    logToConsole("success", "Zero Flag is 1: Matching character. Jump not taken, continuing comparative loop.");
                    debuggerInstructionPointer++;
                }
                break;
            case 7: // INC RCX
                const incIdx = loopIndex + 1;
                const idxHex = "0x" + incIdx.toString(16).padStart(16, "0");
                updateRegisterValue("RCX", idxHex);
                debuggerInstructionPointer++;
                break;
            case 8: // CMP RCX, 0x05
                if (parseInt(registers.RCX, 16) === 5) {
                    updateRegisterValue("ZF", "1");
                } else {
                    updateRegisterValue("ZF", "0");
                }
                debuggerInstructionPointer++;
                break;
            case 9: // JL loc_loop
                const nextIdx = parseInt(registers.RCX, 16);
                if (nextIdx < 5) {
                    logToConsole("debug", `Loop check: index ${nextIdx} < 5. JUMPING back to loc_loop (comparison routine).`);
                    debuggerInstructionPointer = 3; // Loop back
                } else {
                    logToConsole("debug", "Loop check: 5 characters compared. Proceeding to menu unlock.");
                    debuggerInstructionPointer++;
                }
                break;
            case 10: // MOV EAX, 1
                updateRegisterValue("RAX", "0x0000000000000001");
                debuggerInstructionPointer++;
                break;
            case 11: // JMP loc_exit
                debuggerInstructionPointer = 13; // Jump to RET
                break;
            case 12: // XOR EAX, EAX (loc_fail)
                updateRegisterValue("RAX", "0x0000000000000000");
                debuggerInstructionPointer++;
                break;
            case 13: // RET
                const retVal = registers.RAX;
                if (retVal === "0x0000000000000001") {
                    playBeepSuccess();
                    logToConsole("success", "Subroutine returned EAX = 1. TARGET SUBROUTINE LICENSED. ACCESS GRANTED.");
                } else {
                    playBeepFailure();
                    logToConsole("warn", "Subroutine returned EAX = 0. UNRECOGNIZED SERIAL KEY. VERIFICATION HALTED.");
                }
                debuggerInstructionPointer++; // Halts debugger EIP loop
                break;
        }

        // Advance simulated Instruction Pointer register
        if (debuggerInstructionPointer < debugInstructions.length) {
            updateRegisterValue("RIP", "0x0000" + debugInstructions[debuggerInstructionPointer].addr.slice(2));
        } else {
            updateRegisterValue("RIP", "0x0000000000000000");
        }

        populateDebuggerUI();
    }

    function resetDebugger() {
        playBeepEnter();
        registers = { ...initialRegistersState };
        debuggerInstructionPointer = 0;
        matchedCount = 0;
        populateDebuggerUI();
        logToConsole("system", "CPU Registers and EIP Context re-initialized. Memory stack loaded at ESP frame.");
    }

    document.getElementById("btn-dbg-step").addEventListener("click", stepDebugger);
    document.getElementById("btn-dbg-step-in").addEventListener("click", stepDebugger);
    document.getElementById("btn-dbg-reset").addEventListener("click", resetDebugger);

    // -------------------------------------------------------------
    // 8. ACCORDION KNOWLEDGE BASE TABS (Right Panel)
    // -------------------------------------------------------------
    const accordionCards = document.querySelectorAll(".vault-card");

    accordionCards.forEach(card => {
        const header = card.querySelector(".vault-card-header");
        header.addEventListener("click", () => {
            playBeepClick();
            
            const isExpanded = card.classList.contains("expanded");
            
            // Collapse all
            accordionCards.forEach(c => {
                c.classList.remove("expanded");
                const body = c.querySelector(".vault-card-body");
                body.style.maxHeight = null;
                body.style.opacity = 0;
                c.querySelector(".toggle-icon").innerText = "▲";
            });

            // Expand active if not already expanded
            if (!isExpanded) {
                card.classList.add("expanded");
                const body = card.querySelector(".vault-card-body");
                body.style.maxHeight = "250px";
                body.style.opacity = 1;
                card.querySelector(".toggle-icon").innerText = "▼";
                logToConsole("system", `Opened knowledge base index: [${card.getAttribute("data-card").toUpperCase()}]`);
            }
        });
    });

    // -------------------------------------------------------------
    // 9. SYSTEM TERMINAL SHELL SIMULATOR
    // -------------------------------------------------------------
    const termOutput = document.getElementById("terminal-output");
    const termInput = document.getElementById("terminal-input-field");

    function logToConsole(type, message) {
        const line = document.createElement("div");
        line.className = "console-line";
        
        const timestamp = new Date().toLocaleTimeString();
        let prefix = `<span class="c-sys">[SYS ${timestamp}]</span> `;

        if (type === "debug") {
            prefix = `<span class="c-dbg">[DBG ${timestamp}]</span> `;
        } else if (type === "success") {
            prefix = `<span class="c-succ">[SUCC ${timestamp}]</span> `;
        } else if (type === "warn") {
            prefix = `<span class="c-warn">[WARN ${timestamp}]</span> `;
        } else if (type === "user") {
            prefix = `<span class="c-user">[USER ${timestamp}]</span> `;
        }

        line.innerHTML = `${prefix}${message}`;
        termOutput.appendChild(line);

        // Keep bottom scroll locked
        termOutput.scrollTop = termOutput.scrollHeight;
    }

    // Default boot-up notifications logger logs
    logToConsole("system", "Initializing RE:Core Terminal Interface v1.0.4 ...");
    setTimeout(() => {
        logToConsole("system", "Target system linked. Memory offset database matched (PE32 Header map loaded).");
        logToConsole("debug", "Original Entry Point (OEP) isolated at segment memory index: 0x7FF7C0E11000.");
        logToConsole("debug", "Type /help inside console to list integrated shell command scripts!");
    }, 400);

    // Dynamic Clock in Header
    function updateClock() {
        const timeStr = new Date().toLocaleTimeString();
        document.getElementById("system-clock").innerText = timeStr;
    }
    setInterval(updateClock, 1000);
    updateClock();

    // Console user inputs key listener
    termInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            const rawVal = termInput.value.trim();
            termInput.value = "";

            if (!rawVal) return;

            playBeepEnter();
            logToConsole("user", rawVal);

            // Execute commands
            const cmd = rawVal.toLowerCase();

            if (cmd === "/help") {
                logToConsole("system", "INTEGRATED SHELL INSTRUCTION REPOSITORY:");
                logToConsole("system", "  /help         - Print active list of terminal script instructions.");
                logToConsole("system", "  /patch        - Toggle memory byte crack patches in Visualizer 1.");
                logToConsole("system", "  /step         - Step instructions pointer dynamically inside Visualizer 2.");
                logToConsole("system", "  /reset        - Reset CPU register simulator values.");
                logToConsole("system", "  /clear        - Sweep history buffer of terminal output.");
                logToConsole("system", "  /matrix       - Activate terminal cascading matrix retro canvas overlay.");
            } else if (cmd === "/patch") {
                btnPatch.click(); // Trigger JZ patch toggle click
            } else if (cmd === "/step") {
                // Force switch workspace view to Debugger to see changes
                const dbgTab = document.querySelector(".workspace-tab-btn[data-workspace='debugger']");
                if (dbgTab) dbgTab.click();
                stepDebugger();
            } else if (cmd === "/reset") {
                resetDebugger();
            } else if (cmd === "/clear") {
                termOutput.innerHTML = "";
                logToConsole("system", "Terminal lines history buffer swept.");
            } else if (cmd === "/matrix") {
                logToConsole("success", "Activating Matrix Digital Rain mode overlay. Retro scanlines amplified.");
                activateMatrixEffect();
            } else {
                logToConsole("warn", `Command execution failed: [${rawVal}] is not recognized as an internal diagnostic script.`);
            }
        }
    });

    // Retro Digital Rain Easter Egg function!
    function activateMatrixEffect() {
        // Change colors globally to retro toxic green matrix styling!
        document.documentElement.style.setProperty('--color-cyan', '#39ff14');
        document.documentElement.style.setProperty('--color-cyan-glow', 'rgba(57, 255, 20, 0.4)');
        document.documentElement.style.setProperty('--color-purple', '#39ff14');
        document.documentElement.style.setProperty('--color-purple-glow', 'rgba(57, 255, 20, 0.4)');
        document.documentElement.style.setProperty('--border-cyan', 'rgba(57, 255, 20, 0.3)');
        document.documentElement.style.setProperty('--border-purple', 'rgba(57, 255, 20, 0.3)');
        
        // Render digital cascade falling text characters on Background Canvas
        const columns = Math.floor(width / 16);
        const drops = Array(columns).fill(1);
        const symbols = "0101100101011101ABCDEF0123456789";

        function drawMatrix() {
            ctx.fillStyle = "rgba(4, 5, 8, 0.12)"; // Fade trail
            ctx.fillRect(0, 0, width, height);

            ctx.fillStyle = "#39ff14";
            ctx.font = "14px JetBrains Mono";
            ctx.shadowColor = "#39ff14";
            ctx.shadowBlur = 4;

            for (let i = 0; i < drops.length; i++) {
                const char = symbols[Math.floor(Math.random() * symbols.length)];
                ctx.fillText(char, i * 16, drops[i] * 16);

                if (drops[i] * 16 > height && Math.random() > 0.975) {
                    drops[i] = 0;
                }
                drops[i]++;
            }
            ctx.shadowBlur = 0;
        }

        // Overwrite background animation
        clearInterval(window.matrixInterval);
        window.matrixInterval = setInterval(drawMatrix, 35);
        
        logToConsole("success", "Grid circuit pathways overridden. Matrix stream sync complete.");
    }
});
