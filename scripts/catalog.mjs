// 재사용 라이브러리 목록과 사용법. 장면을 만드는 쪽이 코드를 열어 보지 않고 그림을 쓰게 한다.
//
//   npm run lib                 # 그림 목록: src/shared (채널 공용) + src/episode (이 에피소드 공용)
//   npm run lib -- <이름>       # 사용법: props, 기본값, 같은 파일의 좌표 함수 (엔진도 된다)
//   npm run lib -- --engine     # 엔진 도구: 움직임, 조각, 선 (src/engine), 색과 배경 이름 (src/tokens.ts)
//   npm run lib -- 손           # 이름이나 설명에 '손'이 들어간 것 찾기
//
// 내용은 모두 코드에서 온다: 타입, 기본값, JSDoc(/** ... */). 새로 만든 것을 올릴 때는 JSDoc 한 줄을 꼭 단다.
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const args = process.argv.slice(2);
const engine = args.includes('--engine');
const word = args.find((a) => !a.startsWith('--'))?.toLowerCase();

const walk = (dir) =>
  fs.existsSync(dir)
    ? fs
        .readdirSync(dir, {withFileTypes: true})
        .sort((a, b) => a.name.localeCompare(b.name))
        .flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]))
    : [];
const rel = (f) => path.relative(root, f).split(path.sep).join('/');
const flat = (s) => s.replace(/\s+/g, ' ').trim();
const cut = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

// ---- 코드 읽기

/** 붙어 있는 JSDoc 글. 줄바꿈은 살린다 */
const docOf = (node) =>
  ts
    .getJSDocCommentsAndTags(node)
    .filter((d) => ts.isJSDoc(d))
    .map((d) =>
      d
        .getText()
        .replace(/^\/\*\*|\*\/$/g, '')
        .split('\n')
        .map((l) => l.replace(/^\s*\*\s?/, '').trim())
        .filter((l) => l && !l.startsWith('@'))
        .join('\n'),
    )
    .join('\n');

/** React.FC<P>의 P. 컴포넌트가 아니면 null, props가 없으면 undefined */
const propsTypeOf = (decl) => {
  const t = decl.type;
  if (!t || !ts.isTypeReferenceNode(t) || !/(^|\.)(FC|FunctionComponent)$/.test(t.typeName.getText())) return null;
  return t.typeArguments?.[0];
};
const fnOf = (init) => (init && (ts.isArrowFunction(init) || ts.isFunctionExpression(init)) ? init : null);
const objOf = (init) => {
  let e = init;
  while (e && (ts.isAsExpression(e) || ts.isSatisfiesExpression(e) || ts.isParenthesizedExpression(e))) e = e.expression;
  return e && ts.isObjectLiteralExpression(e) ? e : null;
};

const load = (file) => {
  const sf = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const types = new Map(); // 이 파일 안의 타입 (export가 아닌 것도: props 타입은 대개 숨어 있다)
  const items = [];
  for (const st of sf.statements) {
    if (ts.isTypeAliasDeclaration(st) || ts.isInterfaceDeclaration(st)) types.set(st.name.text, st);
    if (!st.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) continue;
    const doc = docOf(st);
    if (ts.isVariableStatement(st)) {
      for (const d of st.declarationList.declarations) {
        if (!ts.isIdentifier(d.name)) continue;
        const props = propsTypeOf(d);
        const fn = fnOf(d.initializer);
        items.push({file, name: d.name.text, doc, kind: props !== null ? 'component' : fn ? 'function' : 'const', props, fn, obj: objOf(d.initializer), init: d.initializer});
      }
    } else if (ts.isFunctionDeclaration(st) && st.name) items.push({file, name: st.name.text, doc, kind: 'function', fn: st});
    else if (ts.isTypeAliasDeclaration(st) || ts.isInterfaceDeclaration(st)) items.push({file, name: st.name.text, doc, kind: 'type', type: st});
  }
  return {file, types, items};
};

// ---- 글로 바꾸기

const params = (fn, full) =>
  fn.parameters
    .map((p) => {
      const name = ts.isIdentifier(p.name) ? p.name.text : flat(p.name.getText());
      const init = p.initializer ? ` = ${flat(p.initializer.getText())}` : '';
      const type = full && p.type ? `: ${flat(p.type.getText())}` : '';
      return `${name}${p.questionToken ? '?' : ''}${type}${init}`;
    })
    .join(', ');

