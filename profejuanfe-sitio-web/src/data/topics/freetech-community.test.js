import { describe, it, expect } from 'vitest'
import topics from './freetech-community.js'

describe('topics freetech-community — segunda clase (HU-05)', () => {
  it('incluye el topic de la segunda clase en la semana 1', () => {
    const t = topics.find((x) => x.slug === 'segunda-clase-spring-boot')
    expect(t).toBeDefined()
    expect(t.week).toBe(1)
    expect(t.url).toBe('segunda-clase-spring-boot/index.html')
    expect(t.available).toBe(true)
    expect(t.title).toBe('Segunda clase de Spring Boot')
  })

  it('la segunda clase aparece después de la primera', () => {
    const iPrimera = topics.findIndex(
      (x) => x.slug === 'primera-clase-spring-boot'
    )
    const iSegunda = topics.findIndex(
      (x) => x.slug === 'segunda-clase-spring-boot'
    )
    expect(iPrimera).toBeGreaterThanOrEqual(0)
    expect(iSegunda).toBeGreaterThan(iPrimera)
  })
})
