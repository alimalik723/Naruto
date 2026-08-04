/**
 * drawLandmarks — renders hand skeleton on a canvas
 */

const CONNECTION_COLOR = 'rgba(59, 130, 246, 0.85)';
const JOINT_COLOR = '#60a5fa';
const TIP_COLOR = '#93c5fd';
const WRIST_COLOR = '#3b82f6';
const BBOX_COLOR = 'rgba(59, 130, 246, 0.4)';

// MediaPipe hand connections
const CONNECTIONS = [
    [0, 1], [1, 2], [2, 3], [3, 4],
    [0, 5], [5, 6], [6, 7], [7, 8],
    [9, 10], [10, 11], [11, 12],
    [13, 14], [14, 15], [15, 16],
    [17, 18], [18, 19], [19, 20],
    [0, 17], [0, 5], [5, 9], [9, 13], [13, 17],
];

const TIP_INDICES = [4, 8, 12, 16, 20];

export function drawHandLandmarks(ctx, landmarks, handedness, width, height) {
    if (!landmarks || landmarks.length === 0) return;

    landmarks.forEach((hand, handIdx) => {
        const label = handedness[handIdx]?.[0]?.categoryName || '';

        // Draw connections
        ctx.strokeStyle = CONNECTION_COLOR;
        ctx.lineWidth = 2.5;
        CONNECTIONS.forEach(([a, b]) => {
            const pa = hand[a], pb = hand[b];
            ctx.beginPath();
            ctx.moveTo(pa.x * width, pa.y * height);
            ctx.lineTo(pb.x * width, pb.y * height);
            ctx.stroke();
        });

        // Draw joints
        hand.forEach((pt, i) => {
            const x = pt.x * width;
            const y = pt.y * height;
            const isTip = TIP_INDICES.includes(i);
            const isWrist = i === 0;

            ctx.beginPath();
            ctx.arc(x, y, isWrist ? 6 : isTip ? 5 : 3.5, 0, Math.PI * 2);
            ctx.fillStyle = isWrist ? WRIST_COLOR : isTip ? TIP_COLOR : JOINT_COLOR;
            ctx.fill();

            // Glow on tips
            if (isTip) {
                ctx.save();
                ctx.shadowColor = '#60a5fa';
                ctx.shadowBlur = 10;
                ctx.beginPath();
                ctx.arc(x, y, 5, 0, Math.PI * 2);
                ctx.fillStyle = TIP_COLOR;
                ctx.fill();
                ctx.restore();
            }
        });

        // Bounding box
        const xs = hand.map(p => p.x * width);
        const ys = hand.map(p => p.y * height);
        const minX = Math.min(...xs) - 20;
        const minY = Math.min(...ys) - 20;
        const maxX = Math.max(...xs) + 20;
        const maxY = Math.max(...ys) + 20;

        ctx.strokeStyle = BBOX_COLOR;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 3]);
        ctx.strokeRect(minX, minY, maxX - minX, maxY - minY);
        ctx.setLineDash([]);

        // Hand label
        const labelX = (minX + maxX) / 2;
        ctx.font = '600 11px Outfit, Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(59, 130, 246, 0.9)';
        const lw = ctx.measureText(label).width + 16;
        ctx.fillRect(labelX - lw / 2, minY - 26, lw, 20);
        ctx.fillStyle = '#fff';
        ctx.fillText(label, labelX, minY - 11);
    });

    ctx.textAlign = 'left';
}

export function clearCanvas(ctx, width, height) {
    ctx.clearRect(0, 0, width, height);
}
