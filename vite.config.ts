import { defineConfig } from 'vitest/config'
import { parse } from 'yaml'

// Content files (content/*.yaml) are plain text that reviewers can edit on GitHub.
// They are turned into JSON at build time, so the app ships no YAML parser.
export default defineConfig({
  base: '/',
  plugins: [
    {
      name: 'yaml-content',
      transform(code, id) {
        if (!id.endsWith('.yaml')) return null
        return { code: `export default ${JSON.stringify(parse(code))}`, map: null }
      },
    },
  ],
  test: {
    include: ['tests/**/*.test.ts'],
  },
})
