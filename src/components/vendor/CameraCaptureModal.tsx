import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, X, RefreshCw, Check, AlertCircle, SwitchCamera } from 'lucide-react';

interface CameraCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (file: File) => void;
  documentLabel: string;
}

export const CameraCaptureModal: React.FC<CameraCaptureModalProps> = ({
  isOpen,
  onClose,
  onCapture,
  documentLabel,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const fallbackInputRef = useRef<HTMLInputElement>(null);

  const stopStream = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  }, [stream]);

  const startCamera = useCallback(async (facing: 'environment' | 'user') => {
    setIsStarting(true);
    setCameraError(null);
    try {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facing,
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });
      setStream(newStream);
      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
      }
    } catch (err: any) {
      console.warn('Camera stream error:', err);
      setCameraError(
        err?.message?.includes('Permission')
          ? 'Camera permission was denied. Please allow camera access in your browser or use file upload.'
          : 'Unable to start camera. You can capture a photo using your device camera below.'
      );
    } finally {
      setIsStarting(false);
    }
  }, [stream]);

  useEffect(() => {
    if (isOpen && !capturedPhoto) {
      void startCamera(facingMode);
    }
    return () => {
      stopStream();
    };
  }, [isOpen, facingMode]);

  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    setCapturedPhoto(dataUrl);
    stopStream();
  };

  const handleRetake = () => {
    setCapturedPhoto(null);
    void startCamera(facingMode);
  };

  const handleConfirm = () => {
    if (!capturedPhoto || !canvasRef.current) return;
    canvasRef.current.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `camera_${Date.now()}.jpg`, { type: 'image/jpeg' });
        onCapture(file);
        handleClose();
      },
      'image/jpeg',
      0.9
    );
  };

  const handleClose = () => {
    stopStream();
    setCapturedPhoto(null);
    setCameraError(null);
    onClose();
  };

  const toggleCamera = () => {
    const nextFacing = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextFacing);
  };

  const handleFallbackFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onCapture(file);
      handleClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs">
      <div className="relative w-full max-w-lg bg-[#FAF7F2] rounded-3xl overflow-hidden shadow-2xl border border-[#ECE7DD] max-h-[94vh] flex flex-col">
        
        {/* Header */}
        <div className="px-4 py-3.5 sm:px-6 sm:py-4 bg-white border-b border-[#ECE7DD] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-[#541B27]" />
            <span className="font-serif font-bold text-sm sm:text-base text-[#252321] line-clamp-1">
              Capture Photo — {documentLabel}
            </span>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 text-[#6A635B] hover:text-[#252321] hover:bg-[#FAF7F2] rounded-full transition-colors flex-shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Video / Preview Viewport */}
        <div className="relative aspect-[4/3] max-h-[50vh] sm:max-h-[60vh] bg-black overflow-hidden flex items-center justify-center">
          {capturedPhoto ? (
            <img src={capturedPhoto} alt="Captured preview" className="w-full h-full object-contain" />
          ) : (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
                onLoadedMetadata={() => videoRef.current?.play()}
              />
              {isStarting && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-white text-xs gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin" /> Starting camera...
                </div>
              )}
            </>
          )}

          {/* Fallback Error Banner */}
          {cameraError && !capturedPhoto && (
            <div className="absolute inset-0 p-6 bg-stone-900/90 text-white flex flex-col items-center justify-center text-center gap-3">
              <AlertCircle className="w-8 h-8 text-amber-400" />
              <p className="text-xs text-stone-200 max-w-xs">{cameraError}</p>
              <button
                type="button"
                onClick={() => fallbackInputRef.current?.click()}
                className="px-4 py-2 bg-[#541B27] hover:bg-[#4A101E] text-white rounded-xl text-xs font-semibold"
              >
                Snap with Device Camera App
              </button>
              <input
                ref={fallbackInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handleFallbackFile}
              />
            </div>
          )}

          <canvas ref={canvasRef} className="hidden" />

          {/* Flip camera button for mobile devices */}
          {!capturedPhoto && stream && (
            <button
              type="button"
              onClick={toggleCamera}
              className="absolute top-3 right-3 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full backdrop-blur-xs transition-colors"
              title="Flip camera"
            >
              <SwitchCamera className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Controls */}
        <div className="p-3.5 sm:p-5 bg-white border-t border-[#ECE7DD] flex items-center justify-between gap-2 sm:gap-3">
          {capturedPhoto ? (
            <>
              <button
                type="button"
                onClick={handleRetake}
                className="flex items-center gap-1.5 px-3 sm:px-4 py-2 border border-[#D5C9B3] hover:border-[#541B27] text-xs font-semibold text-[#252321] rounded-xl transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Retake
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="flex items-center gap-1.5 px-3.5 sm:px-5 py-2 bg-[#541B27] hover:bg-[#4A101E] text-xs font-semibold text-white rounded-xl shadow-xs transition-all cursor-pointer"
              >
                <Check className="w-4 h-4" /> Use Photo
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleClose}
                className="px-3 sm:px-4 py-2 text-xs font-semibold text-[#6A635B] hover:text-[#252321] rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCapture}
                disabled={!stream || isStarting}
                className="flex items-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-2 sm:py-2.5 bg-[#541B27] hover:bg-[#4A101E] disabled:opacity-50 text-xs font-bold text-white rounded-full shadow-md transition-all cursor-pointer"
              >
                <Camera className="w-4 h-4" /> Snap Photo
              </button>
            </>
          )}
        </div>

      </div>
    </div>
  );
};

