import { ImageResponse } from 'next/og'

export const size = {
  width: 32,
  height: 32,
}
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          background: '#1C1917',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '6px',
          color: '#FAF8F5',
          fontSize: 20,
          fontWeight: 'bold',
          fontFamily: 'sans-serif'
        }}
      >
        T
      </div>
    ),
    {
      ...size,
    }
  )
}
