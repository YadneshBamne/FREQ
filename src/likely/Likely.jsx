'use client'
import { useEffect } from 'react'
import { HTML } from './markup'

// The markup is static; ui.js and dice.js drive it through the DOM once it is mounted.
export function Likely() {
  useEffect(() => {
    import('./ui.js').then(() => import('./dice.js'))
  }, [])
  return <div dangerouslySetInnerHTML={{ __html: HTML }} />
}
