import { useRef, useEffect, useCallback } from 'react';

/**
 * useWebcam — Manages webcam stream lifecycle
 * Returns { videoRef, streamRef, startCamera, stopCamera }
 */
export function useWebcam() {
    const videoRef = useRef(null);
    const streamRef = useRef(null);

    const startCamera = useCallback(async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                    facingMode: 'user',
                    frameRate: { ideal: 30, max: 60 },
                },
                audio: false,
            });
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                await videoRef.current.play();
            }
            return true;
        } catch (err) {
            console.error('Camera error:', err);
            return false;
        }
    }, []);

    const stopCamera = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(t => t.stop());
            streamRef.current = null;
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
    }, []);

    useEffect(() => () => stopCamera(), [stopCamera]);

    return { videoRef, streamRef, startCamera, stopCamera };
}
