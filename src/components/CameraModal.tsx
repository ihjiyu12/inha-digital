import React, { useEffect, useRef, useState } from 'react';
import { Camera, RefreshCw, Upload, X, Check } from 'lucide-react';

interface CameraModalProps {
  isOpen: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  onCaptureFile: (file: File) => void;
}

export const CameraModal: React.FC<CameraModalProps> = ({
  isOpen,
  title,
  subtitle,
  onClose,
  onCaptureFile,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedPreview, setCapturedPreview] = useState<string | null>(null);
  const [capturedBlob, setCapturedBlob] = useState<Blob | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    if (!isOpen) {
      stopStream();
      setCapturedPreview(null);
      setCapturedBlob(null);
      setCameraError(null);
      return;
    }

    let cancelled = false;
    const startCamera = async () => {
      setCameraError(null);
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('이 브라우저에서는 실시간 카메라를 지원하지 않습니다. 아래 파일 선택을 이용해주세요.');
        return;
      }
      try {
        stopStream();
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch {
        if (!cancelled) {
          setCameraError('카메라 접근 권한이 없거나 연결된 카메라가 없습니다. 기기 앨범/카메라 파일 업로드로 촬영할 수 있습니다.');
        }
      }
    };

    if (!capturedPreview) {
      startCamera();
    }

    return () => {
      cancelled = true;
      stopStream();
    };
  }, [isOpen, facingMode, capturedPreview]);

  if (!isOpen) return null;

  const handleSnap = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    setCapturedPreview(dataUrl);
    canvas.toBlob(
      (blob) => {
        if (blob) setCapturedBlob(blob);
      },
      'image/jpeg',
      0.9,
    );
    stopStream();
  };

  const handleConfirmPhoto = () => {
    if (!capturedBlob) return;
    const file = new File([capturedBlob], `camera_${Date.now()}.jpg`, {
      type: 'image/jpeg',
    });
    onCaptureFile(file);
    onClose();
  };

  const handleNativeFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onCaptureFile(file);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900">{title}</h3>
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 transition-colors"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4">
          <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-slate-900 flex items-center justify-center">
            {capturedPreview ? (
              <img
                src={capturedPreview}
                alt="촬영된 사진 미리보기"
                className="w-full h-full object-cover"
              />
            ) : cameraError ? (
              <div className="px-6 text-center text-slate-300 text-xs leading-relaxed space-y-3">
                <Camera className="w-10 h-10 mx-auto text-slate-400" />
                <p>{cameraError}</p>
              </div>
            ) : (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleNativeFileChange}
            className="hidden"
          />

          <div className="mt-4 flex items-center gap-2.5">
            {capturedPreview ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setCapturedPreview(null);
                    setCapturedBlob(null);
                  }}
                  className="flex-1 h-12 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm flex items-center justify-center gap-2 hover:bg-slate-50 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  다시 찍기
                </button>
                <button
                  type="button"
                  onClick={handleConfirmPhoto}
                  className="flex-1 h-12 rounded-xl bg-[#4F46E5] text-white font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#4338CA] transition-colors"
                >
                  <Check className="w-4 h-4" />
                  사진 사용하기
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-12 px-4 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm flex items-center justify-center gap-2 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <Upload className="w-4 h-4" />
                  파일에서 선택
                </button>
                {!cameraError && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'))
                      }
                      className="h-12 w-12 rounded-xl border border-slate-200 text-slate-600 flex items-center justify-center hover:bg-slate-50 transition-colors shrink-0"
                      aria-label="카메라 전환"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleSnap}
                      className="flex-1 h-12 rounded-xl bg-[#4F46E5] text-white font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#4338CA] transition-colors"
                    >
                      <Camera className="w-4 h-4" />
                      촬영하기
                    </button>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
