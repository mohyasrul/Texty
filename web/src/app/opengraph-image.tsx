import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const alt = 'Texty'
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = 'image/png'

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: '#1C1917',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#FAF8F5',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ fontSize: 160, fontWeight: 'bold', color: '#F43F5E', letterSpacing: '-0.05em' }}>
          <span style={{ color: '#E7E5E4', marginRight: 10 }}>;;</span>Texty
        </div>
        <div style={{ fontSize: 40, color: '#A8A29E', marginTop: 30, letterSpacing: '0.02em' }}>
          Stop Retyping. Start Expanding.
        </div>
      </div>
    ),
    {
      ...size,
    }
  )
}
