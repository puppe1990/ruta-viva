import test from 'node:test'
import assert from 'node:assert/strict'
import {
  APP_ROUTES,
  HOME_PATH,
  normalizePathname,
  resolveRoute,
  routeDocumentTitle,
  routeLabel,
  viewToPath,
} from './routes'
import type { AppView } from '../types'

test('APP_ROUTES define caminho único e ASCII para cada view do app', () => {
  const views = new Set(APP_ROUTES.map((route) => route.view))
  const paths = new Set(APP_ROUTES.map((route) => route.path))
  const expectedViews: AppView[] = [
    'paises',
    'exercicios',
    'conversacao',
    'flerte',
    'tutor',
    'caderno',
  ]

  assert.equal(views.size, expectedViews.length)
  assert.equal(paths.size, APP_ROUTES.length)
  for (const view of expectedViews) {
    assert.ok(views.has(view), `view sem rota: ${view}`)
  }
  for (const route of APP_ROUTES) {
    assert.match(route.path, /^\/[a-z]+$/)
    assert.equal(viewToPath(route.view), route.path)
  }
  assert.equal(HOME_PATH, viewToPath('paises'))
})

test('normalizePathname ignora query, hash, barras extras e maiúsculas', () => {
  assert.equal(normalizePathname('/Flerte/'), '/flerte')
  assert.equal(normalizePathname('/exercicios?pais=argentina#topo'), '/exercicios')
  assert.equal(normalizePathname('//conversacao//'), '/conversacao')
  assert.equal(normalizePathname(''), '/')
  assert.equal(normalizePathname('/'), '/')
})

test('resolveRoute mapeia cada rota para sua view sem redirect', () => {
  for (const route of APP_ROUTES) {
    assert.deepEqual(resolveRoute(route.path), { view: route.view, redirectTo: null })
    assert.deepEqual(resolveRoute(`${route.path}/`), { view: route.view, redirectTo: null })
  }
})

test('resolveRoute redireciona a raiz e o index.html para /paises', () => {
  assert.deepEqual(resolveRoute('/'), { view: 'paises', redirectTo: '/paises' })
  assert.deepEqual(resolveRoute('/index.html'), { view: 'paises', redirectTo: '/paises' })
})

test('resolveRoute devolve view nula para endereço inexistente', () => {
  assert.deepEqual(resolveRoute('/rota-que-nao-existe'), {
    view: null,
    redirectTo: null,
  })
  assert.deepEqual(resolveRoute('/paises/argentina'), { view: null, redirectTo: null })
})

test('routeLabel e routeDocumentTitle cobrem telas e o 404', () => {
  assert.equal(routeLabel('flerte'), 'Flerte')
  assert.equal(routeLabel(null), 'Página não encontrada')
  assert.equal(routeDocumentTitle('tutor'), 'Tutor IA · Ruta Viva')
  assert.equal(routeDocumentTitle(null), 'Página não encontrada · Ruta Viva')
})
