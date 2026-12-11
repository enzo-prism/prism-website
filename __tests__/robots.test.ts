import robots from '@/app/robots'

describe('robots', () => {
  it('allows the LLM markdown endpoint while disallowing other /api/ routes', () => {
    const result = robots()
    expect(result.rules).toBeTruthy()

    const rules = Array.isArray(result.rules) ? result.rules : [result.rules]
    const wildcard = rules.find((rule) => rule.userAgent === '*')
    expect(wildcard).toMatchObject({
      userAgent: '*',
      allow: ['/api/blog/'],
      disallow: ['/api/', '/proposals/'],
    })
    expect(result.sitemap).toBe('https://www.design-prism.com/sitemap.xml')
    expect(result.host).toBeUndefined()
  })

  it('explicitly welcomes AI answer-engine crawlers', () => {
    const result = robots()
    const rules = Array.isArray(result.rules) ? result.rules : [result.rules]
    const aiRule = rules.find(
      (rule) =>
        Array.isArray(rule.userAgent) && rule.userAgent.includes('GPTBot'),
    )
    expect(aiRule).toBeTruthy()
    const agents = aiRule?.userAgent as string[]
    expect(agents).toEqual(
      expect.arrayContaining([
        'GPTBot',
        'OAI-SearchBot',
        'ClaudeBot',
        'Claude-SearchBot',
        'Claude-User',
        'PerplexityBot',
        'Google-Extended',
      ]),
    )
    expect(aiRule).toMatchObject({ disallow: ['/api/', '/proposals/'] })
  })

  it('keeps private client proposals away from every named crawler', () => {
    const result = robots()
    const rules = Array.isArray(result.rules) ? result.rules : [result.rules]
    const named = new Set<string>()
    for (const rule of rules) {
      const agents = Array.isArray(rule.userAgent)
        ? rule.userAgent
        : [rule.userAgent as string]
      expect(rule.disallow).toContain('/proposals/')
      agents.forEach((agent) => named.add(agent))
    }
    expect([...named]).toEqual(
      expect.arrayContaining([
        '*',
        'Googlebot',
        'Google-Extended',
        'GPTBot',
        'ChatGPT-User',
        'OAI-SearchBot',
        'ClaudeBot',
        'Claude-Web',
        'anthropic-ai',
        'PerplexityBot',
        'CCBot',
        'Bytespider',
        'Applebot-Extended',
        'Amazonbot',
      ]),
    )
  })
})
