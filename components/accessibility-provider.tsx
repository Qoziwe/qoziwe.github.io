'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'

interface AccessibilityContextType {
    isVisuallyImpairedMode: boolean
    toggleMode: () => void
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined)

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
    const [isVisuallyImpairedMode, setIsVisuallyImpairedMode] = useState(false)

    useEffect(() => {
        // Check local storage on mount
        const saved = localStorage.getItem('visuallyImpairedMode')
        if (saved === 'true') {
            setIsVisuallyImpairedMode(true)
            document.documentElement.classList.add('accessibility')
        }
    }, [])

    const toggleMode = () => {
        setIsVisuallyImpairedMode((prev) => {
            const next = !prev
            if (next) {
                document.documentElement.classList.add('accessibility')
                localStorage.setItem('visuallyImpairedMode', 'true')
            } else {
                document.documentElement.classList.remove('accessibility')
                localStorage.setItem('visuallyImpairedMode', 'false')
            }
            return next
        })
    }

    return (
        <AccessibilityContext.Provider value={{ isVisuallyImpairedMode, toggleMode }}>
            {children}
        </AccessibilityContext.Provider>
    )
}

export function useAccessibility() {
    const context = useContext(AccessibilityContext)
    if (context === undefined) {
        throw new Error('useAccessibility must be used within an AccessibilityProvider')
    }
    return context
}
