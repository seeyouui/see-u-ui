// 解析器：从 vue(defineProps/defineEmits/slot) 与 type.ts 抽取 API
import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'

/** 从 JSDoc 描述中拆出 @default（支持引号内空格，如 CSS var()） */
export function splitDefaultDesc(desc) {
  if (!desc) return { default: undefined, description: '' }
  const idx = desc.indexOf('@default')
  if (idx < 0) return { default: undefined, description: desc.trim() }
  const before = desc.slice(0, idx).trim()
  let rest = desc.slice(idx + '@default'.length).trim()
  let def
  if (rest.startsWith('{') || rest.startsWith('[')) {
    return { default: rest, description: before }
  } else if (rest.startsWith("'") || rest.startsWith('"')) {
    const q = rest[0]
    let i = 1
    while (i < rest.length) {
      if (rest[i] === '\\') {
        i += 2
        continue
      }
      if (rest[i] === q) break
      i++
    }
    def = rest.slice(0, i + 1)
    rest = rest.slice(i + 1).trim()
  } else {
    const m = rest.match(/^(\S+)/)
    def = m ? m[1] : undefined
    rest = m ? rest.slice(m[1].length).trim() : ''
  }
  const description = [before, rest].filter(Boolean).join(' ').trim()
  return { default: def, description }
}

// 只解析声明，不执行组件代码。TypeScript 会保留多行联合类型、嵌套对象和元组的边界。
function sourceFile(source) {
  const blocks = [...(source ?? '').matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)]
  const code = blocks.length ? blocks.map((block) => block[1]).join('\n') : (source ?? '')
  return ts.createSourceFile('component.ts', code, ts.ScriptTarget.Latest, true)
}

function declaredMembers(file, name) {
  for (const node of file.statements) {
    if (node.name?.text !== name) continue
    if (ts.isInterfaceDeclaration(node)) return node.members
    if (ts.isTypeAliasDeclaration(node) && ts.isTypeLiteralNode(node.type)) return node.type.members
  }
}

function resolveMembers(vue, types, type, fallback, dir) {
  if (type && ts.isTypeLiteralNode(type)) return type.members
  const name = type?.typeName?.text || fallback
  if (!name) return []
  const local = declaredMembers(vue, name) || declaredMembers(types, name)
  if (local) return local
  if (dir) {
    for (const statement of vue.statements) {
      if (!ts.isImportDeclaration(statement)) continue
      const binding = statement.importClause?.namedBindings?.elements?.find((item) => item.name.text === name)
      const from = statement.moduleSpecifier.text
      if (!binding || !from.startsWith('.')) continue
      const source = readIfExists(path.resolve(dir, /\.(ts|js)$/.test(from) ? from : from + '.ts'))
      return declaredMembers(sourceFile(source), binding.propertyName?.text || name) ?? []
    }
  }
  return []
}

function description(node) {
  const doc = node.jsDoc?.at(-1)
  if (!doc) return ''
  return doc
    .getText()
    .slice(3, -2)
    .split(/\r?\n/)
    .map((line) => line.trim().replace(/^\*\s*/, ''))
    .filter((line) => line && (!line.startsWith('@') || line.startsWith('@default')))
    .join(' ')
}

function typeText(node) {
  const raw = node.getText()
  if (!raw.includes('\n')) return raw
  if (ts.isUnionTypeNode(node)) return node.types.map(typeText).join(' | ')
  if (ts.isTypeLiteralNode(node)) return '{ ' + node.members.map((m) => typeText(m).replace(/[;,]$/, '')).join('; ') + ' }'
  return raw.replace(/\s*\r?\n\s*/g, ' ')
}

// 仅读取可静态表示的字面量和数组/对象工厂。函数调用、外部引用等动态表达式留空。
function literalDefault(node) {
  if (!node) return
  if (ts.isArrowFunction(node)) return literalDefault(node.body)
  if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node)) return literalDefault(node.expression)
  if (ts.isArrayLiteralExpression(node)) {
    if (node.elements.every((item) => literalDefault(item) != null)) return typeText(node)
  } else if (ts.isObjectLiteralExpression(node)) {
    if (node.properties.every((p) => ts.isPropertyAssignment(p) && !ts.isComputedPropertyName(p.name) && literalDefault(p.initializer) != null))
      return typeText(node)
  } else if (ts.isStringLiteral(node) || ts.isNumericLiteral(node) || /^(?:true|false|null|Infinity|-\d+(?:\.\d+)?)$/.test(node.getText())) {
    return node.getText()
  }
}

