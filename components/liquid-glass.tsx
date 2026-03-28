'use client'

import { useEffect, useRef, useId, useCallback } from 'react'

/**
 * Exact 1:1 port of the liquid glass effect from liquidglasstechnologyexample.
 *
 * How the original works:
 * 1. Build an SVG displacement map with EXACT pixel dimensions of the element
 * 2. Serialize it → encodeURIComponent → data:image/svg+xml,... URI
 * 3. Set that as href on <feImage> inside an SVG <filter>
 * 4. Apply backdrop-filter: url(#filter) on the element ITSELF (not a child)
 *
 * Config from original babel.config.js (dock preset):
 *   scale: -180, border: 0.07, lightness: 50, alpha: 0.93, blur: 11
 *   blend: 'difference', x: 'R', y: 'B', r: 0, g: 10, b: 20
 *   saturation: 1, frost: 0.05
 */

// Original config values from babel.config.js
const CONFIG = {
    scale: -180,
    radius: 16,
    border: 0.07,
    lightness: 50,
    blend: 'difference',
    xChannel: 'R',
    yChannel: 'B',
    alpha: 0.93,
    blur: 11,
    saturation: 1,
    frost: 0.05,
    displace: 0.5,  // output blur (stdDeviation)
}

interface LiquidGlassProps {
    radius?: number
}

export function LiquidGlass({ radius = CONFIG.radius }: LiquidGlassProps) {
    const svgRef = useRef<SVGSVGElement>(null)
    const parentRef = useRef<HTMLElement | null>(null)
    const rawId = useId()
    const filterId = 'lgf-' + rawId.replace(/:/g, '')

    const buildDisplacementImage = useCallback((width: number, height: number) => {
        // Exact copy of buildDisplacementImage() from babel.config.js
        const border = Math.min(width, height) * (CONFIG.border * 0.5)

        const svgString = `<svg class="displacement-image" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="red" x1="100%" y1="0%" x2="0%" y2="0%">
          <stop offset="0%" stop-color="#000"/>
          <stop offset="100%" stop-color="red"/>
        </linearGradient>
        <linearGradient id="blue" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#000"/>
          <stop offset="100%" stop-color="blue"/>
        </linearGradient>
      </defs>
      <!-- backdrop -->
      <rect x="0" y="0" width="${width}" height="${height}" fill="black"></rect>
      <!-- red linear -->
      <rect x="0" y="0" width="${width}" height="${height}" rx="${radius}" fill="url(#red)" />
      <!-- blue linear -->
      <rect x="0" y="0" width="${width}" height="${height}" rx="${radius}" fill="url(#blue)" style="mix-blend-mode: ${CONFIG.blend}" />
      <!-- block out distortion -->
      <rect x="${border}" y="${border}" width="${width - border * 2}" height="${height - border * 2}" rx="${radius}" fill="hsl(0 0% ${CONFIG.lightness}% / ${CONFIG.alpha})" style="filter:blur(${CONFIG.blur}px)" />
    </svg>`

        // Exact same serialization as original: encodeURIComponent
        const dataUri = `data:image/svg+xml,${encodeURIComponent(svgString)}`

        // Set the feImage href — exact same as gsap.set('feImage', { attr: { href: dataUri } })
        const svg = svgRef.current
        if (!svg) return

        const feImage = svg.querySelector('feImage')
        if (feImage) {
            feImage.setAttribute('href', dataUri)
        }

        // Set displacement scales
        const dispMap = svg.querySelector(`#${filterId}-disp`)
        if (dispMap) dispMap.setAttribute('scale', String(CONFIG.scale))

        // Set channel selectors
        const allDisp = svg.querySelectorAll('feDisplacementMap')
        allDisp.forEach(el => {
            el.setAttribute('xChannelSelector', CONFIG.xChannel)
            el.setAttribute('yChannelSelector', CONFIG.yChannel)
        })

        // Set output blur
        const gaussianBlur = svg.querySelector('feGaussianBlur')
        if (gaussianBlur) gaussianBlur.setAttribute('stdDeviation', String(CONFIG.displace))
    }, [filterId, radius])

    useEffect(() => {
        // Find the parent element (the element that should get the backdrop-filter)
        const svgEl = svgRef.current
        if (!svgEl) return
        const parent = svgEl.parentElement
        if (!parent) return
        parentRef.current = parent

        // Apply backdrop-filter DIRECTLY on the parent — exactly like the original
        // In the original, .effect has: backdrop-filter: url(#filter) saturate(var(--saturation, 1))
        parent.style.backdropFilter = `url(#${filterId}) saturate(${CONFIG.saturation})`
        parent.style.setProperty('-webkit-backdrop-filter', `url(#${filterId}) saturate(${CONFIG.saturation})`)

        const rebuild = () => {
            const rect = parent.getBoundingClientRect()
            if (rect.width > 0 && rect.height > 0) {
                buildDisplacementImage(Math.round(rect.width), Math.round(rect.height))
            }
        }

        const observer = new ResizeObserver(rebuild)
        observer.observe(parent)
        rebuild()

        return () => {
            observer.disconnect()
            // Clean up styles on unmount
            if (parentRef.current) {
                parentRef.current.style.backdropFilter = ''
                parentRef.current.style.removeProperty('-webkit-backdrop-filter')
            }
        }
    }, [buildDisplacementImage, filterId])

    return (
        /* The SVG filter — exact copy of the <svg class="filter"> from index.html */
        <svg
            ref={svgRef}
            className="pointer-events-none absolute inset-0 w-full h-full"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
        >
            <defs>
                <filter id={filterId} colorInterpolationFilters="sRGB">
                    {/* the input displacement image */}
                    <feImage x="0" y="0" width="100%" height="100%" result="map"></feImage>
                    <feDisplacementMap
                        in="SourceGraphic" in2="map"
                        id={`${filterId}-disp`}
                        xChannelSelector="R" yChannelSelector="B"
                        result="disp"
                    />
                    {/* output blend */}
                    <feGaussianBlur in="disp" stdDeviation="0.7" />
                </filter>
            </defs>
        </svg>
    )
}
