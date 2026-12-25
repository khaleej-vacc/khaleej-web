import type { Config } from 'tailwindcss';
import daisyui from 'daisyui';

export default {
	content: ['./src/**/*.{html,js,svelte,ts}'],

	theme: {
		container: {
			center: true,
			padding: '2rem'
		},
		extend: {
			fontFamily: {
				sans: ['Ubuntu', 'ui-sans-serif', 'system-ui', 'sans-serif'],
				ubuntu: ['Ubuntu', 'sans-serif'], // Added the Ubuntu font here
				quicksand: ['Quicksand', 'sans-serif']
			},
			colors: {
				discord: 'oklch(var(--discord) / <alpha-value>)' // discord blue
			}
		}
	},

	plugins: [daisyui],

	daisyui: {
		themes: [
			{
				khaleej: {
					primary: '#003366', // khaleej blue
					'primary-content': '#ffffff', // white (placeholder)
					secondary: '#d8c8a0', // khaleej gold
					'secondary-content': '#0b1f33', // dark navy, readable on gold
					accent: '#d8c8a0', // khaleej gold
					'accent-content': '#0b1f33',
					neutral: '#1d242d',
					'neutral-content': '#a6adbb',
					'base-100': '#151b23',
					'base-200': '#10151b',
					'base-300': '#0a0e13',
					'base-content': '#e8ebf0',
					info: '#4f8fd6',
					'info-content': '#06121f',
					success: '#3fb68b',
					'success-content': '#04140e',
					warning: '#e0b04a',
					'warning-content': '#1a1204',
					error: '#e5636d',
					'error-content': '#1a0507',

					// shape
					'--rounded-box': '0.75rem',
					'--rounded-btn': '0.5rem',
					'--btn-focus-scale': '1',

					// custom colours
					'--discord': '64.74% 0.1243 270.62' // discord blue
				}
			}
		]
	}
} satisfies Config;