function propsOf(members, defaults) {
  return members.filter(ts.isPropertySignature).map((node) => {
    const split = splitDefaultDesc(description(node))
    return {
      name: node.name.text,
      required: !node.questionToken,
      type: typeText(node.type).replace(/import\(['"]vue['"]\)\./g, ''),
      description: split.description,
      default: split.default ?? defaults?.get(node.name.text)
    }
  })
}

function eventsOf(members) {
  const events = []
  for (const node of members) {
    let name, params
    if (ts.isPropertySignature(node) && ts.isTupleTypeNode(node.type)) {
      name = node.name.text
      params = node.type.elements
    } else if (ts.isCallSignatureDeclaration(node)) {
      name = node.parameters[0]?.type?.literal?.text
      params = node.parameters.slice(1)
    }
    if (name) events.push({ name, payload: params.map(typeText).join(', '), description: description(node) })
  }
  return events
}

export function parseComponent(vueSrc, typeSrc, propsIfaceName, dir) {
  const vue = sourceFile(vueSrc)
  const types = sourceFile(typeSrc)
  const defaults = new Map()
  let props, emits
  function visit(node) {
    if (ts.isCallExpression(node)) {
      if (node.expression.text === 'defineProps') {
        props = node.typeArguments?.[0]
        const parent = node.parent
        if (ts.isCallExpression(parent) && parent.expression.text === 'withDefaults' && ts.isObjectLiteralExpression(parent.arguments[1])) {
          for (const field of parent.arguments[1].properties) {
            if (ts.isPropertyAssignment(field)) defaults.set(field.name.text, literalDefault(field.initializer))
          }
        }
      }
      if (node.expression.text === 'defineEmits') emits = node.typeArguments?.[0]
    }
    ts.forEachChild(node, visit)
  }
  visit(vue)
  return {
    props: propsOf(resolveMembers(vue, types, props, propsIfaceName, dir), defaults),
    emits: eventsOf(resolveMembers(vue, types, emits, undefined, dir))
  }
}

export function parseProps(...args) {
  return parseComponent(...args).props
}

export function parseEmits(...args) {
  return parseComponent(...args).emits
}

export function parseIfaceFromType(typeSrc, ifaceName) {
  return propsOf(declaredMembers(sourceFile(typeSrc), ifaceName) ?? [])
}

/** 解析 slot：模板里的 <slot name="xxx"> 与默认 <slot> */
export function parseSlots(vueSrc) {
  if (!vueSrc) return []
  const set = new Set()
  const re = /<slot\b([^>]*)>/g
  let m
  while ((m = re.exec(vueSrc))) {
    const nameAttr = m[1].match(/name\s*=\s*["']([^"']+)["']/)
    set.add(nameAttr ? nameAttr[1] : 'default')
  }
  return [...set]
}

export function readIfExists(p) {
  try {
    return fs.readFileSync(p, 'utf8')
  } catch {
    return ''
  }
}

/** 收集 type.ts 里的联合字面量别名：`export type Name = 'a' | 'b'` → { Name: "'a' | 'b'" } */
export function collectTypeAliases(typeSrc) {
  const map = {}
  if (!typeSrc) return map
  const re = /(?:export\s+)?type\s+([A-Za-z_$][\w$]*)\s*=\s*([^;{}\n][^;]*?)(?:;|\n)/g
  let m
  while ((m = re.exec(typeSrc))) {
    const val = m[2].trim()
    // 仅内联「联合字面量」类型（含引号或纯字面量联合），避免展开复杂对象/函数类型
    if (/['"]/.test(val) && val.includes('|')) map[m[1]] = val
  }
  return map
}

/** 将 prop 类型里引用的别名替换为其联合字面量 */
export function inlineAliases(props, aliases) {
  return props.map((p) => {
    if (aliases[p.type]) return { ...p, type: aliases[p.type] }
    return p
  })
}
