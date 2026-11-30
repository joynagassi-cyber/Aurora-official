import { readFileSync } from 'node:fs'

const read = (name) => JSON.parse(readFileSync(new URL(`../src/registry/${name}.json`, import.meta.url), 'utf8'))
const places = read('places')
const types = read('creation-types')
const formats = read('formats')
const i18n = read('i18n')

const checks = [
  ['four stable places', places.places.length === 4],
  ['seven registered creation types', types.types.length === 7],
  ['six ordered creation-menu types exist in registry', types.createMenuTypeIds.length === 6 && new Set(types.createMenuTypeIds).size === 6 && types.createMenuTypeIds.every((id) => types.types.some((type) => type.id === id))],
  ['six format categories', formats.categories.length === 6],
  ['French and English message keys match', JSON.stringify(Object.keys(i18n.fr).sort()) === JSON.stringify(Object.keys(i18n.en).sort())],
  ['mobile tabbar has five declared positions', places.mobileTabbar.length === 5],
  ['registered route IDs are unique', new Set(places.places.map((place) => place.id)).size === places.places.length],
]

for (const [label, passed] of checks) console.log(`${passed ? 'PASS' : 'FAIL'} ${label}`)
if (checks.some(([, passed]) => !passed)) process.exitCode = 1
