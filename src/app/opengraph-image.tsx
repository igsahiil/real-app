import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'RV Group Ltd — Your Partner in Property & Justice';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: 'linear-gradient(135deg, #07101E 0%, #0B192C 60%, #16304F 100%)',
          color: '#FFFFFF',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              borderRadius: 999,
              border: '2px solid #D4AF37',
              padding: '8px 22px',
              fontSize: 22,
              fontWeight: 700,
              color: '#D4AF37',
              letterSpacing: '0.08em',
            }}
          >
            RV GROUP LTD
          </div>
          <div style={{ fontSize: 20, color: '#94A3B8' }}>rvgroupltd.in</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.1, maxWidth: 980 }}>
            Your Partner in Property &amp; Justice
          </div>
          <div style={{ fontSize: 26, color: '#CBD5E1', maxWidth: 900 }}>
            Verified Plots · Farms · Homes · Commercial Advisory across Gujarat
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid rgba(255,255,255,0.2)',
            paddingTop: 24,
            fontSize: 20,
            color: '#D4AF37',
          }}
        >
          <div>Ahmedabad · Gandhinagar · Mehsana · Kadi · Surat · Vadodara · Rajkot</div>
          <div>Gujarat, India</div>
        </div>
      </div>
    ),
    { ...size }
  );
}
