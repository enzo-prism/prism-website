/**
 * Tailwind writes every translucent color twice: an opaque or sRGB fallback,
 * then the real `color-mix()` inside `@supports`. Tailwind 4 itself needs
 * Safari 16.4, Chrome 111 or Firefox 128, and all of them have `color-mix()`,
 * so the fallback is never used. This keeps only the real value, which takes
 * about a sixth off the stylesheet every page waits for.
 */
const CONDITION = /^\(\s*color:\s*color-mix\(in lab,\s*red,\s*red\)\s*\)$/

module.exports = () => ({
  postcssPlugin: 'flatten-color-mix',
  OnceExit(root) {
    root.walkAtRules('supports', (atRule) => {
      if (!CONDITION.test(atRule.params) || !atRule.nodes) return
      const parent = atRule.parent
      atRule.each((node) => {
        if (node.type === 'decl') {
          parent.each((sibling) => {
            if (sibling === atRule) return false
            if (sibling.type === 'decl' && sibling.prop === node.prop) {
              sibling.remove()
            }
          })
        } else if (node.type === 'rule') {
          // `.a { x: fallback } @supports (...) { .a { x: real } }`
          const previous = atRule.prev()
          if (previous?.type === 'rule' && previous.selector === node.selector) {
            node.walkDecls((decl) => {
              previous.each((sibling) => {
                if (sibling.type === 'decl' && sibling.prop === decl.prop) {
                  sibling.remove()
                }
              })
            })
            if (!previous.nodes.length) previous.remove()
          }
        }
      })
      atRule.replaceWith(atRule.nodes)
    })
  },
})
module.exports.postcss = true
