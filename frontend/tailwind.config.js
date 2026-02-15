/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './index.html',
        './src/**/*.{vue,js,ts,jsx,tsx}',
    ],
    theme: {
        extend: {
            colors: {
                dark: {
                    50: '#f0f0f5',
                    100: '#d9d9e3',
                    200: '#b3b3c6',
                    300: '#8c8ca8',
                    400: '#66668b',
                    500: '#40406e',
                    600: '#2d2d54',
                    700: '#1e1e3a',
                    800: '#141428',
                    900: '#0a0a14',
                    950: '#05050a',
                },
                accent: {
                    DEFAULT: '#6366f1',
                    light: '#818cf8',
                    dark: '#4f46e5',
                    glow: 'rgba(99, 102, 241, 0.3)',
                },
                danger: '#ef4444',
                success: '#22c55e',
                warning: '#f59e0b',
            },
            animation: {
                'pulse-soft': 'pulse-soft 2s ease-in-out infinite',
                'slide-up': 'slide-up 0.3s ease-out',
                'fade-in': 'fade-in 0.2s ease-out',
            },
            keyframes: {
                'pulse-soft': {
                    '0%, 100%': { opacity: '1' },
                    '50%': { opacity: '0.7' },
                },
                'slide-up': {
                    '0%': { transform: 'translateY(100%)' },
                    '100%': { transform: 'translateY(0)' },
                },
                'fade-in': {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
            },
        },
    },
    plugins: [],
}
