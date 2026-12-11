import React, { useState } from 'react';
import { ShieldCheck, ShieldAlert, Lock, LogOut, X, Loader2, ArrowRight } from 'lucide-react';
import { signInOwnerWithGoogle, signOutOwner, OwnerVerificationResult } from '../firebase';

interface OwnerLoginModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export const OwnerLoginModal: React.FC<OwnerLoginModalProps> = ({ onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInOwnerWithGoogle();
      onSuccess();
    } catch (err: any) {
      const msg = err?.message || 'Google Sign-In failed. Please try again.';
      if (msg.includes('popup-closed-by-user')) {
        setError('लॉगिन विंडो बंद कर दी गई। कृपया पुनः प्रयास करें।');
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-amber-300 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-stone-400 hover:text-stone-700 w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-amber-50 border-2 border-amber-400 p-1 flex items-center justify-center shadow-sm">
            <img
              src="/assets/aistudio/1000458525-removebg-preview_bca9c03d.png"
              alt="Verma Alankar Jewelers Logo"
              className="w-full h-full object-contain"
            />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-red-100 text-red-900 border border-red-200 text-[11px] font-bold mb-2">
            <Lock className="w-3 h-3" />
            OWNER-ONLY SECURE ACCESS
          </div>

          <h2 className="text-xl font-bold font-serif text-red-950">
            मालिक लॉगिन (Owner Login)
          </h2>
          <p className="text-xs text-stone-600 mt-1.5 leading-relaxed">
            <strong>वर्मा अलंकार ज्वेलर्स</strong> के Admin / Staff Mode में प्रवेश करने के लिए कृपया अपने अधिकृत Google खाते से साइन इन करें।
          </p>
        </div>

        <div className="mt-5 p-3.5 bg-amber-50/70 border border-amber-200 rounded-xl text-[11px] text-amber-950 space-y-1.5">
          <div className="flex items-center gap-1.5 font-bold">
            <ShieldCheck className="w-4 h-4 text-emerald-700 flex-shrink-0" />
            <span>बैकएंड सुरक्षा सत्यापित (Firebase Auth + Firestore Rules)</span>
          </div>
          <p className="text-stone-600">
            • सामान्य ग्राहक बिना लॉगिन के कैटलॉग व आज के भाव देख सकते हैं।
            <br />
            • डेटा अपडेट, रेट बदलाव व खाता-बही केवल अधिकृत OWNER के लिए सुरक्षित है।
          </p>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
            {error}
          </div>
        )}

        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            disabled={loading}
            onClick={handleGoogleLogin}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-red-950 via-red-900 to-amber-950 hover:from-red-900 hover:to-amber-900 text-amber-200 font-bold text-sm flex items-center justify-center gap-2.5 shadow-md transition-all disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>सत्यापित किया जा रहा है...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4 text-amber-300" />
                <span>Google से मालिक लॉगिन करें</span>
                <ArrowRight className="w-4 h-4 text-amber-300" />
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 px-4 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold text-xs"
          >
            पब्लिक रीड-ओनली मोड में वापस जाएं
          </button>
        </div>
      </div>
    </div>
  );
};

interface AccessDeniedModalProps {
  authStatus: OwnerVerificationResult;
  onDismiss: () => void;
}

export const AccessDeniedModal: React.FC<AccessDeniedModalProps> = ({
  authStatus,
  onDismiss,
}) => {
  const [signingOut, setSigningOut] = useState(false);

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await signOutOwner();
    } finally {
      setSigningOut(false);
      onDismiss();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 sm:p-7 shadow-2xl border-2 border-red-300 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-red-100 text-red-700 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div>
          <span className="inline-block px-3 py-0.5 rounded-full bg-red-100 text-red-800 font-bold text-[11px] uppercase tracking-wider mb-1.5">
            Access Denied • 403 Unauthorized
          </span>
          <h2 className="text-xl font-bold font-serif text-stone-900">
            अनधिकृत प्रवेश अस्वीकृत (Access Denied)
          </h2>
          <p className="text-xs text-stone-600 mt-1.5 leading-relaxed">
            यह खाता <strong>वर्मा अलंकार ज्वेलर्स</strong> के अधिकृत दुकान मालिक (OWNER) के रूप में पंजीकृत नहीं है।
          </p>
        </div>

        {authStatus.email && (
          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 text-xs text-stone-700">
            <span className="block text-[10px] uppercase text-stone-400 font-bold">
              Signed-in Account:
            </span>
            <span className="font-mono font-semibold text-stone-900">{authStatus.email}</span>
            <span className="block text-[11px] text-red-700 mt-1">
              अनुमति: केवल Public Read-Only Access
            </span>
          </div>
        )}

        <div className="space-y-2 pt-2">
          <button
            type="button"
            disabled={signingOut}
            onClick={handleLogout}
            className="w-full py-2.5 px-4 rounded-xl bg-red-900 hover:bg-red-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm"
          >
            <LogOut className="w-4 h-4" />
            <span>{signingOut ? 'लॉगआउट हो रहा है...' : 'लॉगआउट करें और पब्लिक स्टोर देखें'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
