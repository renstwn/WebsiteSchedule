/**
 * Auto-detect file category based on extension.
 */

const EXT_MAP = {
  cs:   'C#',
  js:   'JavaScript',
  jsx:  'JavaScript',
  ts:   'JavaScript',
  tsx:  'JavaScript',
  php:  'PHP',
  html: 'Web',
  htm:  'Web',
  css:  'Web',
  scss: 'Web',
  json: 'Data',
  xml:  'Data',
  yaml: 'Data',
  yml:  'Data',
}

export default function getFileCategory(filename) {
  const ext = (filename || '').split('.').pop().toLowerCase()
  return EXT_MAP[ext] || 'Other'
}
