import { readFileSync, writeFileSync, cpSync, rmSync, mkdirSync, existsSync, appendFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const BASE_FORM = '5b5902bb-7918-4efd-9116-00b746d08b77'
 const BASE_WA = JSON.parse(readFileSync('partners.json','utf8'))[0].wa
const partners = JSON.parse(readFileSync('partners.json', 'utf8'))
const only = process.argv[2] ? process.argv.slice(2) : null
const list = only ? partners.filter((p) => only.includes(p.slug)) : partners

// Publica de uma pasta FORA do repositório: dentro dele, a Vercel CLI liga o projeto
// novo ao GitHub, e cada push no main republica o modelo base por cima da LP.
const OUT = join(tmpdir(), 'mig-lp-out')
mkdirSync(OUT, { recursive: true })

// Textos do <head> das LPs em espanhol (os do corpo ficam em src/i18n.ts)
const HEAD_ES = {
  title: 'MIG — Habla con un especialista en inmigración profesional a Estados Unidos',
  description: 'Habla con un especialista de MIG y descubre qué caminos existen para tu profesión en Estados Unidos.',
}
const LOG = 'deploy-urls.txt'

for (const { slug, form, wa, lang } of list) {
  const dir = join(OUT, slug)
  rmSync(dir, { recursive: true, force: true })
  cpSync('dist', dir, { recursive: true })

  const htmlPath = `${dir}/index.html`
  const html = readFileSync(htmlPath, 'utf8')
  if (!html.includes(BASE_FORM)) throw new Error(`form-id base nao encontrado em ${slug}`)
  if (!html.includes(BASE_WA)) throw new Error(`link wa.me base nao encontrado em ${slug}`)
  let page = html.split(BASE_FORM).join(form).split(BASE_WA).join(wa)
  if (lang === 'es') {
    page = page
      .replace('<html lang="pt-BR">', '<html lang="es">')
      .replace(/<title>[^<]*<\/title>/, `<title>${HEAD_ES.title}</title>`)
      .replace(/(<meta name="description" content=")[^"]*/, `$1${HEAD_ES.description}`)
    if (!page.includes('<html lang="es">')) throw new Error(`lang es nao aplicado em ${slug}`)
  }
  writeFileSync(htmlPath, page)

  const project = `mig-lp-${slug}`
  let out = ''
  try {
    out = execFileSync(
      'npx',
      ['vercel', 'deploy', dir, '--prod', '--yes', '--scope', 'mig-tech', '--name', project],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], shell: true },
    )
  } catch (e) {
    out = `${e.stdout || ''}${e.stderr || ''}`
  }
  const url = (out.match(/https:\/\/[a-z0-9-]+\.vercel\.app/g) || []).pop() || 'FALHOU'
  const line = `${slug}\t${form}\thttps://${project}.vercel.app\t${url}`
  console.log(line)
  appendFileSync(LOG, line + '\n')
}
