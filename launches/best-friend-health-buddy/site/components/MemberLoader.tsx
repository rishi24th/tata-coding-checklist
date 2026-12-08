'use client'

import dynamic from 'next/dynamic'

const MemberArea = dynamic(() => import('@/components/MemberArea'), {
  ssr: false,
  loading: () => (
    <p className="bf-note text-center" role="status">
      Opening your tools…
    </p>
  ),
})

export function MemberLoader() {
  return <MemberArea />
}
