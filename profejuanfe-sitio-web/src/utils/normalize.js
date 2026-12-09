/**
 * normalize — elimina tildes y convierte a minúsculas para comparación insensible.
 * Idéntico al comportamiento de course-filter.js del BackUp.
 *
 * @param {string} s
 * @returns {string}
 */
export function normalize(s) {
  return (s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
}
