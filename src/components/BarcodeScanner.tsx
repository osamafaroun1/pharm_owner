import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

interface Props {
  onScan: (barcode: string) => void;
  onClose: () => void;
}

export default function BarcodeScanner({ onScan, onClose }: Props) {
  const scannerRef   = useRef<Html5Qrcode | null>(null);
  const isRunningRef = useRef(false);
  const [error,   setError]   = useState('');
  const [started, setStarted] = useState(false);
  const divId = useRef(`barcode-scanner-${Date.now()}`).current;

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    let cancelled = false;

    const scanner = new Html5Qrcode(divId);
    scannerRef.current = scanner;

    scanner.start(
      { facingMode: 'environment' },
      { fps: 10, qrbox: { width: 280, height: 140 } },
      (decodedText) => {
        if (cancelled) return;
        isRunningRef.current = false;
        scanner.stop().catch(() => {}).finally(() => {
          if (!cancelled) onScan(decodedText);
        });
      },
      () => {}
    )
    .then(() => {
      if (!cancelled) { isRunningRef.current = true; setStarted(true); }
    })
    .catch(err => {
      if (cancelled) return;
      isRunningRef.current = false;
      const msg = typeof err === 'string' ? err : err?.message || '';
      setError(msg.toLowerCase().includes('notallowed') || msg.toLowerCase().includes('permission')
        ? 'لم يتم السماح بالوصول للكاميرا.\nيرجى السماح من إعدادات المتصفح.'
        : 'تعذر تشغيل الكاميرا.\nتأكد من أن الكاميرا غير مستخدمة في تطبيق آخر.');
    });

    return () => {
      cancelled = true;
      document.body.style.overflow = '';
      if (isRunningRef.current && scannerRef.current) {
        isRunningRef.current = false;
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, []);

  const handleClose = () => {
    if (isRunningRef.current && scannerRef.current) {
      isRunningRef.current = false;
      scannerRef.current.stop().catch(() => {}).finally(() => onClose());
    } else {
      onClose();
    }
  };

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
      onClick={handleClose}
    >
      <div
        style={{ background: 'white', borderRadius: 20, overflow: 'hidden', width: '100%', maxWidth: 480, boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid #f1f5f9' }}>
          <button onClick={handleClose}
            style={{ width: 32, height: 32, borderRadius: 8, background: '#f1f5f9', border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 700, color: '#64748b' }}>
            ✕
          </button>
          <div style={{ fontWeight: 800, fontSize: 16 }}>مسح باركود المنتج</div>
        </div>

        {/* Camera */}
        <div style={{ position: 'relative', background: '#000', minHeight: 260, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {error ? (
            <div style={{ padding: '32px 24px', textAlign: 'center', background: 'white', width: '100%' }}>
              <div style={{ fontSize: 44, marginBottom: 12 }}>📷</div>
              <div style={{ fontWeight: 700, marginBottom: 8 }}>لا يمكن فتح الكاميرا</div>
              <div style={{ fontSize: 13, color: '#64748b', lineHeight: 1.7, whiteSpace: 'pre-line', marginBottom: 20 }}>{error}</div>
              <button onClick={handleClose}
                style={{ background: '#0f172a', color: 'white', border: 'none', borderRadius: 8, padding: '10px 28px', fontFamily: 'Cairo', fontWeight: 700, cursor: 'pointer', fontSize: 14 }}>
                إغلاق
              </button>
            </div>
          ) : (
            <>
              <div id={divId} style={{ width: '100%' }} />
              {!started && (
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#111' }}>
                  <div style={{ width: 32, height: 32, border: '3px solid #e2e8f0', borderTopColor: '#22c55e', borderRadius: '50%', animation: 'spin .8s linear infinite' }} />
                  <div style={{ marginTop: 14, fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>جاري تشغيل الكاميرا...</div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Hint */}
        {!error && (
          <div style={{ padding: '12px 20px', textAlign: 'center', fontSize: 13, color: '#64748b', fontWeight: 600, background: '#f8fafc', borderTop: '1px solid #f1f5f9' }}>
            📦 وجّه الكاميرا نحو باركود المنتج
          </div>
        )}
      </div>
    </div>
  );
}