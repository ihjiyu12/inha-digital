import React, { useEffect, useRef, useState } from 'react';
import { BadgeCheck, Camera, Clock, Lock, Upload, X, CheckCircle2 } from 'lucide-react';
import { CAMPUS_BANNER_IMAGE } from '../data/sampleData';
import { ResilientImage } from './ResilientImage';
import { CameraModal } from './CameraModal';

interface OnboardingViewProps {
  onVerified: (info: { email: string; method: 'webmail' | 'student_id' }) => void;
}

export const OnboardingView: React.FC<OnboardingViewProps> = ({ onVerified }) => {
  const [emailPrefix, setEmailPrefix] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(180);
  const [otpDigits, setOtpDigits] = useState<string[]>(['4', '8', '2', '', '', '']);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isStudentIdModalOpen, setIsStudentIdModalOpen] = useState(false);
  const [studentIdPreview, setStudentIdPreview] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);
  const idFileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!codeSent || secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [codeSent, secondsLeft]);

  const formattedTimer = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(
    secondsLeft % 60,
  ).padStart(2, '0')}`;

  const handleSendCode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = emailPrefix.trim().replace(/@itc\.ac\.kr$/i, '');
    if (!cleaned) {
      setEmailPrefix('202244012');
    }
    setCodeSent(true);
    setSecondsLeft(180);
    setOtpDigits(['', '', '', '', '', '']);
    setErrorMsg(null);
    setTimeout(() => {
      otpRefs.current[0]?.focus();
    }, 50);
  };

  const tryVerifyOtp = (digits: string[]) => {
    if (digits.every((d) => /^\d$/.test(d))) {
      const fullEmail = `${(emailPrefix.trim() || '202244012').replace(/@itc\.ac\.kr$/i, '')}@itc.ac.kr`;
      onVerified({ email: fullEmail, method: 'webmail' });
    }
  };

  const handleOtpChange = (index: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, '');
    if (!cleaned) {
      const next = [...otpDigits];
      next[index] = '';
      setOtpDigits(next);
      return;
    }

    // Handle paste of 6 digits
    if (cleaned.length > 1) {
      const next = [...otpDigits];
      for (let i = 0; i < 6; i++) {
        next[i] = cleaned[i] || '';
      }
      setOtpDigits(next);
      const lastFilled = Math.min(5, cleaned.length - 1);
      otpRefs.current[lastFilled]?.focus();
      tryVerifyOtp(next);
      return;
    }

    const next = [...otpDigits];
    next[index] = cleaned.slice(-1);
    setOtpDigits(next);
    setErrorMsg(null);

    if (index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
    tryVerifyOtp(next);
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleManualVerify = () => {
    if (otpDigits.every((d) => /^\d$/.test(d))) {
      tryVerifyOtp(otpDigits);
    } else {
      setErrorMsg('인증번호 6자리를 모두 입력해주세요. (테스트용 아무 숫자 6자리 가능)');
    }
  };

  const handleStudentIdFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      setStudentIdPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleCompleteStudentIdAuth = () => {
    if (!studentIdPreview) return;
    onVerified({ email: 'student_id_verified@itc.ac.kr', method: 'student_id' });
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] flex flex-col items-center justify-center px-4 py-6 lg:py-10">
      <div className="w-full max-w-[440px] lg:max-w-4xl lg:grid lg:grid-cols-12 lg:gap-8 lg:items-center">
        {/* Left / Top Visual Hero */}
        <div className="lg:col-span-6">
          <div className="rounded-3xl overflow-hidden bg-white shadow-sm border border-slate-100">
            <div className="aspect-[16/10] w-full bg-indigo-50/50">
              <ResilientImage
                src={CAMPUS_BANNER_IMAGE}
                alt="인하공업전문대학 캠퍼스 항공 격납고 및 본관 일러스트"
                className="w-full h-full object-cover"
                fallbackLabel="인하공전 캠퍼스"
              />
            </div>
          </div>

          <h1 className="mt-5 text-[24px] sm:text-[28px] font-extrabold tracking-tight text-slate-900 leading-[1.3] text-balance">
            오직 인하공전 학우들만의
            <br />
            안전한 캠퍼스 마켓
          </h1>

          <div className="mt-4 rounded-2xl bg-[#EEF0FF] px-4 py-3.5 flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-white/80 text-[#4F46E5] flex items-center justify-center shrink-0 mt-0.5">
              <Lock className="w-3.5 h-3.5" />
            </div>
            <p className="text-[13px] font-semibold text-[#4338CA] leading-snug">
              외부인 0% 검증 완료! 100% 동문 인증으로 사기 걱정 없는 직거래
            </p>
          </div>

          <div className="hidden lg:flex mt-5 rounded-full bg-white border border-slate-200/80 px-4 py-2.5 items-center justify-center gap-2 shadow-2xs">
            <BadgeCheck className="w-4 h-4 text-[#4F46E5] shrink-0" />
            <span className="text-xs font-medium text-slate-600">
              인하공전 24개 학과 총 6,400여 명의 학우가 이미 활동 중입니다
            </span>
          </div>
        </div>

        {/* Right / Bottom Auth Card */}
        <div className="lg:col-span-6 mt-5 lg:mt-0">
          <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-slate-100">
            <form onSubmit={handleSendCode}>
              <label
                htmlFor="itc-webmail-input"
                className="block text-[13px] font-bold text-slate-800 mb-2.5"
              >
                학교 공식 웹메일 인증 (@itc.ac.kr)
              </label>

              <div className="flex items-center rounded-xl bg-[#F3F5F9] px-3.5 h-12 border border-transparent focus-within:border-[#4F46E5] focus-within:bg-white transition-colors">
                <input
                  id="itc-webmail-input"
                  type="text"
                  value={emailPrefix}
                  onChange={(e) => setEmailPrefix(e.target.value)}
                  placeholder="학번 또는 웹메일 아이디"
                  className="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none min-w-0"
                />
                <span className="text-sm font-medium text-slate-500 pl-2 shrink-0">@itc.ac.kr</span>
              </div>

              <button
                type="submit"
                className="mt-3 w-full h-12 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] active:scale-[0.99] text-white font-bold text-sm transition-all shadow-sm shadow-indigo-500/20 cursor-pointer"
              >
                {codeSent ? '인증번호 다시 받기' : '인증번호 받기'}
              </button>
            </form>

            <div className="my-5 border-t border-slate-100" />

            <div className="flex items-center justify-between mb-3">
              <span className="text-[13px] font-bold text-slate-800">인증번호 6자리 입력</span>
              <span className="inline-flex items-center gap-1 text-[13px] font-bold text-[#FF5A36] font-mono-num">
                <Clock className="w-3.5 h-3.5" />
                {formattedTimer}
              </span>
            </div>

            <div className="grid grid-cols-6 gap-2">
              {otpDigits.map((digit, idx) => {
                const isFilled = digit !== '';
                return (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    placeholder="·"
                    aria-label={`인증번호 ${idx + 1}번째 자리`}
                    className={`h-13 rounded-xl text-center text-lg font-extrabold font-mono-num border-2 border-dashed transition-colors focus:outline-none ${
                      isFilled
                        ? 'bg-[#EEF0FF] border-[#4F46E5]/60 text-[#4338CA]'
                        : 'bg-[#F8FAFC] border-slate-200 text-slate-900 focus:border-[#4F46E5]'
                    }`}
                  />
                );
              })}
            </div>

            {errorMsg && <p className="mt-2.5 text-xs font-medium text-[#FF5A36]">{errorMsg}</p>}

            {otpDigits.every((d) => /^\d$/.test(d)) && (
              <button
                type="button"
                onClick={handleManualVerify}
                className="mt-3 w-full h-11 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
              >
                인증 완료하고 마켓 입장하기
              </button>
            )}

            <p className="mt-3 text-[11px] text-slate-400 text-center">
              아무 숫자 6자리를 입력하면 즉시 동문 인증이 완료됩니다
            </p>

            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={() => setIsStudentIdModalOpen(true)}
                className="text-xs font-medium text-slate-500 underline underline-offset-4 hover:text-[#4F46E5] transition-colors leading-relaxed cursor-pointer"
              >
                웹메일 사용이 어렵다면? 모바일 학생증 캡처로 1분 간편 인증하기
              </button>
            </div>
          </div>

          <div className="lg:hidden mt-6 rounded-full bg-white border border-slate-200/80 px-4 py-2.5 flex items-center justify-center gap-2 shadow-2xs">
            <BadgeCheck className="w-4 h-4 text-[#4F46E5] shrink-0" />
            <span className="text-xs font-medium text-slate-600">
              인하공전 24개 학과 총 6,400여 명의 학우가 이미 활동 중입니다
            </span>
          </div>
        </div>
      </div>

      {/* Student ID Quick Verification Modal */}
      {isStudentIdModalOpen && (
        <div
          className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="모바일 학생증 간편 인증"
        >
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">모바일 학생증 간편 인증</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  인하공전 스마트캠퍼스 모바일 학생증 캡처 또는 실물 학생증을 등록해주세요.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsStudentIdModalOpen(false)}
                className="w-10 h-10 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100"
                aria-label="닫기"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <input
              ref={idFileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleStudentIdFile(file);
              }}
              className="hidden"
            />

            {studentIdPreview ? (
              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50">
                <img
                  src={studentIdPreview}
                  alt="업로드된 학생증 미리보기"
                  className="w-full h-48 object-contain bg-slate-100"
                />
                <div className="px-4 py-2.5 bg-emerald-50 text-emerald-700 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  인하공업전문대학 재학생 학생증 이미지가 확인되었습니다.
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setIsCameraOpen(true)}
                  className="h-32 rounded-2xl border-2 border-dashed border-[#4F46E5]/50 bg-[#EEF0FF]/40 hover:bg-[#EEF0FF] flex flex-col items-center justify-center gap-2 text-[#4F46E5] transition-colors cursor-pointer"
                >
                  <Camera className="w-6 h-6" />
                  <span className="text-xs font-bold">카메라로 촬영</span>
                </button>
                <button
                  type="button"
                  onClick={() => idFileInputRef.current?.click()}
                  className="h-32 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 flex flex-col items-center justify-center gap-2 text-slate-700 transition-colors cursor-pointer"
                >
                  <Upload className="w-6 h-6" />
                  <span className="text-xs font-bold">캡처 이미지 선택</span>
                </button>
              </div>
            )}

            <div className="mt-5 flex items-center gap-2.5">
              {studentIdPreview && (
                <button
                  type="button"
                  onClick={() => setStudentIdPreview(null)}
                  className="h-12 px-4 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  다시 선택
                </button>
              )}
              <button
                type="button"
                disabled={!studentIdPreview}
                onClick={handleCompleteStudentIdAuth}
                className="flex-1 h-12 rounded-xl bg-[#4F46E5] disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-sm transition-colors cursor-pointer"
              >
                1분 간편 인증 완료하기
              </button>
            </div>
          </div>
        </div>
      )}

      <CameraModal
        isOpen={isCameraOpen}
        title="학생증 촬영"
        subtitle="학번과 이름이 잘 보이도록 프레임 안에 맞춰주세요."
        onClose={() => setIsCameraOpen(false)}
        onCaptureFile={handleStudentIdFile}
      />
    </div>
  );
};