/** props 타입을 멤버로 편다. 같은 파일의 타입은 따라가고, 유니온은 코드 그대로 둔다 */
const membersOf = (node, types, seen = new Set()) => {
  if (!node) return [];
  if (ts.isParenthesizedTypeNode(node)) return membersOf(node.type, types, seen);
  if (ts.isTypeLiteralNode(node) || ts.isInterfaceDeclaration(node)) return [...node.members];
  if (ts.isIntersectionTypeNode(node)) return node.types.flatMap((t) => membersOf(t, types, seen));
  if (ts.isTypeReferenceNode(node)) {
    const name = node.typeName.getText();
    const def = types.get(name);
    if (def && !seen.has(name)) {
      seen.add(name);
      return membersOf(ts.isInterfaceDeclaration(def) ? def : def.type, types, seen);
    }
  }
  return [node];
};
const memberName = (m) => (m.name ? m.name.getText() : null);
const typeText = (node) => (node ? flat(node.getText().replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')) : 'any');

/** {a, b = 1}로 받은 기본값 */
const defaultsOf = (fn) => {
  const p = fn?.parameters?.[0];
  if (!p || !ts.isObjectBindingPattern(p.name)) return new Map();
  return new Map(
    p.name.elements.filter((e) => e.initializer).map((e) => [(e.propertyName ?? e.name).getText(), flat(e.initializer.getText())]),
  );
};

const propLines = (it, types) => {
  const defs = defaultsOf(it.fn);
  return membersOf(it.props, types).map((m) => {
    const name = memberName(m);
    if (!name) return `  ${typeText(m)}`;
    const def = defs.has(name) ? ` = ${defs.get(name)}` : '';
    const doc = flat(docOf(m));
    return `  ${name}${m.questionToken ? '?' : ''}: ${typeText(m.type)}${def}${doc ? `  // ${doc}` : ''}`;
  });
};

const typeLine = (def) => {
  if (ts.isInterfaceDeclaration(def)) return `${def.name.text} = {${def.members.map((m) => flat(m.getText())).join(' ')}}`;
  return `${def.name.text} = ${typeText(def.type)}`;
};
/** 노드가 쓰는, 같은 파일의 타입 이름 (따라가며 모두) */
const usedTypes = (nodes, types, out = new Set()) => {
  const visit = (n) => {
    if (ts.isTypeReferenceNode(n)) {
      const name = n.typeName.getText();
      if (types.has(name) && !out.has(name)) {
        out.add(name);
        visit(types.get(name));
      }
    }
    ts.forEachChild(n, visit);
  };
  nodes.filter(Boolean).forEach(visit);
  return out;
};

/** 목록 한 줄의 이름 부분: 함수는 인자, 컴포넌트는 props 이름까지 */
const label = (it, types) => {
  if (it.kind === 'function') return `${it.name}(${cut(params(it.fn, false), 90)})`;
  if (it.kind === 'component') {
    const names = membersOf(it.props, types).map(memberName).filter((n) => n && n !== 'children');
    return `<${it.name}${names.length ? ` ${cut(names.join(' '), 90)}` : ''}>`;
  }
  return it.kind === 'type' ? `type ${it.name}` : it.name;
};
const keysOf = (it) => (it.obj ? it.obj.properties.map((p) => p.name?.getText().replace(/['"]/g, '')).filter(Boolean) : []);
const summary = (it, n) => {
  let text = flat(it.doc);
  if (it.kind === 'type' && ts.isTypeAliasDeclaration(it.type) && ts.isUnionTypeNode(it.type.type)) {
    const u = typeText(it.type.type); // 짧은 유니온은 값을 그대로 보여 준다
    if (u.length < 120) text = `${text ? `${text} ` : ''}${u}`;
  }
  const keys = keysOf(it);
  return `${cut(text || '(설명 없음)', n)}${keys.length ? ` [${cut(keys.join(', '), 400)}]` : ''}`;
};
const row = (it, types, n) => `  ${label(it, types)}  ${summary(it, n)}`;

// 검수 시트 (scripts/sync.mjs가 만든 목록): 그림 파일 <이름>.tsx 옆 <이름>.sheet.tsx
const sheetsFile = path.join(root, 'src', 'generated', 'sheets.ts');
const sheets = fs.existsSync(sheetsFile)
  ? [...fs.readFileSync(sheetsFile, 'utf8').matchAll(/id: "([^"]+)", C: \w+, file: "([^"]+)"/g)].map((m) => ({id: m[1], file: m[2]}))
  : [];
const sheetsOf = (file) => sheets.filter((s) => s.file.replace(/\.sheet\.tsx$/, '') === rel(file).replace(/\.tsx?$/, '')).map((s) => s.id);

const card = (it, {types, items, file}) => {
  const own = sheetsOf(file);
  const out = [`${it.name}  (${rel(file)}${own.length ? `, 시트: ${own.join(', ')}` : ''})`];
  // 장면 파일(src/sections/<sec>/)에서 쓰는 import 줄
  out.push(`import ${it.kind === 'type' ? 'type ' : ''}{${it.name}} from '../../${rel(file).replace(/^src\//, '').replace(/\.tsx?$/, '')}';`);
  if (it.doc) out.push('', it.doc);

  const roots = [];
  if (it.kind === 'component') {
    const lines = propLines(it, types);
    if (lines.length) out.push('', 'props', ...lines);
    roots.push(it.props);
  } else if (it.kind === 'function') {
    out.push('', `${it.name}(${params(it.fn, true)})${it.fn.type ? `: ${flat(it.fn.type.getText())}` : ''}`);
    roots.push(...it.fn.parameters.map((p) => p.type), it.fn.type);
  } else if (it.kind === 'type') {
    const body = ts.isInterfaceDeclaration(it.type) ? it.type : it.type.type;
    const members = membersOf(body, types).filter((m) => memberName(m));
    if (members.length) out.push('', ...members.map((m) => `  ${memberName(m)}${m.questionToken ? '?' : ''}: ${typeText(m.type)}${docOf(m) ? `  // ${flat(docOf(m))}` : ''}`));
    else out.push('', typeLine(it.type));
    roots.push(body);
  } else if (it.init) {
    const text = flat(it.init.getText().replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, ''));
    out.push('', text.length <= 1500 ? text : `키: ${keysOf(it).join(', ')}`);
  }

  // props에 나오는 같은 파일의 타입. 이미 펼친 props 타입은 뺀다
  const spread = new Set();
  if (it.props) membersOf(it.props, types, spread);
  const related = [...usedTypes(roots, types)].filter((n) => !spread.has(n) && n !== it.name);
  if (related.length) out.push('', '타입', ...related.map((n) => `  ${typeLine(types.get(n))}`));

  const rest = items.filter((x) => x !== it && !related.includes(x.name) && !spread.has(x.name) && (x.kind !== 'type' || x.doc));
  if (rest.length) out.push('', '같은 파일', ...rest.map((x) => row(x, types, 110)));
  return out.join('\n');
};

// ---- 출력

const ENGINE = ['engine', 'tokens.ts'];
const LIB = ['shared', 'episode'];
const files = (names) =>
  names
    .map((d) => path.join(root, 'src', d))
    .flatMap((p) => (fs.existsSync(p) && fs.statSync(p).isFile() ? [p] : walk(p)))
    .filter((f) => /\.tsx?$/.test(f) && !f.endsWith('.sheet.tsx'))
    .map(load);

/** 그림 목록: 컴포넌트는 첫 줄만, 딸린 함수와 상수는 이름만 (자세한 것은 사용법 카드에서) */
const index = ({types, items}) => {
  const shown = items.filter((it) => it.kind !== 'type');
  const main = shown.some((it) => it.kind === 'component') ? shown.filter((it) => it.kind === 'component') : shown;
  const others = shown.filter((it) => !main.includes(it)).map((it) => it.name);
  const rows = main.map((it) => `  ${it.name}  ${cut(it.doc.split('\n')[0] || '(설명 없음)', 110)}${keysOf(it).length ? ` [${keysOf(it).join(', ')}]` : ''}`);
  return others.length ? [...rows, `  (함께: ${others.join(', ')})`] : rows;
};
const found = ({file, types, items}) =>
  items.filter((it) => `${rel(file)} ${it.name} ${flat(it.doc)} ${keysOf(it).join(' ')}`.toLowerCase().includes(word)).map((it) => row(it, types, 130));
const tools = ({types, items}) => items.filter((it) => it.kind !== 'type' || it.doc).map((it) => row(it, types, 260));

const exact = word ? files([...LIB, ...ENGINE]).flatMap((m) => m.items.filter((it) => it.name.toLowerCase() === word).map((it) => card(it, m))) : [];
if (exact.length) {
  console.log(exact.join('\n\n'));
} else {
  let n = 0;
  for (const m of files(engine ? ENGINE : LIB)) {
    const rows = word ? found(m) : engine ? tools(m) : index(m);
    if (!rows.length) continue;
    const own = sheetsOf(m.file);
    console.log([`${rel(m.file)}${own.length ? `  (시트: ${own.join(', ')})` : ''}`, ...rows].join('\n'));
    n += rows.length;
  }
  if (!n) console.log(word ? `'${word}'에 맞는 것이 없습니다` : '라이브러리가 비어 있습니다');
  else console.log(`\n사용법: npm run lib -- <이름>${engine ? '' : ' · 모습: npm run stills -- <시트> 0 · 엔진 도구: npm run lib -- --engine'}`);
}
