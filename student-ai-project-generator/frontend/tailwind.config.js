/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                primary: '#4F46E5',   // Indigo 600
                secondary: '#10B981', // Emerald 500
                dark: '#111827',      // Gray 900
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
            },
            animation: {
                // Entrances
                'fade-in': 'fadeIn 0.5s cubic-bezier(0.4,0,0.2,1) both',
                'fade-in-up': 'fadeInUp 0.55s cubic-bezier(0.4,0,0.2,1) both',
                'fade-in-down': 'fadeInDown 0.45s cubic-bezier(0.4,0,0.2,1) both',
                'fade-in-scale': 'fadeInScale 0.5s cubic-bezier(0.34,1.3,0.64,1) both',
                'slide-in-right': 'slideInRight 0.45s cubic-bezier(0.4,0,0.2,1) both',
                'slide-in-left': 'slideInLeft 0.45s cubic-bezier(0.4,0,0.2,1) both',
                // Looping
                'pulse-soft': 'pulse-soft 2s cubic-bezier(0.4,0,0.6,1) infinite',
                'shimmer': 'shimmer 1.8s linear infinite',
                'bounce-slow': 'bounce 3s infinite',
            },
            keyframes: {
                fadeIn: {
                    from: { opacity: '0', transform: 'translateY(12px)' },
                    to: { opacity: '1', transform: 'translateY(0)' },
                },
                fadeInUp: {
                    from: { opacity: '0', transform: 'translateY(24px)' },
                    to: { opacity: '1', transform: 'translateY(0)' },
                },
                fadeInDown: {
                    from: { opacity: '0', transform: 'translateY(-16px)' },
                    to: { opacity: '1', transform: 'translateY(0)' },
                },
                fadeInScale: {
                    from: { opacity: '0', transform: 'scale(0.96) translateY(8px)' },
                    to: { opacity: '1', transform: 'scale(1) translateY(0)' },
                },
                slideInRight: {
                    from: { opacity: '0', transform: 'translateX(32px)' },
                    to: { opacity: '1', transform: 'translateX(0)' },
                },
                slideInLeft: {
                    from: { opacity: '0', transform: 'translateX(-32px)' },
                    to: { opacity: '1', transform: 'translateX(0)' },
                },
                'pulse-soft': {
                    '0%, 100%': { opacity: '1' },
                    '50%': { opacity: '0.6' },
                },
                shimmer: {
                    '0%': { backgroundPosition: '-200% center' },
                    '100%': { backgroundPosition: '200% center' },
                },
            },
            transitionTimingFunction: {
                'smooth': 'cubic-bezier(0.4, 0, 0.2, 1)',
                'spring': 'cubic-bezier(0.34, 1.3, 0.64, 1)',
                'snappy': 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
            },
            transitionDuration: {
                '250': '250ms',
                '350': '350ms',
                '400': '400ms',
            },
        },
    },
    plugins: [],
}
