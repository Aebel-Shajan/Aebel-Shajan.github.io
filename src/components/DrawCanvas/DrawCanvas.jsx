import { useEffect, useRef } from 'react';
import './DrawCanvas.css';

// How long a stroke stays fully visible, then how long it takes to fade out (ms).
const HOLD_MS = 1500;
const FADE_MS = 1000;
const LIFETIME_MS = HOLD_MS + FADE_MS;

const LINE_WIDTH = 3;
const LINE_COLOR = '128, 128, 128'; // rgb, alpha is added per segment

// Pressing down on any of these starts nothing, so links, buttons, form fields
// and cards keep working as normal. Add data-no-draw to opt anything else out.
const INTERACTIVE = [
    'a',
    'button',
    'input',
    'textarea',
    'select',
    'label',
    'summary',
    'iframe',
    'canvas',
    '[role="button"]',
    '[contenteditable]',
    '.card',
    '#navbar',
    '[data-no-draw]',
].join(',');

/**
 * A full-screen canvas behind the page. Click and drag on the background to
 * draw; each point fades out a couple of seconds after it was drawn.
 */
const DrawCanvas = () => {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');

        // Each stroke is a list of points: { x, y, t } (t = time drawn).
        let strokes = [];
        let current = null;
        let frame = null;

        const resize = () => {
            const dpr = window.devicePixelRatio || 1;
            canvas.width = window.innerWidth * dpr;
            canvas.height = window.innerHeight * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            render();
        };

        const render = () => {
            const now = performance.now();
            ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
            ctx.lineWidth = LINE_WIDTH;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            // Drop points that have fully faded, trimming each stroke in place so
            // `current` still points at the stroke being drawn.
            for (const s of strokes) {
                let expired = 0;
                while (expired < s.length && now - s[expired].t >= LIFETIME_MS) expired++;
                if (expired > 0) s.splice(0, expired);
            }
            strokes = strokes.filter((s) => s.length > 0 || s === current);

            for (const stroke of strokes) {
                for (let i = 0; i < stroke.length; i++) {
                    const a = stroke[i - 1] || stroke[i];
                    const b = stroke[i];
                    const age = now - b.t;
                    const alpha = age < HOLD_MS ? 1 : 1 - (age - HOLD_MS) / FADE_MS;
                    ctx.strokeStyle = `rgba(${LINE_COLOR}, ${alpha})`;
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.stroke();
                }
            }
        };

        // Only animate while there is something on screen.
        const loop = () => {
            render();
            frame = strokes.length > 0 ? requestAnimationFrame(loop) : null;
        };
        const startLoop = () => {
            if (frame === null) frame = requestAnimationFrame(loop);
        };

        const addPoint = (e) => {
            current.push({ x: e.clientX, y: e.clientY, t: performance.now() });
            startLoop();
        };

        const onDown = (e) => {
            // Mouse only, so touch scrolling on phones is untouched.
            if (e.pointerType !== 'mouse' || e.button !== 0) return;
            if (e.target.closest && e.target.closest(INTERACTIVE)) return;
            e.preventDefault(); // stop the drag from selecting text
            current = [];
            strokes.push(current);
            addPoint(e);
        };

        const onMove = (e) => {
            if (!current) return;
            // Use the browser's in-between samples for smoother lines.
            const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
            for (const ev of events.length ? events : [e]) addPoint(ev);
        };

        const onUp = () => {
            current = null;
        };

        resize();
        window.addEventListener('resize', resize);
        window.addEventListener('pointerdown', onDown);
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
        window.addEventListener('blur', onUp);

        return () => {
            if (frame !== null) cancelAnimationFrame(frame);
            window.removeEventListener('resize', resize);
            window.removeEventListener('pointerdown', onDown);
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onUp);
            window.removeEventListener('blur', onUp);
        };
    }, []);

    return <canvas ref={canvasRef} id="draw-canvas" aria-hidden="true" />;
};

export default DrawCanvas;
