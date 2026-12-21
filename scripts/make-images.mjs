// Renders the app icon and the social preview card into public/.
// Run: npm run images
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'

const comma =
  'M21.5 4.5c8.6-.6 14.4 6.7 13.3 15.6-1.4 11.8-10.3 25.6-24.6 39.4-1.3 1.2-3.2-.3-2.3-1.8 5.7-9.3 9.4-17.4 10.2-23.6-7.6-.4-13.1-6-12.6-13.4.5-8.4 7.3-15.6 16-16.2z'
mkdirSync('public', { recursive: true })

const icon = (size, pad) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100">
  <rect width="100" height="100" rx="${pad ? 0 : 22}" fill="#722552"/>
  <g transform="translate(31 16) scale(1.05)"><path d="${comma}" fill="#FFAA79"/></g>
</svg>`

writeFileSync('public/icon.svg', icon(64, false))
await sharp(Buffer.from(icon(180, true))).png().toFile('public/apple-touch-icon.png')

// Social card. Fraunces is offered as a data URL; sharp's renderer may fall back to Georgia.
const font = readFileSync('node_modules/@fontsource-variable/fraunces/files/fraunces-latin-full-normal.woff2').toString('base64')
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs><style>@font-face{font-family:F;src:url(data:font/woff2;base64,${font})}</style></defs>
  <rect width="1200" height="630" fill="#FFFAF5"/>
  <g transform="translate(860 70) rotate(8) scale(6.2)"><path d="${comma}" fill="#FFAA79" opacity="0.55"/></g>
  <text x="96" y="300" font-family="F, Georgia, serif" font-size="132" font-weight="560" fill="#301E34">Me, Lately</text>
  <text x="100" y="380" font-family="F, Georgia, serif" font-size="44" fill="#722552">Understand what’s changing. Stay you.</text>
  <text x="100" y="520" font-family="Segoe UI, Arial, sans-serif" font-size="30" fill="#5E4A61">A perimenopause and menopause journal</text>
</svg>`
await sharp(Buffer.from(og)).png().toFile('public/og.png')
console.log('Wrote public/icon.svg, public/apple-touch-icon.png, public/og.png')
