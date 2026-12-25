#!/usr/bin/env python3
"""gd2js - transpile the Krsna Leela story scripts (a GDScript subset) to ES modules.

The story was written for the Godot version as GDScript classes extending
`Leela` (see the old docs/STORY_API.md). This tool turns each script into an ES
module for the Three.js version:

    python3 tools/gd2js.py [--src DIR] [--out src/story] [names...]

DIR is the old Godot tree (default: a checkout of commit f0fe851 made with
`git worktree`/`git archive` in a temporary folder). Output:

    src/story/chapters/chNN.js     export const INFO; export default class ChNN extends Leela
    src/story/vignettes/<name>.js  export const META; export default class ... extends Leela | Kit
    src/story/vignettes/_kit.js    shared vignette helpers (default export Kit)
    src/story/vignettes/index.js   LIST + META of every vignette + eligible()
    src/story/ending.js            the ending
    src/story/catalog_data.js      CHAPTERS (title, place, mode, summary), title(n), era(n)

How it works: a tokenizer that understands GDScript's indentation (including
multi-line lambdas inside call arguments), a recursive-descent parser producing
a small AST, and an emitter with light type inference (so `a + Vector3(...)`
becomes `a.clone().add(V(...))`, `x.size()` on an Array becomes `x.length`,
int / int stays an integer division, and so on). Source-level fixes for the few
constructs that have no direct equivalent (the Govardhana lift transform, the
`OS` command-line checks, ...) are in PATCHES below, so the output can always
be regenerated. Text rules: em and en dashes become a plain hyphen.
"""
import os
import re
import subprocess
import sys
import tempfile

# ----------------------------------------------------------------------------
# Tokenizer
# ----------------------------------------------------------------------------


class Tok:
    __slots__ = ('kind', 'val', 'line', 'extra')

    def __init__(self, kind, val, line, extra=None):
        self.kind = kind
        self.val = val
        self.line = line
        self.extra = extra

    def __repr__(self):
        return '%s(%r)@%d' % (self.kind, self.val, self.line)


class Block:
    def __init__(self, base):
        self.base = base          # indentation of the header line (-1 = file)
        self.indents = [max(base, 0)]


class Bracket:
    def __init__(self, ch):
        self.ch = ch
        self.lambda_pending = False


OPS3 = ['**=', '<<=', '>>=']
OPS2 = [':=', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=', '->', '**', '&&', '||', '<<', '>>', '&=', '|=', '^=']
OPEN = {'(': ')', '[': ']', '{': '}'}
CLOSE = {')': '(', ']': '[', '}': '{'}


def measure(raw):
    n = 0
    for ch in raw:
        if ch == '\t':
            n += 4
        elif ch == ' ':
            n += 1
        else:
            break
    return n


class TokError(Exception):
    pass


BLANK_BEFORE = set()


def tokenize(src):
    BLANK_BEFORE.clear()
    lines = src.split('\n')
    toks = []
    ctx = [Block(-1)]
    pending_comments = []
    cont = False
    i = 0
    nlines = len(lines)

    def emit(kind, val, ln, extra=None):
        toks.append(Tok(kind, val, ln, extra))

    def close_block(ln):
        b = ctx.pop()
        if toks and toks[-1].kind not in ('NEWLINE', 'INDENT', 'DEDENT'):
            emit('NEWLINE', None, ln)
        while len(b.indents) > 1:
            b.indents.pop()
            emit('DEDENT', None, ln)

    li = 0
    blank = False
    while li < nlines:
        raw = lines[li]
        ln = li + 1
        li += 1
        top = ctx[-1]
        stripped = raw.strip()
        if isinstance(top, Block) and not cont:
            if stripped == '':
                blank = True
                continue
            if blank:
                BLANK_BEFORE.add(ln)
            blank = False
            if stripped.startswith('#'):
                pending_comments.append((stripped, ln))
                continue
            indent = measure(raw)
            while isinstance(ctx[-1], Block) and ctx[-1].base >= 0 and indent <= ctx[-1].base:
                close_block(ln)
                pending_comments = []
            top = ctx[-1]
            if isinstance(top, Block):
                if indent > top.indents[-1]:
                    top.indents.append(indent)
                    emit('INDENT', None, ln)
                else:
                    while indent < top.indents[-1]:
                        top.indents.pop()
                        emit('DEDENT', None, ln)
                    if indent != top.indents[-1]:
                        raise TokError('bad dedent at line %d' % ln)
                for c, cl in pending_comments:
                    emit('COMMENT', c, cl)
            pending_comments = []
        else:
            if stripped.startswith('#') or stripped == '':
                cont = False
                continue
        cont = False
        line_indent = measure(raw)
        # scan the content
        p = 0
        L = len(raw)
        trailing = None
        while p < L:
            ch = raw[p]
            if ch in ' \t\r':
                p += 1
                continue
            if ch == '#':
                trailing = raw[p:].strip()
                break
            if ch == '\\' and raw[p + 1:].strip() == '':
                cont = True
                break
            if ch == '"' or ch == "'":
                # string (triple or single)
                if raw.startswith(ch * 3, p):
                    q = ch * 3
                    buf = []
                    p += 3
                    s = raw
                    while True:
                        j = s.find(q, p)
                        if j >= 0:
                            buf.append(s[p:j])
                            p = j + 3
                            break
                        buf.append(s[p:] + '\n')
                        s = lines[li]
                        li += 1
                        p = 0
                    raw = s
                    L = len(raw)
                    emit('STRING', unescape(''.join(buf)), ln)
                    continue
                j = p + 1
                buf = []
                while j < L and raw[j] != ch:
                    if raw[j] == '\\':
                        buf.append(raw[j:j + 2])
                        j += 2
                    else:
                        buf.append(raw[j])
                        j += 1
                if j >= L:
                    raise TokError('unterminated string at line %d' % ln)
                emit('STRING', unescape(''.join(buf)), ln)
                p = j + 1
                continue
            if ch.isdigit() or (ch == '.' and p + 1 < L and raw[p + 1].isdigit()):
                m = re.match(r'0x[0-9a-fA-F_]+|0b[01_]+|(\d[\d_]*)?(\.\d[\d_]*)?([eE][-+]?\d+)?|\d+\.', raw[p:])
                t = m.group(0)
                if t.endswith('.') and not raw[p + len(t):p + len(t) + 1].isdigit():
                    pass
                if t == '':
                    t = ch
                emit('NUMBER', t.replace('_', ''), ln)
                p += len(t)
                continue
            if ch.isalpha() or ch == '_' or ord(ch) > 127:
                m = re.match(r'[\w]+', raw[p:])
                t = m.group(0)
                emit('NAME', t, ln)
                if t == 'func' and isinstance(ctx[-1], Bracket):
                    ctx[-1].lambda_pending = True
                p += len(t)
                continue
            op = None
            for cand in OPS3 + OPS2:
                if raw.startswith(cand, p):
                    op = cand
                    break
            if op is None:
                op = ch
            p += len(op)
            if op in OPEN:
                emit('OP', op, ln)
                ctx.append(Bracket(op))
                continue
            if op in CLOSE:
                while isinstance(ctx[-1], Block) and ctx[-1].base >= 0:
                    close_block(ln)
                b = ctx[-1]
                if not isinstance(b, Bracket) or b.ch != CLOSE[op]:
                    raise TokError('unbalanced %s at line %d' % (op, ln))
                ctx.pop()
                emit('OP', op, ln)
                continue
            emit('OP', op, ln)
            if op == ':' and isinstance(ctx[-1], Bracket) and ctx[-1].lambda_pending:
                rest = raw[p:].strip()
                if rest == '' or rest.startswith('#'):
                    ctx[-1].lambda_pending = False
                    emit('NEWLINE', rest or None, ln)
                    ctx.append(Block(line_indent))
                    trailing = None
                    p = L
                    break
                else:
                    ctx[-1].lambda_pending = False
        if cont:
            continue
        if isinstance(ctx[-1], Block):
            if toks and toks[-1].kind not in ('NEWLINE', 'INDENT', 'DEDENT', 'COMMENT'):
                emit('NEWLINE', trailing, ln)
    while len(ctx) > 1:
        if isinstance(ctx[-1], Block):
            close_block(nlines)
        else:
            raise TokError('unclosed bracket at EOF')
    b = ctx[0]
    if toks and toks[-1].kind not in ('NEWLINE', 'DEDENT'):
        emit('NEWLINE', None, nlines)
    while len(b.indents) > 1:
        b.indents.pop()
        emit('DEDENT', None, nlines)
    emit('EOF', None, nlines)
    return toks


ESC = {'n': '\n', 't': '\t', 'r': '\r', '"': '"', "'": "'", '\\': '\\', '0': '\0'}


def unescape(s):
    out = []
    i = 0
    while i < len(s):
        c = s[i]
        if c == '\\' and i + 1 < len(s):
            n = s[i + 1]
            if n in ESC:
                out.append(ESC[n])
                i += 2
                continue
            if n == 'u':
                out.append(chr(int(s[i + 2:i + 6], 16)))
                i += 6
                continue
            out.append(n)
            i += 2
            continue
        out.append(c)
        i += 1
    return ''.join(out)


# ----------------------------------------------------------------------------
# Parser -> AST (tuples: (kind, ...))
# ----------------------------------------------------------------------------


class ParseError(Exception):
    pass


class Node:
    def __init__(self, kind, **kw):
        self.kind = kind
        self.__dict__.update(kw)

    def __repr__(self):
        return 'Node(%s %s)' % (self.kind, {k: v for k, v in self.__dict__.items() if k != 'kind'})


BINPREC = {
    'or': 1, '||': 1,
    'and': 2, '&&': 2,
    # 3: not
    'in': 4, 'notin': 4,
    '==': 5, '!=': 5, '<': 5, '>': 5, '<=': 5, '>=': 5,
    '|': 6, '^': 7, '&': 8, '<<': 9, '>>': 9,
    '+': 10, '-': 10,
    '*': 11, '/': 11, '%': 11,
    '**': 13,
}


class Parser:
    def __init__(self, toks):
        self.toks = toks
        self.i = 0

    def peek(self, k=0):
        return self.toks[self.i + k]

    def next(self):
        t = self.toks[self.i]
        self.i += 1
        return t

    def at(self, kind, val=None, k=0):
        t = self.toks[self.i + k]
        return t.kind == kind and (val is None or t.val == val)

    def at_op(self, val, k=0):
        return self.at('OP', val, k)

    def at_name(self, val, k=0):
        return self.at('NAME', val, k)

    def expect(self, kind, val=None):
        t = self.next()
        if t.kind != kind or (val is not None and t.val != val):
            raise ParseError('expected %s %r, got %r at line %d' % (kind, val, t, t.line))
        return t

    def skip_newlines(self):
        while self.at('NEWLINE'):
            self.next()

    # ---- file / statements
    def parse_file(self):
        body = []
        while not self.at('EOF'):
            if self.at('NEWLINE'):
                self.next()
                continue
            body.extend(self.statement())
        return body

    def block(self):
        """After ':'"""
        if self.at('NEWLINE'):
            nl = self.next()
            comments = []
            while self.at('COMMENT'):
                comments.append(Node('comment', text=self.next().val))
            if not self.at('INDENT'):
                raise ParseError('expected block at line %d' % self.peek().line)
            self.next()
            body = list(comments)
            while not self.at('DEDENT') and not self.at('EOF'):
                if self.at('NEWLINE'):
                    self.next()
                    continue
                body.extend(self.statement())
            if self.at('DEDENT'):
                self.next()
            return body
        # inline: one simple statement
        st = self.simple_statement()
        if self.at('NEWLINE'):
            self.next()
        return [st]

    def statement(self):
        t = self.peek()
        if t.kind == 'COMMENT':
            self.next()
            return [Node('comment', text=t.val, line=t.line)]
        if t.kind == 'NAME':
            v = t.val
            if v == 'if':
                st = self.if_stmt()
                st.line = t.line
                return [st]
            if v == 'for':
                self.next()
                var = self.expect('NAME').val
                if self.at_op(':'):  # typed loop var
                    self.next()
                    self.type_expr()
                self.expect('NAME', 'in')
                it = self.expr()
                self.expect('OP', ':')
                body = self.block()
                return [Node('for', var=var, iter=it, body=body, line=t.line)]
            if v == 'while':
                self.next()
                cond = self.expr()
                self.expect('OP', ':')
                return [Node('while', cond=cond, body=self.block(), line=t.line)]
            if v == 'match':
                self.next()
                subj = self.expr()
                self.expect('OP', ':')
                self.expect('NEWLINE')
                self.expect('INDENT')
                branches = []
                while not self.at('DEDENT'):
                    if self.at('NEWLINE'):
                        self.next()
                        continue
                    if self.at('COMMENT'):
                        self.next()
                        continue
                    pats = [self.pattern()]
                    while self.at_op(','):
                        self.next()
                        pats.append(self.pattern())
                    self.expect('OP', ':')
                    branches.append((pats, self.block()))
                self.next()
                return [Node('match', subj=subj, branches=branches, line=t.line)]
            if v in ('func', 'static'):
                f = self.func_def()
                f.line = t.line
                return [f]
            if v == 'extends':
                self.next()
                tt = self.next()
                base = tt.val
                while self.at_op('.'):
                    self.next()
                    base += '.' + self.next().val
                self.expect('NEWLINE')
                return [Node('extends', base=base)]
            if v == 'class_name':
                self.next()
                n = self.expect('NAME').val
                self.expect('NEWLINE')
                return [Node('class_name', name=n)]
            if v == 'signal':
                while not self.at('NEWLINE'):
                    self.next()
                self.next()
                return []
        if t.kind == 'OP' and t.val == '@':
            # annotations: skip
            self.next()
            self.next()
            if self.at_op('('):
                self.call_args()
            return []
        st = self.simple_statement()
        trailing = None
        if self.at('NEWLINE'):
            trailing = self.next().val
        st.trailing = trailing
        return [st]

    def pattern(self):
        if self.at_name('_'):
            self.next()
            return Node('wild')
        return self.expr()

    def if_stmt(self):
        self.expect('NAME', 'if')
        cond = self.expr()
        self.expect('OP', ':')
        body = self.block()
        orelse = None
        while self.at('COMMENT') and (self.at_name('elif', 1) or self.at_name('else', 1)):
            self.next()
        if self.at_name('elif'):
            self.peek().val = 'if'
            orelse = [self.if_stmt()]
        elif self.at_name('else'):
            self.next()
            self.expect('OP', ':')
            orelse = self.block()
        return Node('if', cond=cond, body=body, orelse=orelse)

    def func_def(self):
        static = False
        if self.at_name('static'):
            self.next()
            static = True
        self.expect('NAME', 'func')
        name = self.expect('NAME').val
        params = self.params()
        ret = None
        if self.at_op('->'):
            self.next()
            ret = self.type_expr()
        self.expect('OP', ':')
        body = self.block()
        return Node('func', name=name, params=params, ret=ret, body=body, static=static)

    def params(self):
        self.expect('OP', '(')
        params = []
        while not self.at_op(')'):
            n = self.expect('NAME').val
            typ = None
            default = None
            if self.at_op(':'):
                self.next()
                typ = self.type_expr()
            if self.at_op(':='):
                self.next()
                default = self.expr()
            elif self.at_op('='):
                self.next()
                default = self.expr()
            params.append((n, typ, default))
            if self.at_op(','):
                self.next()
        self.expect('OP', ')')
        return params

    def type_expr(self):
        t = self.expect('NAME').val
        while self.at_op('.'):
            self.next()
            t += '.' + self.expect('NAME').val
        if self.at_op('['):
            self.next()
            inner = self.type_expr()
            self.expect('OP', ']')
            t += '[' + inner + ']'
        return t

    def simple_statement(self):
        t = self.peek()
        if t.kind == 'NAME':
            v = t.val
            if v in ('var', 'const'):
                self.next()
                name = self.expect('NAME').val
                typ = None
                val = None
                infer = False
                if self.at_op(':='):
                    self.next()
                    infer = True
                    val = self.expr()
                else:
                    if self.at_op(':'):
                        self.next()
                        typ = self.type_expr()
                    if self.at_op('='):
                        self.next()
                        val = self.expr()
                return Node(v, name=name, typ=typ, val=val, line=t.line)
            if v == 'return':
                self.next()
                if self.at('NEWLINE') or self.at_op(')') or self.at_op('}') or self.at_op(']') or self.at_op(','):
                    return Node('return', val=None)
                return Node('return', val=self.expr())
            if v == 'pass':
                self.next()
                return Node('pass')
            if v == 'break':
                self.next()
                return Node('break')
            if v == 'continue':
                self.next()
                return Node('continue')
        e = self.expr()
        if self.at('OP') and self.peek().val in ('=', '+=', '-=', '*=', '/=', '%='):
            op = self.next().val
            val = self.expr()
            return Node('assign', target=e, op=op, val=val, line=t.line)
        return Node('expr', e=e, line=t.line)

    # ---- expressions
    def expr(self):
        if self.at_name('func'):
            return self.lambda_expr()
        e = self.ternary()
        return e

    def lambda_expr(self):
        self.expect('NAME', 'func')
        name = None
        if self.at('NAME'):
            name = self.next().val
        params = self.params()
        if self.at_op('->'):
            self.next()
            self.type_expr()
        self.expect('OP', ':')
        if self.at('NEWLINE'):
            body = self.block()
        else:
            st = self.simple_statement()
            body = [st]
        return Node('lambda', params=params, body=body)

    def ternary(self):
        e = self.binary(1)
        if self.at_name('if'):
            self.next()
            cond = self.binary(1)
            self.expect('NAME', 'else')
            other = self.ternary()
            e = Node('ternary', cond=cond, a=e, b=other)
        if self.at_name('as'):
            self.next()
            typ = self.type_expr()
            e = Node('cast', e=e, typ=typ)
        return e

    def binop_at(self):
        t = self.peek()
        if t.kind == 'OP' and t.val in BINPREC:
            return t.val
        if t.kind == 'NAME':
            if t.val in ('or', 'and', 'in'):
                return t.val
            if t.val == 'not' and self.at_name('in', 1):
                return 'notin'
            if t.val == 'is':
                return 'is'
        return None

    def binary(self, minp):
        if minp <= 3 and (self.at_name('not') or self.at_op('!')):
            self.next()
            operand = self.binary(3)
            left = Node('not', e=operand)
        else:
            left = self.unary()
        while True:
            op = self.binop_at()
            if op is None:
                break
            if op == 'is':
                if 5 < minp:
                    break
                self.next()
                neg = False
                if self.at_name('not'):
                    self.next()
                    neg = True
                typ = self.type_expr()
                left = Node('is', e=left, typ=typ, neg=neg)
                continue
            p = BINPREC[op]
            if p < minp:
                break
            self.next()
            if op == 'notin':
                self.next()
            right = self.binary(p + 1)
            left = Node('bin', op=op, a=left, b=right)
        return left

    def unary(self):
        if self.at_op('-') or self.at_op('+') or self.at_op('~'):
            op = self.next().val
            return Node('unary', op=op, e=self.unary())
        if self.at_name('await'):
            self.next()
            return Node('await', e=self.unary())
        return self.postfix(self.atom())

    def call_args(self):
        self.expect('OP', '(')
        args = []
        while not self.at_op(')'):
            args.append(self.expr())
            if self.at_op(','):
                self.next()
            elif not self.at_op(')'):
                raise ParseError('expected , or ) at line %d, got %r' % (self.peek().line, self.peek()))
        self.expect('OP', ')')
        return args

    def postfix(self, e):
        while True:
            if self.at_op('('):
                e = Node('call', fn=e, args=self.call_args())
            elif self.at_op('.'):
                self.next()
                n = self.expect('NAME').val
                e = Node('attr', obj=e, name=n)
            elif self.at_op('['):
                self.next()
                idx = self.expr()
                self.expect('OP', ']')
                e = Node('index', obj=e, idx=idx)
            else:
                return e

    def atom(self):
        t = self.next()
        if t.kind == 'NUMBER':
            return Node('num', val=t.val)
        if t.kind == 'STRING':
            return Node('str', val=t.val)
        if t.kind == 'NAME':
            if t.val in ('true', 'false'):
                return Node('bool', val=t.val == 'true')
            if t.val == 'null':
                return Node('null')
            if t.val == 'self':
                return Node('self')
            if t.val == 'func':
                self.i -= 1
                return self.lambda_expr()
            return Node('name', name=t.val)
        if t.kind == 'OP':
            if t.val == '(':
                e = self.expr()
                self.expect('OP', ')')
                return Node('paren', e=e)
            if t.val == '[':
                items = []
                while not self.at_op(']'):
                    items.append(self.expr())
                    if self.at_op(','):
                        self.next()
                self.expect('OP', ']')
                return Node('array', items=items)
            if t.val == '{':
                items = []
                while not self.at_op('}'):
                    if self.at('NAME') and self.at_op('=', 1):
                        k = Node('str', val=self.next().val)
                        self.next()
                    else:
                        k = self.expr()
                        self.expect('OP', ':')
                    v = self.expr()
                    items.append((k, v))
                    if self.at_op(','):
                        self.next()
                self.expect('OP', '}')
                return Node('dict', items=items)
            if t.val in ('&', '^') and self.at('STRING'):
                return Node('str', val=self.next().val)
        raise ParseError('unexpected %r at line %d' % (t, t.line))


# ----------------------------------------------------------------------------
# Emitter
# ----------------------------------------------------------------------------

LEELA_PROPS = {'main', 'stage', 'ui', 'player', 'krsna', 'chapter', 'cast', 'controller'}
LEELA_METHODS = {
    'scene', 'actor', 'me', 'remove', 'vanish', 'appear', 'say', 'me_say', 'think', 'narrate', 'caption',
    'ask', 'quiz', 'walk', 'go', 'walk_all', 'pose', 'expr', 'face', 'emote', 'wait', 'cam', 'follow',
    'shake', 'flash', 'mood', 'time', 'music', 'sfx', 'ambience', 'fx', 'stop', 'liberate', 'blackout',
    'unblack', 'flower_rain', 'explore', 'explore_all', 'play_game', 'affinity', 'prema', 'item', 'keepsake',
    'flag', 'set_flag', 'remember', 'gopi', 'pname', 'g', 'open_card', 'close_card', 'create_tween', '_fmt',
}
KIT_METHODS = {'begin', 'meet', 'rename', 'near', 'extra', 'dismiss', 'leave', 'seek_game', 'earned', 'has_keep', 'aff'}
KIT_PROPS = {'_home', '_extras'}

METHOD_RET = {
    'actor': 'fig', 'me': 'fig', 'extra': 'fig', 'play_game': 'dict', 'ask': 'int', 'quiz': 'bool',
    'explore': 'str', 'pname': 'str', 'g': 'str', 'gopi': 'bool', 'near': 'vec', 'seek_game': 'dict',
    'earned': 'bool', 'has_keep': 'bool', 'aff': 'int', '_fmt': 'str', 'create_tween': 'tween',
}
PROP_TYPE = {'player': 'fig', 'krsna': 'fig', 'cast': 'dict', 'chapter': 'int'}

TYPE_MAP = {
    'Vector3': 'vec', 'Color': 'color', 'Figure': 'fig', 'Array': 'arr', 'Dictionary': 'dict',
    'String': 'str', 'StringName': 'str', 'int': 'int', 'float': 'float', 'bool': 'bool',
    'PackedStringArray': 'arr', 'PackedVector3Array': 'arr',
}

GD_FUNCS = {
    'str', 'len', 'int', 'float', 'bool', 'randf', 'randi', 'randf_range', 'randi_range', 'clamp', 'clampf',
    'clampi', 'lerp', 'lerpf', 'abs', 'absf', 'absi', 'min', 'max', 'mini', 'maxi', 'minf', 'maxf', 'floor',
    'floorf', 'floori', 'ceil', 'ceili', 'ceilf', 'round', 'roundi', 'roundf', 'sign', 'signf', 'signi', 'sqrt',
    'pow', 'sin', 'cos', 'tan', 'atan2', 'deg_to_rad', 'rad_to_deg', 'range', 'print', 'push_warning',
    'push_error', 'is_instance_valid', 'snapped', 'wrapi', 'wrapf', 'fmod', 'posmod', 'fposmod', 'randomize',
    'is_zero_approx', 'is_equal_approx', 'smoothstep', 'move_toward', 'inverse_lerp', 'remap', 'exp', 'log',
    'type_string', 'typeof', 'char', 'ord', 'hash', 'array', 'dict',
}
MATH_DIRECT = {'sqrt': 'Math.sqrt', 'sin': 'Math.sin', 'cos': 'Math.cos', 'tan': 'Math.tan', 'atan2': 'Math.atan2',
               'pow': 'Math.pow', 'floor': 'Math.floor', 'floorf': 'Math.floor', 'floori': 'Math.floor',
               'ceil': 'Math.ceil', 'ceilf': 'Math.ceil', 'ceili': 'Math.ceil', 'exp': 'Math.exp', 'log': 'Math.log',
               'abs': 'Math.abs', 'absf': 'Math.abs', 'absi': 'Math.abs',
               'min': 'Math.min', 'max': 'Math.max', 'mini': 'Math.min', 'maxi': 'Math.max', 'minf': 'Math.min',
               'maxf': 'Math.max', 'print': 'console.log', 'push_warning': 'console.warn', 'push_error': 'console.error'}
INT_FUNCS = {'randi', 'randi_range', 'int', 'len', 'mini', 'maxi', 'clampi', 'absi', 'floori', 'ceili', 'roundi', 'signi', 'wrapi', 'posmod'}

# Which argument of a DSL call is a place ("at"): a raw Vector3 literal there is
# in the place's own frame (as marks are), so it becomes this.stage.local(x, y, z).
AT_ARG = {'actor': 1, 'me': 0, 'walk': 1, 'go': 1, 'face': 1, 'cam': 0, 'fx': 1, 'extra': 1}

JS_RESERVED = {'new', 'default', 'class', 'function', 'delete', 'switch', 'case', 'this', 'typeof', 'instanceof',
               'void', 'with', 'let', 'yield', 'static', 'enum', 'export', 'import', 'package', 'private',
               'protected', 'public', 'interface', 'implements', 'try', 'catch', 'finally', 'throw', 'do',
               'debugger', 'arguments', 'eval', 'undefined', 'NaN', 'Infinity', 'gd', 'V', 'C', 'Game', 'Leela',
               'Kit', 'Math', 'Object', 'String', 'Number', 'Array', 'Map', 'Set', 'Symbol', 'Promise', 'JSON',
               'console', 'window', 'document', 'globalThis', 'INFO', 'META', 'var', 'const', 'super', 'null',
               'true', 'false', 'in', 'of'}

CONSTS = {'PI': 'Math.PI', 'TAU': 'Math.PI * 2', 'INF': 'Infinity', 'NAN': 'NaN'}

# JS operator precedence for parenthesising
P_ASSIGN, P_TERN, P_OR, P_AND, P_BOR, P_BXOR, P_BAND, P_EQ, P_REL, P_SHIFT, P_ADD, P_MUL, P_EXP, P_UNARY, P_POST, P_ATOM = (
    2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 14, 15, 16, 18, 20)

DASHES = {'\u2014': '-', '\u2013': '-'}


def comment_text(c):
    t = c.lstrip('#')
    if t.startswith(' '):
        t = t[1:]
    return clean_text(t.rstrip())


def clean_text(s):
    for a, b in DASHES.items():
        s = s.replace(a, b)
    return s


def js_str(s):
    s = clean_text(s)
    if "'" in s and '"' not in s:
        q = '"'
    else:
        q = "'"
    out = [q]
    for ch in s:
        if ch == q:
            out.append('\\' + ch)
        elif ch == '\\':
            out.append('\\\\')
        elif ch == '\n':
            out.append('\\n')
        elif ch == '\t':
            out.append('\\t')
        elif ch == '\r':
            out.append('\\r')
        elif ch == '\0':
            out.append('\\0')
        else:
            out.append(ch)
    out.append(q)
    return ''.join(out)


IDENT_RE = re.compile(r'^[A-Za-z_$][A-Za-z0-9_$]*$')


class Scope:
    def __init__(self, parent=None, func=None):
        self.vars = {}
        self.parent = parent
        self.func = func if func is not None else (parent.func if parent else None)

    def lookup(self, n):
        s = self
        while s:
            if n in s.vars:
                return s
            s = s.parent
        return None

    def type_of(self, n):
        s = self.lookup(n)
        return s.vars[n] if s else None


class FuncCtx:
    def __init__(self, assigned):
        self.assigned = assigned


class EmitError(Exception):
    pass


class Emitter:
    def __init__(self, kind, name, class_name, base, methods, props, consts, method_ret, warn):
        self.kind = kind          # 'chapter' | 'vignette' | 'kit' | 'ending'
        self.name = name
        self.class_name = class_name
        self.base = base
        self.methods = methods    # method names callable as this.x
        self.props = props        # member names accessed as this.x
        self.consts = consts      # module-level consts
        self.method_ret = method_ret
        self.warn = warn
        self.uses_gd = False
        self.uses = set()
        self.scope = None

    # ---- helpers
    def ind(self, d):
        return '  ' * d

    def local_name(self, n):
        return n + '_' if n in JS_RESERVED else n

    # ---- types
    def type_of(self, e):
        k = e.kind
        if k == 'num':
            return 'float' if ('.' in e.val or 'e' in e.val.lower()) and not e.val.startswith('0x') else 'int'
        if k == 'str':
            return 'str'
        if k == 'bool':
            return 'bool'
        if k == 'array':
            return 'arr'
        if k == 'dict':
            return 'dict'
        if k == 'paren':
            return self.type_of(e.e)
        if k == 'cast':
            return TYPE_MAP.get(e.typ.split('[')[0]) or self.type_of(e.e)
        if k == 'name':
            if self.scope and self.scope.lookup(e.name):
                return self.scope.type_of(e.name)
            if e.name in self.props:
                return self.props_types.get(e.name) or PROP_TYPE.get(e.name)
            if e.name in self.consts:
                return self.const_types.get(e.name)
            return None
        if k == 'await':
            return self.type_of(e.e)
        if k == 'call':
            fn = e.fn
            if fn.kind == 'name':
                n = fn.name
                if n == 'Vector3':
                    return 'vec'
                if n == 'Color':
                    return 'color'
                if n == 'str':
                    return 'str'
                if n == 'float' or n in ('randf', 'randf_range', 'sin', 'cos', 'sqrt', 'lerp', 'lerpf', 'deg_to_rad', 'absf', 'minf', 'maxf', 'clampf'):
                    return 'float'
                if n in INT_FUNCS:
                    return 'int'
                if n in ('min', 'max', 'abs', 'clamp'):
                    ts = [self.type_of(a) for a in e.args]
                    return 'int' if all(t == 'int' for t in ts) else ('float' if all(t in ('int', 'float') for t in ts) else None)
                if n == 'range':
                    return 'arr'
                if n in self.method_ret:
                    return self.method_ret[n]
                return None
            if fn.kind == 'attr':
                m = fn.name
                ot = self.type_of(fn.obj)
                if m in ('head_position',):
                    return 'vec'
                if m == 'resolve':
                    return 'vec'
                if m in ('lerp', 'normalized', 'rotated', 'cross') and ot == 'vec':
                    return 'vec'
                if m in ('size', 'length', 'find', 'count') and ot in ('arr', 'dict', 'str', None):
                    return 'int' if m != 'length' else 'float'
                if m in ('keys', 'values', 'duplicate', 'slice', 'split', 'get_children', 'filter', 'map'):
                    return 'arr' if m != 'duplicate' else ot
                if m in ('replace', 'to_upper', 'to_lower', 'capitalize', 'strip_edges', 'join', 'substr'):
                    return 'str'
                if m in ('set_trans', 'set_ease', 'parallel') and ot == 'tween':
                    return 'tween'
                if m == 'distance_to':
                    return 'float'
                if m == 'height_m':
                    return 'float'
                if m == 'top_affinity' or m == 'player_name' or m == 'player_rig':
                    return 'str'
                if m == 'get_cmdline_user_args':
                    return 'arr'
                if m == 'has' or m == 'is_empty' or m == 'begins_with' or m == 'ends_with':
                    return 'bool'
                return None
            return None
        if k == 'attr':
            ot = self.type_of(e.obj)
            if e.name in ('global_position', 'position'):
                return 'vec'
            if ot == 'vec' and e.name in ('x', 'y', 'z'):
                return 'float'
            if e.name == 'display_name' or e.name == 'rig_id':
                return 'str'
            if e.obj.kind == 'name' and e.obj.name == 'Game':
                return {'keepsakes': 'arr', 'journal': 'arr', 'aff': 'dict', 'prema': 'int', 'flags': 'dict',
                        'items': 'dict', 'seen_vignettes': 'arr', 'completed': 'arr', 'day': 'int', 'profile': 'dict'}.get(e.name)
            if e.obj.kind == 'name' and e.obj.name == 'Vector3':
                return 'vec'
            if e.obj.kind == 'name' and e.obj.name == 'Color':
                return 'color'
            if e.obj.kind == 'name' and e.obj.name == 'stage' and e.name == 'actors':
                return 'arr'
            return None
        if k == 'bin':
            op = e.op
            if op in ('and', 'or', '&&', '||', '==', '!=', '<', '>', '<=', '>=', 'in', 'notin'):
                return 'bool'
            ta, tb = self.type_of(e.a), self.type_of(e.b)
            if op in ('+', '-'):
                if 'vec' in (ta, tb):
                    return 'vec'
                if ta == 'str' or tb == 'str':
                    return 'str'
                if ta == 'arr' and op == '+':
                    return 'arr'
                if ta == 'int' and tb == 'int':
                    return 'int'
                if ta in ('int', 'float') and tb in ('int', 'float'):
                    return 'float'
                return None
            if op in ('*', '/'):
                if 'vec' in (ta, tb):
                    return 'vec'
                if 'color' in (ta, tb):
                    return 'color'
                if ta == 'int' and tb == 'int':
                    return 'int'
                if ta in ('int', 'float') and tb in ('int', 'float'):
                    return 'float'
                return None
            if op == '%':
                if ta == 'str':
                    return 'str'
                if ta == 'int' and tb == 'int':
                    return 'int'
                return None
            return None
        if k == 'unary':
            return self.type_of(e.e)
        if k == 'not':
            return 'bool'
        if k == 'ternary':
            ta, tb = self.type_of(e.a), self.type_of(e.b)
            return ta if ta == tb else (ta or tb if (ta is None or tb is None) and False else (ta if ta == tb else None))
        if k == 'index':
            ot = self.type_of(e.obj)
            if ot == 'str':
                return 'str'
            if e.obj.kind == 'array':
                ts = {self.type_of(x) for x in e.obj.items}
                if len(ts) == 1:
                    return ts.pop()
            return None
        if k == 'lambda':
            return 'fn'
        return None

    # ---- expressions: return (code, prec)
    def ex(self, e, ctx_prec=0):
        code, p = self.expr(e)
        if p < ctx_prec:
            return '(' + code + ')'
        return code

    def expr(self, e):
        k = e.kind
        m = getattr(self, 'e_' + k)
        return m(e)

    def e_num(self, e):
        v = e.val
        if v.startswith('.'):
            v = '0' + v
        if v.endswith('.'):
            v = v[:-1]
        return v, P_ATOM

    def e_str(self, e):
        return js_str(e.val), P_ATOM

    def e_bool(self, e):
        return ('true' if e.val else 'false'), P_ATOM

    def e_null(self, e):
        return 'null', P_ATOM

    def e_self(self, e):
        return 'this', P_ATOM

    def e_paren(self, e):
        return self.expr(e.e)

    def e_cast(self, e):
        return self.expr(e.e)

    def e_name(self, e):
        n = e.name
        if self.scope and self.scope.lookup(n):
            return self.local_name(n), P_ATOM
        if n in self.props:
            return 'this.' + n, P_POST
        if n in self.consts:
            return n, P_ATOM
        if n in CONSTS:
            return CONSTS[n], (P_MUL if ' ' in CONSTS[n] else P_ATOM)
        if n == 'Game':
            self.uses.add('Game')
            return 'Game', P_ATOM
        if n in self.methods:
            return 'this.%s.bind(this)' % n, P_POST
        if n in ('Tween', 'OS'):
            self.uses_gd = True
            return 'gd.' + n, P_POST
        if n not in PATCH_NAMES:
            self.warn('unknown name %r' % n)
        return n, P_ATOM

    def e_array(self, e):
        items = [self.ex(x, P_ASSIGN) for x in e.items]
        s = '[' + ', '.join(items) + ']'
        if len(s) > 100 and any(x.kind in ('dict', 'array', 'lambda') for x in e.items):
            return self.multiline('[', items, ']'), P_ATOM
        return s, P_ATOM

    def multiline(self, open_, items, close):
        d = self.depth + 1
        inner = (',\n' + self.ind(d)).join(x.replace('\n', '\n  ') for x in items)
        return open_ + '\n' + self.ind(d) + inner + ',\n' + self.ind(d - 1) + close

    def dict_key(self, k):
        if k.kind == 'str':
            if IDENT_RE.match(k.val):
                return k.val
            return js_str(k.val)
        if k.kind == 'num':
            return k.val
        return '[' + self.ex(k, P_ASSIGN) + ']'

    def e_dict(self, e):
        if not e.items:
            return '{}', P_ATOM
        parts = ['%s: %s' % (self.dict_key(k), self.ex(v, P_ASSIGN)) for k, v in e.items]
        s = '{ ' + ', '.join(parts) + ' }'
        if len(parts) > 1 and (any(v.kind == 'lambda' for _, v in e.items) or (len(s) > 110 and all(v.kind == 'dict' for _, v in e.items))):
            return self.multiline('{', parts, '}'), P_ATOM
        return s, P_ATOM

    def e_ternary(self, e):
        return '%s ? %s : %s' % (self.cond(e.cond, P_TERN + 1), self.ex(e.a, P_TERN), self.ex(e.b, P_TERN)), P_TERN

    def e_not(self, e):
        x = e.e
        if x.kind == 'call' and x.fn.kind == 'attr' and x.fn.name == 'is_empty' and not x.args and self.type_of(x.fn.obj) in ('arr', 'str'):
            return '%s.length > 0' % self.ex(x.fn.obj, P_POST), P_REL
        return '!' + self.cond(e.e, P_UNARY), P_UNARY

    def cond(self, e, prec):
        t = self.type_of(e)
        if t in ('arr', 'dict', 'vec'):
            self.uses_gd = True
            return 'gd.truthy(%s)' % self.ex(e, P_ASSIGN)
        return self.ex(e, prec)

    def e_unary(self, e):
        return e.op + self.ex(e.e, P_UNARY), P_UNARY

    def e_await(self, e):
        return 'await ' + self.ex(e.e, P_UNARY), P_UNARY

    def e_is(self, e):
        self.uses_gd = True
        t = e.typ
        x = self.ex(e.e, P_REL)
        if t in ('String', 'StringName'):
            r = 'typeof %s === \'string\'' % self.ex(e.e, P_UNARY)
        elif t in ('int', 'float'):
            r = 'typeof %s === \'number\'' % self.ex(e.e, P_UNARY)
        elif t == 'Array':
            r = 'Array.isArray(%s)' % self.ex(e.e, P_ASSIGN)
        elif t == 'Dictionary':
            r = 'gd.is_dict(%s)' % self.ex(e.e, P_ASSIGN)
        elif t == 'Figure':
            r = 'gd.is_figure(%s)' % self.ex(e.e, P_ASSIGN)
        elif t == 'Vector3':
            r = 'gd.is_vec(%s)' % self.ex(e.e, P_ASSIGN)
        elif t == 'Object':
            r = '(%s !== null && typeof %s === \'object\')' % (x, x)
        else:
            r = 'gd.is_a(%s, %s)' % (self.ex(e.e, P_ASSIGN), js_str(t))
        if e.neg:
            return '!(' + r + ')', P_UNARY
        return r, P_EQ

    def e_lambda(self, e):
        outer = self.scope
        self.scope = Scope(outer)
        params = []
        for n, typ, default in e.params:
            self.scope.vars[n] = TYPE_MAP.get((typ or '').split('[')[0])
            params.append(self.local_name(n) + (' = ' + self.ex(default, P_ASSIGN) if default is not None else ''))
        is_async = contains_await(e.body)
        lines = []
        d0 = self.depth
        self.depth += 1
        self.stmts(e.body, self.depth, lines)
        self.depth = d0
        self.scope = outer
        ps = '(' + ', '.join(params) + ')'
        head = ('async ' if is_async else '') + ps + ' => {'
        return head + '\n' + '\n'.join(lines) + '\n' + self.ind(self.depth) + '}', P_ASSIGN

    def e_index(self, e):
        if e.idx.kind == 'str' and IDENT_RE.match(e.idx.val) and e.idx.val not in JS_RESERVED:
            return '%s.%s' % (self.ex(e.obj, P_POST), e.idx.val), P_POST
        return '%s[%s]' % (self.ex(e.obj, P_POST), self.ex(e.idx, P_ASSIGN)), P_POST

    def e_attr(self, e):
        o = e.obj
        if o.kind == 'name':
            if o.name == 'Vector3' and not (self.scope and self.scope.lookup('Vector3')):
                self.uses.add('V')
                return {'ZERO': 'V(0, 0, 0)', 'ONE': 'V(1, 1, 1)', 'UP': 'V(0, 1, 0)', 'DOWN': 'V(0, -1, 0)',
                        'LEFT': 'V(-1, 0, 0)', 'RIGHT': 'V(1, 0, 0)', 'FORWARD': 'V(0, 0, -1)', 'BACK': 'V(0, 0, 1)'}[e.name], P_POST
            if o.name == 'Color':
                self.uses.add('C')
                return 'C(%s)' % js_str(e.name.lower()), P_POST
            if o.name == 'Tween':
                self.uses_gd = True
                return 'gd.Tween.' + e.name, P_POST
        SURF.member(self, o, self.type_of(o), e.name, False, None)
        return '%s.%s' % (self.ex(o, P_POST), e.name), P_POST

    def e_bin(self, e):
        op = e.op
        if op in ('and', '&&'):
            return '%s && %s' % (self.cond(e.a, P_AND), self.cond(e.b, P_AND + 1)), P_AND
        if op in ('or', '||'):
            return '%s || %s' % (self.cond(e.a, P_OR), self.cond(e.b, P_OR + 1)), P_OR
        if op in ('in', 'notin'):
            bt = self.type_of(e.b)
            a = self.ex(e.a, P_ASSIGN)
            if bt == 'arr' or e.b.kind == 'array' or bt == 'str':
                r = '%s.includes(%s)' % (self.ex(e.b, P_POST), a)
                p = P_POST
            elif bt == 'dict':
                r = '%s in %s' % (self.ex(e.a, P_REL + 1), self.ex(e.b, P_REL + 1))
                p = P_REL
            else:
                self.uses_gd = True
                r = 'gd.in_(%s, %s)' % (a, self.ex(e.b, P_ASSIGN))
                p = P_POST
            if op == 'notin':
                return '!' + (r if p >= P_UNARY else '(' + r + ')'), P_UNARY
            return r, p
        ta, tb = self.type_of(e.a), self.type_of(e.b)
        if op in ('+', '-') and ('vec' in (ta, tb)):
            meth = 'add' if op == '+' else 'sub'
            if ta == 'vec' or (ta is None):
                return '%s.%s(%s)' % (self.vclone(e.a), meth, self.ex(e.b, P_ASSIGN)), P_POST
            self.warn('vector arithmetic with left %s' % ta)
        if op in ('*', '/') and 'vec' in (ta, tb):
            meth = 'multiplyScalar' if op == '*' else 'divideScalar'
            if ta == 'vec':
                return '%s.%s(%s)' % (self.vclone(e.a), meth, self.ex(e.b, P_ASSIGN)), P_POST
            return '%s.%s(%s)' % (self.vclone(e.b), meth, self.ex(e.a, P_ASSIGN)), P_POST
        if op == '%' and (ta == 'str' or e.a.kind == 'str'):
            return self.fmt(e.a, e.b)
        if op == '/' and ta == 'int' and tb == 'int':
            return 'Math.trunc(%s / %s)' % (self.ex(e.a, P_MUL), self.ex(e.b, P_MUL + 1)), P_POST
        if op == '+' and ta == 'arr':
            return '[...%s, ...%s]' % (self.ex(e.a, P_UNARY), self.ex(e.b, P_UNARY)), P_ATOM
        js = {'==': '===', '!=': '!=='}.get(op, op)
        if op in ('==', '!=') and (e.a.kind == 'null' or e.b.kind == 'null'):
            js = op  # null or undefined
        prec = {'==': P_EQ, '!=': P_EQ, '<': P_REL, '>': P_REL, '<=': P_REL, '>=': P_REL, '+': P_ADD, '-': P_ADD,
                '*': P_MUL, '/': P_MUL, '%': P_MUL, '**': P_EXP, '|': P_BOR, '&': P_BAND, '^': P_BXOR,
                '<<': P_SHIFT, '>>': P_SHIFT}[op]
        return '%s %s %s' % (self.ex(e.a, prec), js, self.ex(e.b, prec + 1)), prec

    def vclone(self, e):
        c = self.ex(e, P_POST)
        if e.kind == 'call' and e.fn.kind == 'name' and e.fn.name == 'Vector3':
            return c
        return c + '.clone()'

    def fmt(self, fmt_e, args_e):
        args = args_e.items if args_e.kind == 'array' else [args_e]
        if fmt_e.kind == 'str':
            specs = re.findall(r'%[-+0-9.]*[a-zA-Z%]', fmt_e.val)
            real = [s for s in specs if s != '%%']
            if all(s == '%s' for s in real) and len(real) == len(args) and '%%' not in specs:
                parts = fmt_e.val.split('%s')
                out = ['`']
                for i, part in enumerate(parts):
                    out.append(clean_text(part).replace('\\', '\\\\').replace('`', '\\`').replace('${', '\\${').replace('\n', '\\n'))
                    if i < len(args):
                        out.append(self.tmpl_arg(args[i]))
                out.append('`')
                return ''.join(out), P_ATOM
            if all(s == '%d' for s in real) and len(real) == len(args) and '%%' not in specs and all(self.type_of(a) == 'int' for a in args):
                parts = fmt_e.val.split('%d')
                out = ['`']
                for i, part in enumerate(parts):
                    out.append(clean_text(part).replace('\\', '\\\\').replace('`', '\\`').replace('${', '\\${').replace('\n', '\\n'))
                    if i < len(args):
                        out.append(self.tmpl_arg(args[i]))
                out.append('`')
                return ''.join(out), P_ATOM
        self.uses_gd = True
        if args_e.kind == 'array':
            a = self.ex(args_e, P_ASSIGN)
        else:
            a = '[' + self.ex(args_e, P_ASSIGN) + ']'
        return 'gd.fmt(%s, %s)' % (self.ex(fmt_e, P_ASSIGN), a), P_POST

    def args_at(self, n, args):
        idx = AT_ARG.get(n)
        if idx is None or idx >= len(args):
            return self.args(args)
        out = []
        for i, a in enumerate(args):
            if i == idx and a.kind == 'call' and a.fn.kind == 'name' and a.fn.name == 'Vector3':
                out.append('this.stage.local(%s)' % self.args(a.args))
            else:
                out.append(self.ex(a, P_ASSIGN))
        return ', '.join(out)

    def tmpl_arg(self, a):
        if a.kind == 'num' and self.type_of(a) == 'int':
            return a.val
        if a.kind == 'str':
            return clean_text(a.val).replace('\\', '\\\\').replace('`', '\\`').replace('${', '\\${')
        return '${' + self.ex(a, P_ASSIGN) + '}'

    def args(self, args):
        return ', '.join(self.ex(a, P_ASSIGN) for a in args)

    def e_call(self, e):
        fn = e.fn
        if fn.kind == 'name':
            n = fn.name
            local = self.scope and self.scope.lookup(n)
            if local and (self.scope.type_of(n) == 'fn' or n not in self.methods):
                return '%s(%s)' % (self.local_name(n), self.args(e.args)), P_POST
            if n == 'Vector3':
                self.uses.add('V')
                return 'V(%s)' % self.args(e.args), P_POST
            if n == 'Color':
                self.uses.add('C')
                return 'C(%s)' % self.args(e.args), P_POST
            if n == 'Vector2':
                self.uses_gd = True
                return 'gd.V2(%s)' % self.args(e.args), P_POST
            if n in self.methods:
                SURF.call(self, n, e.args)
                return 'this.%s(%s)' % (n, self.args_at(n, e.args)), P_POST
            if n == 'String':
                return 'String(%s)' % self.args(e.args), P_POST
            if n == 'len':
                a = e.args[0]
                t = self.type_of(a)
                if t in ('arr', 'str'):
                    return '%s.length' % self.ex(a, P_POST), P_POST
            if n == 'str' and len(e.args) == 1 and self.type_of(e.args[0]) in ('int', 'str'):
                return 'String(%s)' % self.args(e.args), P_POST
            if n in MATH_DIRECT:
                return '%s(%s)' % (MATH_DIRECT[n], self.args(e.args)), P_POST
            if n in GD_FUNCS:
                self.uses_gd = True
                nn = {'int': 'int', 'float': 'float', 'str': 'str', 'bool': 'bool', 'range': 'range'}.get(n, n)
                return 'gd.%s(%s)' % (nn, self.args(e.args)), P_POST
            if n in ('get_tree',):
                self.warn('get_tree()')
            self.warn('unknown function %r' % n)
            return '%s(%s)' % (n, self.args(e.args)), P_POST
        if fn.kind == 'attr':
            return self.method_call(fn.obj, fn.name, e.args)
        return '%s(%s)' % (self.ex(fn, P_POST), self.args(e.args)), P_POST

    def method_call(self, obj, m, args):
        ot = self.type_of(obj)
        SURF.member(self, obj, ot, m, True, args)
        o = self.ex(obj, P_POST)
        a = self.args(args)
        g = lambda f: (self.__setattr__('uses_gd', True), 'gd.%s(%s%s)' % (f, o if True else '', (', ' + a) if a else ''))[1]
        if obj.kind == 'name' and obj.name == 'OS' and m == 'get_cmdline_user_args':
            self.uses_gd = True
            return 'gd.cmdline_args()', P_POST
        if obj.kind == 'name' and obj.name == 'Vector3':
            pass
        # Callable
        if m == 'bind' and obj.kind == 'name' and obj.name in self.methods and not (self.scope and self.scope.lookup(obj.name)):
            return '(...a) => this.%s(...a, %s)' % (obj.name, a), P_ASSIGN
        if m == 'call' and (ot == 'fn' or ot is None):
            return '%s(%s)' % (o, a), P_POST
        if m == 'size':
            if ot in ('arr', 'str'):
                return o + '.length', P_POST
            return g('len'), P_POST
        if m == 'is_empty':
            if ot in ('arr', 'str'):
                return o + '.length === 0', P_EQ
            return g('is_empty'), P_POST
        if m == 'append' or m == 'push_back':
            return '%s.push(%s)' % (o, a), P_POST
        if m == 'append_array':
            return '%s.push(...%s)' % (o, a), P_POST
        if m == 'has':
            if ot in ('arr', 'str'):
                return '%s.includes(%s)' % (o, a), P_POST
            if ot == 'dict':
                return '%s in %s' % (self.ex(args[0], P_REL + 1), self.ex(obj, P_REL + 1)), P_REL
            return g('has'), P_POST
        if m == 'keys':
            if ot == 'dict' or ot is None:
                return 'Object.keys(%s)' % o, P_POST
        if m == 'values':
            return 'Object.values(%s)' % o, P_POST
        if m == 'get' and ot != 'fig':
            if len(args) == 2:
                if args[0].kind == 'str' and IDENT_RE.match(args[0].val):
                    acc = '%s.%s' % (o, args[0].val)
                else:
                    acc = '%s[%s]' % (o, self.ex(args[0], P_ASSIGN))
                return '%s ?? %s' % (acc, self.ex(args[1], P_OR + 1)), P_OR - 0.5
            if len(args) == 1:
                if args[0].kind == 'str' and IDENT_RE.match(args[0].val):
                    return '%s.%s' % (o, args[0].val), P_POST
                return '%s[%s]' % (o, a), P_POST
        if m == 'duplicate':
            if ot == 'arr':
                return o + '.slice()', P_POST
            if ot == 'dict':
                return '{ ...%s }' % o, P_ATOM
            return g('dup'), P_POST
        if m == 'pick_random':
            return g('pick'), P_POST
        if m == 'shuffle':
            return g('shuffle'), P_POST
        if m == 'erase':
            if ot == 'dict':
                if args[0].kind == 'str' and IDENT_RE.match(args[0].val):
                    return 'delete %s.%s' % (o, args[0].val), P_UNARY
                return 'delete %s[%s]' % (o, a), P_UNARY
            return g('erase'), P_POST
        if m == 'clear':
            return g('clear'), P_POST
        if m == 'find':
            return '%s.indexOf(%s)' % (o, a), P_POST
        if m == 'count':
            return g('count'), P_POST
        if m == 'back':
            return o + '.at(-1)', P_POST
        if m == 'front':
            return o + '[0]', P_POST
        if m == 'pop_back':
            return o + '.pop()', P_POST
        if m == 'pop_front':
            return o + '.shift()', P_POST
        if m == 'push_front':
            return '%s.unshift(%s)' % (o, a), P_POST
        if m == 'insert':
            return '%s.splice(%s, 0, %s)' % (o, self.ex(args[0], P_ASSIGN), self.ex(args[1], P_ASSIGN)), P_POST
        if m == 'remove_at':
            return '%s.splice(%s, 1)' % (o, a), P_POST
        if m == 'reverse':
            return o + '.reverse()', P_POST
        if m == 'sort':
            return g('sort'), P_POST
        if m == 'max' and not args:
            return 'Math.max(...%s)' % o, P_POST
        if m == 'min' and not args:
            return 'Math.min(...%s)' % o, P_POST
        if m == 'begins_with':
            return '%s.startsWith(%s)' % (o, a), P_POST
        if m == 'ends_with':
            return '%s.endsWith(%s)' % (o, a), P_POST
        if m == 'replace' and ot != 'fig':
            return '%s.replaceAll(%s)' % (o, a), P_POST
        if m == 'to_upper':
            return o + '.toUpperCase()', P_POST
        if m == 'to_lower':
            return o + '.toLowerCase()', P_POST
        if m == 'strip_edges':
            return o + '.trim()', P_POST
        if m == 'capitalize':
            return g('capitalize'), P_POST
        if m == 'substr':
            return '%s.substr(%s)' % (o, a), P_POST
        if m == 'join' and ot == 'str':
            return '%s.join(%s)' % (self.ex(args[0], P_POST), o), P_POST
        if m == 'get_children':
            return '[...%s]' % o, P_ATOM
        if m == 'lerp' and ot == 'vec':
            return '%s.lerp(%s)' % (self.vclone(obj), a), P_POST
        if m == 'lerp' and ot == 'color':
            return g('lerp_color'), P_POST
        if m == 'distance_to':
            return '%s.distanceTo(%s)' % (o, a), P_POST
        if m == 'normalized':
            return '%s.normalize()' % self.vclone(obj), P_POST
        if m == 'length' and not args:
            return o + '.length()', P_POST
        if m == 'begins_with':
            return '%s.startsWith(%s)' % (o, a), P_POST
        if m == 'queue_free':
            return '%s.queue_free()' % o, P_POST
        if m == 'set_trans' or m == 'set_ease' or m == 'tween_property' or m == 'parallel':
            return '%s.%s(%s)' % (o, m, a), P_POST
        if m == 'filter' or m == 'map' or m == 'any' or m == 'all':
            jm = {'filter': 'filter', 'map': 'map', 'any': 'some', 'all': 'every'}[m]
            return '%s.%s(%s)' % (o, jm, a), P_POST
        return '%s.%s(%s)' % (o, m, a), P_POST

    # ---- statements
    def stmts(self, body, d, out):
        for n, st in enumerate(body):
            if n > 0 and getattr(st, 'line', None) in BLANK_BEFORE and out and out[-1].strip() != '':
                out.append('')
            self.stmt(st, d, out)

    def tail(self, st):
        t = getattr(st, 'trailing', None)
        return ('  // ' + clean_text(t.lstrip('#').strip())) if t else ''

    def stmt(self, st, d, out):
        k = st.kind
        I = self.ind(d)
        self.depth = d
        if k == 'comment':
            txt = comment_text(st.text)
            out.append(I + '// ' + txt if txt else I + '//')
        elif k == 'pass':
            pass
        elif k in ('var', 'const'):
            t = TYPE_MAP.get((st.typ or '').split('[')[0]) if st.typ else None
            if st.val is not None:
                vt = self.type_of(st.val)
                t = t or vt
                v = self.ex(st.val, P_ASSIGN)
            else:
                v = {'int': '0', 'float': '0', 'bool': 'false', 'str': "''", 'arr': '[]', 'dict': '{}', 'vec': 'V(0, 0, 0)'}.get(t, 'null')
                if t == 'vec':
                    self.uses.add('V')
            kw = 'let' if (st.name in self.func.assigned or st.val is None) and k == 'var' else 'const'
            self.scope.vars[st.name] = t
            if st.val is not None and st.val.kind in ('array', 'dict', 'str'):
                LITS_ENV[st.name] = st.val
            out.append('%s%s %s = %s;%s' % (I, kw, self.local_name(st.name), v, self.tail(st)))
        elif k == 'return':
            if st.val is None:
                out.append(I + 'return;')
            else:
                out.append('%sreturn %s;%s' % (I, self.ex(st.val, P_ASSIGN), self.tail(st)))
        elif k == 'break':
            out.append(I + 'break;')
        elif k == 'continue':
            out.append(I + 'continue;')
        elif k == 'expr':
            code = self.ex(st.e, P_ASSIGN)
            if st.e.kind == 'str':
                out.append(I + '// ' + st.e.val)
                return
            out.append('%s%s;%s' % (I, code, self.tail(st)))
        elif k == 'assign':
            tgt = st.target
            tt = self.type_of(tgt)
            if st.op in ('+=', '-=') and (tt == 'vec' or self.type_of(st.val) == 'vec'):
                meth = 'add' if st.op == '+=' else 'sub'
                t = self.ex(tgt, P_POST)
                out.append('%s%s = %s.clone().%s(%s);' % (I, t, t, meth, self.ex(st.val, P_ASSIGN)))
                return
            if st.op == '/=' and tt == 'int' and self.type_of(st.val) == 'int':
                t = self.ex(tgt, P_POST)
                out.append('%s%s = Math.trunc(%s / %s);' % (I, t, t, self.ex(st.val, P_MUL + 1)))
                return
            if tgt.kind == 'attr':
                SURF.assign_attr(self, tgt, st.val)
            if tgt.kind == 'name' and self.scope.lookup(tgt.name) is None and tgt.name not in self.props:
                self.warn('assign to unknown %s' % tgt.name)
            out.append('%s%s %s %s;%s' % (I, self.ex(tgt, P_POST), st.op, self.ex(st.val, P_ASSIGN), self.tail(st)))
        elif k == 'if':
            self.if_chain(st, d, out, I)
        elif k == 'while':
            out.append('%swhile (%s) {' % (I, self.cond(st.cond, 0)))
            self.block_body(st.body, d + 1, out)
            out.append(I + '}')
        elif k == 'for':
            self.for_stmt(st, d, out)
        elif k == 'match':
            self.match_stmt(st, d, out)
        elif k == 'func':
            raise EmitError('nested func')
        else:
            raise EmitError('unknown statement ' + k)

    def block_body(self, body, d, out, pre=None):
        outer = self.scope
        self.scope = Scope(outer)
        if pre:
            for n, t in pre.items():
                self.scope.vars[n] = t
        self.stmts(body, d, out)
        self.scope = outer
        self.depth = d - 1

    def if_chain(self, st, d, out, I, first=True):
        # the surface collector follows scene() per branch
        loc0 = SURF.loc
        head = ('%sif (%s) {' % (I, self.cond(st.cond, 0))) if first else None
        if first:
            out.append(head)
        self.block_body(st.body, d + 1, out)
        loc1 = SURF.loc
        SURF.loc = loc0
        if st.orelse:
            if len(st.orelse) == 1 and st.orelse[0].kind == 'if':
                e = st.orelse[0]
                out.append('%s} else if (%s) {' % (I, self.cond(e.cond, 0)))
                self.if_chain(e, d, out, I, first=False)
                if loc1 != loc0:
                    SURF.loc = loc1
                return
            out.append(I + '} else {')
            self.block_body(st.orelse, d + 1, out)
        if loc1 != loc0:
            SURF.loc = loc1
        out.append(I + '}')

    def for_stmt(self, st, d, out):
        I = self.ind(d)
        it = st.iter
        v = self.local_name(st.var)
        t = self.type_of(it)
        assigned = st.var in self.func.assigned
        if it.kind == 'call' and it.fn.kind == 'name' and it.fn.name == 'range' and not (self.scope.lookup('range')):
            a = it.args
            if len(a) == 1:
                start, stop, step = '0', self.ex(a[0], P_REL + 1), None
            elif len(a) == 2:
                start, stop, step = self.ex(a[0], P_ASSIGN), self.ex(a[1], P_REL + 1), None
            else:
                start, stop, step = self.ex(a[0], P_ASSIGN), self.ex(a[1], P_REL + 1), self.ex(a[2], P_ASSIGN)
            if step is None:
                out.append('%sfor (let %s = %s; %s < %s; %s++) {' % (I, v, start, v, stop, v))
            elif step.startswith('-'):
                out.append('%sfor (let %s = %s; %s > %s; %s += %s) {' % (I, v, start, v, stop, v, step))
            else:
                out.append('%sfor (let %s = %s; %s < %s; %s += %s) {' % (I, v, start, v, stop, v, step))
            self.block_body(st.body, d + 1, out, {st.var: 'int'})
        elif t == 'int' or (it.kind == 'num'):
            out.append('%sfor (let %s = 0; %s < %s; %s++) {' % (I, v, v, self.ex(it, P_REL + 1), v))
            self.block_body(st.body, d + 1, out, {st.var: 'int'})
        elif t == 'arr':
            et = None
            if it.kind == 'array':
                ts = {self.type_of(x) for x in it.items}
                et = ts.pop() if len(ts) == 1 else None
            out.append('%sfor (%s %s of %s) {' % (I, 'let' if assigned else 'const', v, self.ex(it, P_ASSIGN)))
            self.block_body(st.body, d + 1, out, {st.var: et})
        elif t == 'dict':
            out.append('%sfor (%s %s of Object.keys(%s)) {' % (I, 'let' if assigned else 'const', v, self.ex(it, P_ASSIGN)))
            self.block_body(st.body, d + 1, out, {st.var: 'str'})
        else:
            self.uses_gd = True
            out.append('%sfor (%s %s of gd.iter(%s)) {' % (I, 'let' if assigned else 'const', v, self.ex(it, P_ASSIGN)))
            self.block_body(st.body, d + 1, out, {st.var: None})
        out.append(I + '}')

    def match_stmt(self, st, d, out):
        I = self.ind(d)
        has_loopctl = any(contains_kind(b, ('break', 'continue')) for _, b in st.branches)
        subj = self.ex(st.subj, P_ASSIGN)
        if not has_loopctl:
            out.append('%sswitch (%s) {' % (I, subj))
            for pats, body in st.branches:
                for p in pats:
                    if p.kind == 'wild':
                        out.append(I + '  default:')
                    else:
                        out.append('%s  case %s:' % (I, self.ex(p, P_ASSIGN)))
                out[-1] += ' {'
                self.block_body(body, d + 2, out)
                if not body or body[-1].kind != 'return':
                    out.append(I + '    break;')
                out.append(I + '  }')
            out.append(I + '}')
            return
        first = True
        sx = self.ex(st.subj, P_EQ + 1)
        for pats, body in st.branches:
            conds = []
            wild = False
            for p in pats:
                if p.kind == 'wild':
                    wild = True
                else:
                    conds.append('%s === %s' % (sx, self.ex(p, P_EQ + 1)))
            if wild:
                out.append(I + ('} else {' if not first else '{'))
            else:
                c = ' || '.join(conds)
                out.append(I + ('if (%s) {' % c if first else '} else if (%s) {' % c))
            self.block_body(body, d + 1, out)
            first = False
        out.append(I + '}')

    # ---- functions
    def method(self, f, d, out):
        LITS_ENV.clear()
        for c in self.const_nodes:
            LITS_ENV[c.name] = c.val
        self.scope = Scope(None)
        self.func = FuncCtx(assigned_names(f.body))
        params = []
        for n, typ, default in f.params:
            t = TYPE_MAP.get((typ or '').split('[')[0])
            if t is None and default is not None:
                t = self.type_of(default)
            self.scope.vars[n] = t
            params.append(self.local_name(n) + (' = ' + self.ex(default, P_ASSIGN) if default is not None else ''))
        is_async = contains_await(f.body) or f.name == 'play'
        head = '%s%s%s%s(%s) {' % (self.ind(d), 'static ' if f.static else '', 'async ' if is_async else '', f.name, ', '.join(params))
        out.append(head)
        self.depth = d + 1
        self.stmts(f.body, d + 1, out)
        out.append(self.ind(d) + '}')
        self.scope = None


def contains_await(body):
    found = [False]

    def walk(x, top=True):
        if found[0]:
            return
        if isinstance(x, Node):
            if x.kind == 'await':
                found[0] = True
                return
            if x.kind == 'lambda':
                return
            for v in x.__dict__.values():
                walk(v, False)
        elif isinstance(x, (list, tuple)):
            for y in x:
                walk(y, False)
    walk(body)
    return found[0]


def contains_kind(body, kinds):
    found = [False]

    def walk(x):
        if found[0]:
            return
        if isinstance(x, Node):
            if x.kind in kinds:
                found[0] = True
                return
            if x.kind in ('lambda', 'for', 'while'):
                return
            for v in x.__dict__.values():
                walk(v)
        elif isinstance(x, (list, tuple)):
            for y in x:
                walk(y)
    walk(body)
    return found[0]


def assigned_names(body):
    names = set()

    def walk(x):
        if isinstance(x, Node):
            if x.kind == 'assign' and x.target.kind == 'name':
                names.add(x.target.name)
            if x.kind == 'for':
                pass
            for v in x.__dict__.values():
                walk(v)
        elif isinstance(x, (list, tuple)):
            for y in x:
                walk(y)
    walk(body)
    return names



# ----------------------------------------------------------------------------
# API surface collector (docs/API_SURFACE.md)
# ----------------------------------------------------------------------------

from collections import defaultdict, Counter


LITS_ENV = {}


def lits(node, depth=0):
    """String literals an expression can evaluate to (best effort)."""
    if node is None or depth > 4:
        return []
    k = node.kind
    if k == 'name' and node.name in LITS_ENV:
        return lits(LITS_ENV[node.name], depth + 1)
    if k == 'index' and node.obj.kind == 'name' and node.obj.name in LITS_ENV:
        v = LITS_ENV[node.obj.name]
        if v is not None and v.kind == 'array':
            r = []
            for x in v.items:
                r += lits(x, depth + 1)
            return r
    if k == 'str':
        return [node.val]
    if k == 'paren':
        return lits(node.e)
    if k == 'ternary':
        return lits(node.a) + lits(node.b)
    if k == 'index' and node.obj.kind == 'array':
        r = []
        for x in node.obj.items:
            r += lits(x)
        return r
    if k == 'array':
        r = []
        for x in node.items:
            r += lits(x)
        return r
    if k == 'call' and node.fn.kind == 'name' and node.fn.name == 'g':
        r = []
        for x in node.args:
            r += lits(x)
        return r
    if k == 'bin' and node.op == '%' and node.a.kind == 'str':
        return [node.a.val]
    if k == 'bin' and node.op == '+':
        a = lits(node.a)
        return [x + '…' for x in a] if a else []
    return []


def dict_get(node, key):
    if node is None or node.kind != 'dict':
        return None
    for k, v in node.items:
        if k.kind == 'str' and k.val == key:
            return v
    return None


def dict_keys(node):
    if node is None or node.kind != 'dict':
        return []
    return [k.val for k, v in node.items if k.kind == 'str']


MARK_RE = re.compile(r'^([A-Za-z_][A-Za-z_0-9]*)(?:[+-].*)?$')

# VARIANTS of the old locations: which mark set a scene uses
VIGNETTE_LOC = {'gokula': 'gokula', 'vrindavan': 'vrindavan', 'mathura': 'mathura', 'uddhava': 'vrindavan',
                'viraha': 'vrindavan', 'kurukshetra': 'kurukshetra', 'remembrance': 'vrindavan'}


class Surface:
    def __init__(self):
        self.reset()

    def reset(self):
        self.methods = defaultdict(lambda: {'count': 0, 'nargs': set(), 'files': set()})
        self.cat = defaultdict(Counter)            # category -> Counter(name)
        self.keys = defaultdict(Counter)           # "actor opts" -> Counter(key)
        self.marks = defaultdict(Counter)          # loc -> Counter(mark)
        self.members = defaultdict(Counter)        # 'fig'|'stage'|'Game'|'ui'|'dict'|'?' -> Counter('name' / 'name()')
        self.games = defaultdict(lambda: defaultdict(set))   # game -> key -> set(literal values)
        self.game_files = defaultdict(set)
        self.dynamic = Counter()                   # calls with non-literal category args
        self.nargs = defaultdict(set)              # member method -> arg counts seen
        self.file = None
        self.loc = None
        self.file_locs = []
        self.on = False

    def begin_file(self, name, file_locs, default_loc):
        self.file = name
        self.file_locs = file_locs
        self.loc = default_loc
        self.default_loc = default_loc

    def where(self):
        if self.loc:
            return self.loc
        if len(self.file_locs) == 1:
            return self.file_locs[0]
        return '?'

    def add(self, cat, node, what=None):
        ls = lits(node)
        if ls:
            for x in ls:
                self.cat[cat][x] += 1
        elif node is not None and node.kind not in ('null',):
            self.dynamic['%s (%s)' % (cat, what or '')] += 1

    def mark(self, node):
        if node is None:
            return
        for x in lits(node):
            x = x.rstrip('…')
            m = MARK_RE.match(x)
            if m:
                w = self.where()
                if w == '?':
                    w = '? (%s: one of %s)' % (self.file, ', '.join(self.file_locs) or 'no scene')
                self.marks[w][m.group(1)] += 1

    def opts(self, label, node):
        for k in dict_keys(node):
            self.keys[label][k] += 1

    def call(self, em, n, args):
        if not self.on:
            return
        m = self.methods[n]
        m['count'] += 1
        m['nargs'].add(len(args))
        m['files'].add(self.file)
        A = lambda i: args[i] if i < len(args) else None
        if n == 'scene':
            ls = lits(A(0))
            if ls:
                self.loc = ls[0]
            self.add('location', A(0))
            o = A(1)
            self.opts('scene opts', o)
            self.add('time', dict_get(o, 'time'))
            self.add('mood', dict_get(o, 'mood'))
            self.add('music', dict_get(o, 'music'))
            amb = dict_get(o, 'ambience')
            if amb is not None:
                self.add('ambience', amb)
        elif n in ('actor', 'extra'):
            self.add('rig', A(0), n)
            self.mark(A(1))
            o = A(2)
            self.opts('actor opts', o)
            self.add('pose', dict_get(o, 'state'))
            self.add('expression', dict_get(o, 'expr'))
        elif n == 'me':
            self.mark(A(0))
            self.opts('actor opts', A(1))
        elif n == 'say':
            if A(0) is not None and A(0).kind == 'str':
                self.cat['speaker (string)'][A(0).val] += 1
            self.add('expression', A(2))
            self.opts('say opts', A(3))
            self.add('pose', dict_get(A(3), 'pose'))
        elif n == 'me_say':
            self.add('expression', A(1))
        elif n == 'ask':
            if A(0) is not None and A(0).kind == 'str' and A(0).val:
                self.cat['speaker (string)'][A(0).val] += 1
            self.opts('ask opts', A(3))
            self.add('expression', dict_get(A(3), 'expr'))
            if A(2) is not None and A(2).kind == 'array':
                for o in A(2).items:
                    if o.kind == 'dict':
                        self.opts('ask option', o)
                        self.add('expression', dict_get(o, 'reply_expr'))
                        for sub in ('aff', 'cost', 'give'):
                            for k in dict_keys(dict_get(o, sub)):
                                self.cat['option.%s key' % sub][k] += 1
                        self.add('flag (set)', dict_get(o, 'flag'))
        elif n == 'quiz':
            if A(2) is not None and A(2).kind == 'array':
                for o in A(2).items:
                    if o.kind == 'dict':
                        self.opts('quiz option', o)
        elif n in ('walk', 'go'):
            self.mark(A(1))
        elif n == 'walk_all':
            if A(0) is not None and A(0).kind == 'array':
                for pr in A(0).items:
                    if pr.kind == 'array' and len(pr.items) > 1:
                        self.mark(pr.items[1])
        elif n == 'pose':
            self.add('pose', A(1))
        elif n == 'expr':
            self.add('expression', A(1))
        elif n == 'face':
            if A(1) is not None and A(1).kind == 'str':
                self.mark(A(1))
        elif n == 'emote':
            self.add('emote', A(1))
        elif n == 'cam':
            self.mark(A(0))
        elif n == 'mood':
            self.add('mood', A(0))
        elif n == 'time':
            self.add('time', A(0))
        elif n == 'music':
            self.add('music', A(0))
        elif n == 'sfx':
            self.add('sfx', A(0))
        elif n == 'ambience':
            self.add('ambience', A(0))
        elif n == 'fx':
            self.add('fx', A(0))
            self.mark(A(1))
            self.opts('fx opts', A(2))
        elif n in ('explore', 'explore_all'):
            sp = A(1)
            if sp is not None and sp.kind == 'dict':
                for k, v in sp.items:
                    self.opts('explore spot', v)
                    self.add('icon', dict_get(v, 'icon'))
                    at = dict_get(v, 'at')
                    if at is not None:
                        self.mark(at)
                    elif k.kind == 'str':
                        self.mark(k)
            elif sp is not None:
                self.dynamic['explore spots (variable)'] += 1
            if sp is not None and sp.kind == 'name' and LITS_ENV.get(sp.name) is not None and LITS_ENV[sp.name].kind == 'dict':
                self.dynamic['explore spots (variable)'] -= 1
                if self.dynamic['explore spots (variable)'] <= 0:
                    del self.dynamic['explore spots (variable)']
                for k, v in LITS_ENV[sp.name].items:
                    self.opts('explore spot', v)
                    self.add('icon', dict_get(v, 'icon'))
                    at = dict_get(v, 'at')
                    if at is not None:
                        self.mark(at)
                    elif k.kind == 'str':
                        self.mark(k)
            if n == 'explore':
                self.opts('explore opts', A(2))
        elif n == 'play_game':
            names = lits(A(0))
            self.add('minigame', A(0))
            p = A(1)
            for g in names:
                self.game_files[g].add(self.file)
                if p is not None and p.kind == 'dict':
                    for k, v in p.items:
                        if k.kind != 'str':
                            continue
                        vals = self.games[g][k.val]
                        if v.kind in ('str', 'num', 'bool'):
                            vals.add(repr(v.val) if v.kind != 'num' else v.val)
                        elif v.kind == 'array':
                            vals.add('[' + ', '.join((repr(x.val) if x.kind == 'str' else x.val if x.kind == 'num' else '…') for x in v.items[:6]) + (', …' if len(v.items) > 6 else '') + ']')
                        elif v.kind == 'lambda':
                            vals.add('func(i)')
                        else:
                            vals.add('<expr>')
                        if k.val in ('pen', 'target'):
                            self.mark(v)
                        if k.val == 'spots' and v.kind == 'array':
                            for x in v.items:
                                self.mark(x)
                        if k.val in ('animal', 'who'):
                            self.add('rig', v, 'game ' + k.val)
                        if k.val == 'icon' or k.val == 'item' or k.val == 'bad' or k.val == 'prize_icon':
                            self.add('icon', v)
                        if k.val == 'music':
                            self.add('music', v)
                        if k.val == 'sound':
                            self.add('sfx', v)
                elif p is not None:
                    self.games[g]['<params variable>'].add('<expr>')
        elif n in ('affinity',):
            self.add('affinity key', A(0))
        elif n == 'item':
            self.add('item', A(0))
        elif n == 'keepsake':
            self.add('keepsake', A(0))
        elif n == 'set_flag':
            self.add('flag (set)', A(0))
        elif n == 'flag':
            self.add('flag (read)', A(0))
        elif n == 'has_keep':
            self.add('keepsake', A(0))
        elif n == 'aff':
            self.add('affinity key', A(0))
        elif n == 'earned':
            if A(0) is not None and A(0).kind == 'array':
                for x in A(0).items:
                    self.add('affinity key', x)
        elif n == 'seek_game':
            self.game_files['seek'].add(self.file)
            p = A(1)
            if p is not None and p.kind == 'dict':
                for k, v in p.items:
                    self.games['seek'][k.val].add('<expr>' if v.kind not in ('str', 'num') else repr(v.val))
                    if k.val == 'spots' and v.kind == 'array':
                        for x in v.items:
                            self.mark(x)

    def member(self, em, obj, ot, name, is_call, args):
        if not self.on:
            return
        label = name + ('()' if is_call else '')
        if is_call and args is not None:
            self.nargs[name].add(len(args))
        if obj.kind == 'name' and obj.name in ('Game', 'stage', 'ui', 'OS', 'Tween', 'controller', 'main') and not (em.scope and em.scope.lookup(obj.name)):
            self.members[obj.name][label] += 1
            if obj.name == 'stage' and name == 'resolve' and args:
                self.mark(args[0])
            if obj.name == 'stage' and name == 'get_meta' and args:
                self.add('stage meta', args[0])
            return
        if obj.kind == 'self':
            return
        if ot == 'fig':
            self.members['Figure'][label] += 1
            if name == 'set_expr' and args:
                self.add('expression', args[0])
            if name == 'emote' and args:
                self.add('emote', args[0])
            if name == 'teleport' and args:
                self.mark(args[0])
            return
        if ot in ('vec', 'arr', 'str', 'dict', 'color', 'int', 'float', 'bool', 'fn', 'tween'):
            self.members[ot][label] += 1
            return
        # untyped: list them (most are Figures held in arrays/dicts or minigame results)
        self.members['?'][label] += 1

    def assign_attr(self, em, tgt, val):
        if not self.on:
            return
        ot = em.type_of(tgt.obj)
        if tgt.name == 'state':
            self.add('pose', val)
        key = 'Figure' if ot == 'fig' else ('?' if ot is None else ot)
        if tgt.obj.kind == 'name' and tgt.obj.name in ('Game', 'stage', 'ui'):
            key = tgt.obj.name
        self.members[key][tgt.name + ' (set)'] += 1


SURF = Surface()


SIGNATURES = [
    # (name, JS signature, returns, notes)
    ('Scene & cast', None, None, None),
    ('scene', "scene(loc, opts = {})", 'Promise', "cut (fade through black) to a place. opts: time, mood, music, ambience (array of loops), vision (bool), poison (0..1, Kāliya's lake), seed"),
    ('actor', "actor(rig, at, opts = {})", 'Figure', 'spawn a character (sync). opts: face (mark | Figure | Vector3 | 1 | -1), state (pose), expr, scale, glow (bool), name (display name), speed, snap (false: keep the given height instead of standing on the ground)'),
    ('me', "me(at, opts = {})", 'Figure', "spawn the player's avatar (gopa or gopī rig, named by the player), sets this.player"),
    ('remove', 'remove(f)', 'void', 'remove at once (null / freed figures are ignored)'),
    ('vanish', 'vanish(f, dur = 0.8)', 'Promise', 'fade out, then remove'),
    ('appear', 'appear(f, dur = 0.8)', 'Promise', 'fade in from invisible'),
    ('Words', None, None, None),
    ('say', "say(who, text, expr = '', opts = {})", 'Promise', "a spoken line. who: Figure, rig id, 'me'/'player', or any name string ('' for no name). opts: pose, side ('l'/'r'), wait (auto-advance seconds), name (override). Text placeholders: {name} {sakha} {friend} {boy} {son} {he} {his} {him}"),
    ('me_say', "me_say(text, expr = '')", 'Promise', 'the player speaks'),
    ('think', 'think(text)', 'Promise', "the player's thought (italic)"),
    ('narrate', 'narrate(text)', 'Promise', 'storyteller narration, no speaker'),
    ('caption', 'caption(text, dur = 2.5)', 'Promise', 'floating caption, no box'),
    ('ask', 'ask(who, question, options, opts = {})', 'Promise<int>', "decision. who speaks the question first ('' = the question is shown in the choice panel). option: string or {text, aff: {sakha|gopi|elders|cows|forest: n}, prema: n, cost: {butter|flower|gunja: n}, give: {...}, flag: name, reply, reply_expr, locked: bool, hint}. Options shown with badges (affinity, prema, -cost, +give); an option is disabled when locked or when the player has fewer items than its cost. The chosen option's effects (aff, prema, cost, give, flag = true) are applied by the runtime; then reply is spoken by who (if who is not ''). Autoplay picks a random enabled option. opts: expr"),
    ('quiz', "quiz(who, question, options, correct, right_line = '', wrong_line = '')", 'Promise<bool>', "Kṛṣṇa's question: right → +1 prema, sfx 'success', emote 'love', right_line; wrong → sfx 'miss', wrong_line (default: 'Ha! No - it was \"<answer>\".')"),
    ('open_card', "open_card(line = '')", 'Promise', "chapter title card: 'Śrīmad-Bhāgavatam · Canto 10 · Chapter N', title, place, teaser line, button 'Begin'"),
    ('close_card', "close_card(extra = '')", 'Promise', "closing card: 'Chapter N complete', title, extra + summary + 'Read the chapter itself at vedabase.io - SB 10.N', button 'Continue'"),
    ('Movement & camera', None, None, None),
    ('walk', 'walk(f, to, run = false)', 'Promise', 'walk (or run) to a place and wait until arrived (teleports when Game.fast()); null/freed f is ignored'),
    ('go', 'go(f, to, run = false)', 'void', 'start walking, do not wait'),
    ('walk_all', 'walk_all(pairs, run = false)', 'Promise', 'pairs: [[f, to], ...]; all walk at once, resolves when all arrived'),
    ('pose', 'pose(f, state)', 'void', 'set f.state (a pose / animation state)'),
    ('expr', 'expr(f, e)', 'void', 'facial expression'),
    ('face', 'face(f, target)', 'void', 'target: mark | Figure | Vector3, or 1 (right) / -1 (left) in the place frame'),
    ('emote', 'emote(f, kind)', 'void', 'a little emote icon over the head'),
    ('wait', 'wait(sec)', 'Promise', 'pause (capped to ~0.02 s when Game.fast())'),
    ('cam', 'cam(at, dist = 8, dur = 1)', 'Promise', 'move the camera to frame a mark / figure / point'),
    ('follow', 'follow(f, dist = 9.5)', 'void', 'camera follows f'),
    ('shake', 'shake(amount = 0.3)', 'void', 'camera shake'),
    ('flash', 'flash(color = C(1, 1, 1))', 'void', 'full-screen flash'),
    ('blackout', 'blackout(dur = 0.8)', 'Promise', 'hide dialogue, fade to black'),
    ('unblack', 'unblack(dur = 0.8)', 'Promise', 'fade back in'),
    ('World & mood', None, None, None),
    ('mood', 'mood(name, dur = 1.2)', 'void', 'colour grade'),
    ('time', 'time(t, dur = 2)', 'Promise', "hour of day (name or 0..1); instant when Game.fast(). NOTE: a method called `time`"),
    ('music', 'music(name)', 'void', "'' = silence"),
    ('sfx', 'sfx(name, vol = 1)', 'void', ''),
    ('ambience', 'ambience(name, on = true)', 'void', 'loops'),
    ('fx', 'fx(kind, at = null, opts = {})', 'FxHandle', "particle effect; returns a handle for stop(). at null = the camera's point of interest. opts: amount, radius, color, duration, once, from, to (Vector3, for 'light'), width"),
    ('stop', 'stop(handle)', 'void', 'stop an fx (null ignored)'),
    ('liberate', 'liberate(demon, into = null)', 'Promise', "a demon's end: conch, flash, a light rises from the body into Kṛṣṇa (or `into`), the body fades away"),
    ('flower_rain', 'flower_rain(dur = 5)', 'void', "petals fall from the sky (fx 'petals' at the camera point, opts {duration, width: 12})"),
    ('Play', None, None, None),
    ('explore', "explore(objective, spots, opts = {})", 'Promise<string>', "free roaming until the player uses one of the spots; returns its id. spots: {id: {at: mark | Vector3 | Figure (followed), label, icon, radius}} (at defaults to the id as a mark). opts: keep (leave the other markers), start (mark for me() if no player yet)"),
    ('explore_all', "explore_all(objective, spots, on_visit)", 'Promise', "visit every spot in any order; objective gets ' (N left)'; awaits on_visit(id) after each"),
    ('play_game', 'play_game(name, params = {})', 'Promise<object>', "run a minigame (see below); result always has score (0..1) and won (bool)"),
    ('State', None, None, None),
    ('affinity', 'affinity(key, n = 1)', 'void', 'Game.add_affinity'),
    ('prema', 'prema(n = 1)', 'void', 'Game.add_prema'),
    ('item', 'item(key, n = 1)', 'void', 'Game.add_item (n may be negative)'),
    ('keepsake', 'keepsake(id)', 'void', 'Game.give_keepsake'),
    ('flag', 'flag(name, def = false)', 'any', 'Game.flag'),
    ('set_flag', 'set_flag(name, v = true)', 'void', 'Game.set_flag (values may be strings)'),
    ('remember', 'remember(text)', 'void', "journal line for this chapter (placeholders filled) + toast 'Added to your journal'"),
    ('gopi', 'gopi()', 'bool', 'Game.is_gopi()'),
    ('pname', 'pname()', 'string', 'Game.player_name()'),
    ('g', 'g(gopa_text, gopi_text)', 'string', 'Game.g()'),
    ('Engine helpers', None, None, None),
    ('create_tween', 'create_tween()', 'Tween', "a Godot-like tween: .set_trans(gd.Tween.TRANS_*) and .set_ease(gd.Tween.EASE_*) return the tween; .tween_property(obj, path, to, dur) animates obj[path] from its current value (path 'global_position', 'global_position:y', 'position', 'scale'; Vector3 values are lerped in place (copy into read-only THREE properties), numbers set); .parallel() makes the next tween_property run together with the previous one (otherwise they run in sequence); .finished is a Promise resolved when all are done (resolve at once when there is nothing to do)"),
    ('_fmt', '_fmt(text)', 'string', 'fill the {name} … placeholders'),
]

KIT_SIGS = [
    ('begin', 'begin(f = null, dx = 1.3, dz = 0.8)', 'Promise', 'remember where every villager in this.cast stands, then meet(f)'),
    ('meet', 'meet(f, dx = 1.3, dz = 0.8)', 'Promise', 'walk the player next to f, face each other, frame them'),
    ('rename', 'rename(f, n)', 'void', ''),
    ('near', 'near(f, dx = 1.2, dz = 0.6)', 'Vector3', 'f.global_position + (dx, 0, dz)'),
    ('extra', 'extra(rig, at, opts = {})', 'Figure', 'spawn for this vignette only (cast and krsna untouched); removed by leave()'),
    ('dismiss', 'dismiss(f, dur = 0.6)', 'Promise', ''),
    ('leave', 'leave()', 'Promise', 'extras fade, villagers walk back and resume state, facing, display_name'),
    ('seek_game', 'seek_game(f, params = {})', 'Promise<object>', "hide-and-seek: f is hidden (set_alpha 0), play_game('seek'), any figure the game spawned with rig params.who is replaced by f"),
    ('earned', 'earned(keys, need)', 'bool', 'prema + sum of the affinities >= need (or URL flag ?generous)'),
    ('has_keep', 'has_keep(id)', 'bool', 'id in Game.keepsakes (or URL flag ?keeps)'),
    ('aff', 'aff(key)', 'int', 'Game.aff[key] as int'),
]


def fmt_counter(c, sep=', ', with_counts=True):
    items = sorted(c.items(), key=lambda kv: (-kv[1], kv[0]))

    def lab(k):
        if k.endswith('()') and SURF.nargs.get(k[:-2]):
            n = sorted(SURF.nargs[k[:-2]])
            return k[:-1] + ('%d' % n[0] if len(n) == 1 else '%d-%d' % (n[0], n[-1])) + ' args)' if n != [0] else k
        return k
    if with_counts:
        return sep.join('`%s` (%d)' % (lab(k), v) for k, v in items)
    return sep.join('`%s`' % k for k, v in sorted(c.items()))


def write_surface(path, nfiles, srcdir=None):
    S = SURF
    game_docs = {}
    gdir = os.path.join(srcdir or '', 'src/games')
    if srcdir and os.path.isdir(gdir):
        for f in os.listdir(gdir):
            if f.endswith('.gd') and f != 'minigame.gd':
                lines = []
                for ln in open(os.path.join(gdir, f), encoding='utf8').read().split('\n')[1:]:
                    if ln.startswith('##'):
                        lines.append(comment_text(ln))
                    elif not ln.startswith('extends'):
                        break
                game_docs[f[:-3]] = ' '.join(x.strip() for x in lines)
    L = []
    L.append('# Story API surface (what the transpiled scripts use)')
    L.append('')
    L.append('Generated by `python3 tools/gd2js.py --surface` from the %d story scripts (90 chapters, the vignettes, `_kit`, the ending). '
             'Counts are the number of call sites. This is the exact contract the director implements in `src/story/leela.js` (and figure/stage/state); '
             '`node tools/story-test.mjs` runs every script against a mock of this surface, and `node tools/story-test.mjs --check-runtime` '
             'checks the real `src/story/leela.js` for missing methods.' % nfiles)
    L.append('')
    L.append('Module contract: `src/story/leela.js` exports `{ Leela, V, C, Game }`. Scripts import `../leela.js` (chapters, vignettes) or `./leela.js` (ending), and `* as gd` from `gd.js`.')
    L.append('`V(x, y, z)` → `THREE.Vector3`; `C(r, g, b, a = 1)` → colour `{r, g, b, a}` (the scripts always pass numbers in 0..1).')
    L.append('')
    L.append('Chapter modules: `export const INFO` (optional `remembrance`; merged over the catalog entry) and `export default class ChNN extends Leela`. '
             'Vignettes: `export const META = {title, spot, era, from, to, repeat}` and a default class extending `Leela` or `Kit` (`vignettes/_kit.js`). '
             'Ending: `export default class Ending extends Leela`. The runner constructs the class with no arguments, sets `chapter` (1..90, 0 for vignettes/ending) '
             'and, for vignettes, `cast` (the interlude\'s villagers by rig id), `player`, `krsna` (see "Vignette context"), then `await obj.play()`.')
    L.append('')
    L.append('## `this.` methods (Leela)')
    L.append('')
    L.append('Async methods return Promises and are awaited by the scripts; the others are synchronous (scripts call them without `await`, and use their return value at once). '
             'A script may call an async method without awaiting it (fire and forget: e.g. `this.walk(cw, …)` in ch19, ch35), so async methods must not throw on freed figures.')
    L.append('')
    L.append('| method | returns | uses | notes |')
    L.append('|---|---|---|---|')
    for name, sig, ret, notes in SIGNATURES:
        if sig is None:
            L.append('| **%s** | | | |' % name)
            continue
        m = S.methods.get(name)
        cnt = m['count'] if m else 0
        L.append('| `%s` | %s | %d | %s |' % (sig, ret, cnt, notes.replace('|', '\\|')))
    unknown = sorted(n for n in S.methods if n not in {x[0] for x in SIGNATURES} and n not in {x[0] for x in KIT_SIGS})
    L.append('')
    L.append('Chapter-local helper methods (defined in the scripts themselves, listed so the runtime avoids these names): ' + ', '.join('`%s`' % n for n in unknown))
    L.append('')
    L.append('### Kit methods (`vignettes/_kit.js`, used by the vignettes that extend `Kit`)')
    L.append('')
    L.append('| method | returns | uses | notes |')
    L.append('|---|---|---|---|')
    for name, sig, ret, notes in KIT_SIGS:
        m = S.methods.get(name)
        cnt = m['count'] if m else 0
        L.append('| `%s` | %s | %d | %s |' % (sig, ret, cnt, notes))
    L.append('')
    L.append('### Option keys seen')
    L.append('')
    for label in sorted(S.keys):
        L.append('* **%s**: %s' % (label, fmt_counter(S.keys[label])))
    L.append('')
    L.append('## Properties of `this`')
    L.append('')
    L.append('`stage` (Stage facade), `ui`, `player` (Figure or null), `krsna` (Figure: set automatically by `actor()` for the first rig starting with `krsna`; reset by `scene()`), '
             '`cast` (object rig id → last spawned Figure; cleared by `scene()`), `chapter` (int). Scripts also write `this.krsna` (kit `extra()`) and their own fields '
             '(`this.lal`, `this._hill_home`, ...). ch22 sets `this.player = heads[3]` (a figure spawned with `actor(Game.player_rig(), …)`) and renames it; '
             'so `player` must be a plain writable property, and actor() must accept the player rigs `player_gopa` / `player_gopi` (several chapters spawn the '
             'player\'s double or a silhouette this way).')
    L.append('')
    for key, title in (('stage', '`this.stage` members'), ('Game', '`Game` members'), ('ui', '`this.ui` members (direct UI calls)'), ('OS', 'OS'), ('controller', 'controller')):
        if S.members.get(key):
            L.append('### ' + title)
            L.append('')
            L.append(fmt_counter(S.members[key]))
            L.append('')
    L.append('Stage meta used: ' + fmt_counter(S.cat.get('stage meta', Counter())) + ". `this.stage.get_meta('hill')` (ch25) must return the Govardhana hill object: "
             "`position` and `scale` (THREE.Vector3, tweened with `create_tween().tween_property(hill, 'position' | 'scale', v, dur)` or copied into), and optional "
             "`bottom` (number: local y of its underside in metres, default 0). ch25 lifts it to Kṛṣṇa's hand scaled by 0.3 and later sets it back.")
    L.append('')
    L.append("`this.stage.local(x, y, z)` (new): world position of a point given in the current place's own frame (the frame of the marks). The transpiler emits it "
             "where the old scripts passed a literal `Vector3(...)` as a place (ch22, ch25), since those were diorama coordinates.")
    L.append('')
    L.append('`this.stage.actors`: array of every Figure on the stage (scripts iterate a copy).')
    L.append('')
    L.append('## Figure')
    L.append('')
    L.append('Members used on values known to be Figures (from `actor()`, `me()`, `extra()`, `this.player`, `this.krsna`, typed variables). `(set)` = assigned.')
    L.append('')
    L.append(fmt_counter(S.members.get('Figure', Counter())))
    L.append('')
    L.append('Members used on untyped values (Figures held in arrays / `cast`, minigame results, option dictionaries, loop variables): ')
    L.append('')
    L.append(fmt_counter(S.members.get('?', Counter())))
    L.append('')
    L.append('Figure contract (from the Godot Figure as the scripts use it): `rig_id` (string), `display_name` (get/set), `global_position` (get: a new Vector3 of the feet; set: teleport), '
             '`state` (get/set: pose), `facing` (get/set: opaque value saved and restored by the kit), `visible`, `freed` (true once removed), `teleport(at)`, `face(dir)` / `face_toward(v)`, '
             '`walk_to(at, run)` (Promise), `is_moving()`, `stop()`, `grow(scale, dur)` (Promise), `set_tint(color, strength?)`, `flash(color?, dur?)`, `set_glow(on, color?)`, `set_expr(e)`, '
             '`emote(kind)`, `fade(alpha, dur)` (Promise), `set_alpha(a)`, `height_m()`, `head_position()` (new Vector3), `queue_free()` (remove; sets `freed`), `is_queued_for_deletion()`.')
    L.append('')
    L.append('Other value types: ' + '; '.join('**%s**: %s' % (k, fmt_counter(S.members[k])) for k in ('tween', 'vec', 'arr', 'dict', 'str', 'color') if S.members.get(k)))
    L.append('')
    L.append('## Minigames (`play_game(name, params)`)')
    L.append('')
    L.append('Each game below: the old Godot header (behaviour, params, result), then the params the scripts actually pass with their literal values. '
             'Under autoplay the old games returned at once ({won: true, score: 1, ...}).')
    L.append('')
    for g in sorted(S.games):
        L.append('### `%s` (%d scripts)' % (g, len(S.game_files[g])))
        L.append('')
        if g in game_docs:
            L.append('> ' + game_docs[g].replace('|', '\\|'))
            L.append('')
        for k in sorted(S.games[g]):
            vals = sorted(S.games[g][k], key=str)
            shown = ', '.join('`%s`' % v for v in vals[:12]) + (' …' if len(vals) > 12 else '')
            L.append('* `%s`: %s' % (k, shown))
        L.append('')
    L.append('Result fields the scripts read: `won`, `score` always (the runtime fills `score` from `won` and `won` from `score >= 0.5` when a game omits one); '
             'also `caught` (catch), `hits` (dodge, rhythm), `count`, `correct`, `tries`, `rounds`, `moves`, read with defaults (`r.hits ?? 0`). '
             '`gather` calls `params.on_pick(i)` (async, i = 1..count, the number picked so far) after each pickup and awaits it before the next. '
             '`seek` leaves the found hider on the stage (a Figure of rig `params.who`, faded in, facing the player): ch30, ch37 and the kit\'s `seek_game` look for it in `this.stage.actors`. '
             '`herd` and `count` spawn their own animals and remove them afterwards (herd keeps them with `keep: true`).')
    L.append('')
    L.append('## Names')
    L.append('')
    for cat in ('location', 'rig', 'pose', 'expression', 'emote', 'sfx', 'music', 'ambience', 'fx', 'mood', 'time', 'icon', 'keepsake', 'item',
                'affinity key', 'option.aff key', 'option.cost key', 'option.give key', 'minigame', 'speaker (string)', 'flag (set)', 'flag (read)'):
        c = S.cat.get(cat)
        if not c:
            continue
        L.append('### %s (%d)' % (cat, len(c)))
        L.append('')
        L.append(fmt_counter(c))
        L.append('')
    L.append('## Marks by location')
    L.append('')
    L.append("Mark names used as places (`'mark'`, `'mark+dx,dz'`, `'mark-dx,dz'` = `'mark+-dx,dz'`, `gd.fmt('mark+%f,%f', …)`), by the location of the scene they are used in. "
             "Vignettes use the interlude village of their era (gokula / vrindavan / mathura / kurukshetra). Counts = call sites.")
    L.append('')
    for loc in sorted(S.marks, key=lambda x: (x.startswith('?'), x)):
        L.append('* **%s**: %s' % (loc, fmt_counter(S.marks[loc])))
    L.append('')
    L.append('## Vignette context')
    L.append('')
    L.append('Vignettes run inside the interlude between chapters (the director\'s `interlude.js`, after the Godot `interlude.gd`). The interlude builds the village of the era '
             '(`gokula`, `mathura`, `kurukshetra`, else `vrindavan`) and places one resident per spot; the player chooses a spot; the vignette whose META.spot matches runs. '
             'Before `play()` the runner sets on the vignette object: `chapter` (the coming chapter), `cast` (the interlude\'s own `cast` object, shared: vignettes read '
             '`this.cast.sridama`, `this.cast.gopi_a`, `this.cast.yasoda`, ... and the kit\'s `extra()` temporarily writes to it), `player` (the interlude\'s player figure), '
             '`krsna` (the interlude\'s krsna, or the `krsna` spot resident), and the same `stage` / `ui`. A vignette never calls `scene()`; it must leave every resident '
             'alive (the kit\'s `leave()` walks them home). Residents per era (rig, mark, state), from `RESIDENTS` in interlude.gd:')
    L.append('')
    L.append('* gokula: yasoda `yasoda` churn (churn), krsna `krsna_baby` courtyard (crawl), sakhas `sridama` yard_right, gopis `gopi_a` neighbour (carry), elders `nanda` door, cows `cow` cowshed (graze)')
    L.append('* vrindavan: krsna `krsna` courtyard+1,1, yasoda `yasoda` churn (churn), sakhas `subala` yard_right, gopis `gopi_b` neighbour (carry), elders `nanda` door, cows `cow` cowshed (graze), forest `peacock` twin_trees; also `balarama` courtyard+2.4,1.4, `sridama` yard_right+1.4,0.6, `calf` cowshed+-1.5,1.2 (graze)')
    L.append('* mathura: elders `nanda` street, sakhas `sridama` left, krsna `krsna` palace+0,2')
    L.append('* uddhava: yasoda `yasoda` door (sit), gopis `gopi_a` neighbour, sakhas `sridama` yard_right, cows `cow` cowshed (graze)')
    L.append('* viraha: as uddhava, plus forest `peacock` twin_trees, elders `nanda` courtyard (sit)')
    L.append('* kurukshetra: krsna `krsna_prince` yadu_camp, yasoda `yasoda` camp, gopis `gopi_a` pond, elders `nanda` camp+2,0 (sit)')
    L.append('* remembrance: yasoda `yasoda` door (sit), gopis `gopi_a` neighbour, sakhas `sridama` yard_right, cows `cow` cowshed (graze), forest `peacock` twin_trees')
    L.append('')
    L.append('The player stands at `center+0,2.5`. `vignettes/index.js` exports `LIST`, `METAS` (name → META), `meta(name)`, `load(name)` (dynamic import) and '
             '`eligible(chapter, era, seen)` (unseen first, each group shuffled; the interlude then keeps only vignettes whose spot has a resident). `_kit.js` is not a vignette.')
    L.append('')
    L.append('## `gd.js` (GDScript built-ins)')
    L.append('')
    L.append('Exports used by the scripts: `fmt(format, args)` (the `%` operator), `int`, `randi`, `randf_range`, `shuffle`, `range`, `clampi`, `capitalize`, `in_`, '
             '`is_figure`, `is_instance_valid` (not null and not `freed`), `erase`, `clear`, `iter`, `V2`, `cmdline_args()` (URL flags `?generous`, `?keeps` as '
             '`--generous`, `--keeps`), `Tween` (TRANS_* / EASE_* names). `gd.seed(n)` makes the story\'s randomness reproducible (tests); the runtime need not call it.')
    L.append('')
    L.append('## Calls whose name argument is not a literal')
    L.append('')
    L.append(fmt_counter(S.dynamic) if S.dynamic else 'none')
    L.append('')
    with open(path, 'w', encoding='utf8') as fh:
        fh.write('\n'.join(L) + '\n')

# ----------------------------------------------------------------------------
# Module assembly
# ----------------------------------------------------------------------------


def class_name_for(kind, name):
    if kind == 'chapter':
        return 'Ch' + name[2:]
    if kind == 'ending':
        return 'Ending'
    if kind == 'kit':
        return 'Kit'
    return ''.join(p.capitalize() for p in name.split('_'))


def transpile(src, kind, name, warnings):
    src = src.replace('\r\n', '\n')
    toks = tokenize(src)
    ast = Parser(toks).parse_file()
    base = 'Leela'
    header = []
    consts = []
    fields = []
    funcs = []
    i = 0
    # header doc comments = comments right after extends, before anything else
    seen_other = False
    for st in ast:
        if st.kind == 'extends':
            if 'res://' in st.base or '_kit' in st.base:
                base = 'Kit'
            elif st.base not in ('Leela',):
                base = st.base
        elif st.kind == 'class_name':
            pass
        elif st.kind == 'comment' and not seen_other:
            header.append(st.text)
        else:
            seen_other = True
            if st.kind == 'const':
                consts.append(st)
            elif st.kind == 'var':
                fields.append(st)
            elif st.kind == 'func':
                funcs.append(st)
            elif st.kind == 'comment':
                funcs.append(st)
            else:
                raise EmitError('unexpected top-level %s' % st.kind)
    methods = set(LEELA_METHODS) | {f.name for f in funcs if f.kind == 'func'}
    props = set(LEELA_PROPS) | {f.name for f in fields}
    if base == 'Kit' or kind == 'kit':
        methods |= KIT_METHODS
        props |= KIT_PROPS
    method_ret = dict(METHOD_RET)
    for f in funcs:
        if f.kind == 'func' and f.ret and TYPE_MAP.get(f.ret):
            method_ret[f.name] = TYPE_MAP[f.ret]
    cname = class_name_for(kind, name)

    def w(msg):
        warnings.append('%s: %s' % (name, msg))
    em = Emitter(kind, name, cname, base, methods, props, {c.name for c in consts}, method_ret, w)
    em.props_types = {f.name: TYPE_MAP.get((f.typ or '').split('[')[0]) for f in fields}
    em.const_nodes = consts
    file_locs = []

    def scan(x):
        if isinstance(x, Node):
            if x.kind == 'call' and x.fn.kind == 'name' and x.fn.name == 'scene' and x.args:
                for l in lits(x.args[0]):
                    if l not in file_locs:
                        file_locs.append(l)
            for v in x.__dict__.values():
                scan(v)
        elif isinstance(x, (list, tuple)):
            for y in x:
                scan(y)
    scan(funcs)
    default_loc = None
    for c in consts:
        if c.name == 'META':
            eras = dict_get(c.val, 'era')
            if eras is not None and eras.kind == 'array' and eras.items:
                locs = sorted({VIGNETTE_LOC.get(x.val, 'vrindavan') for x in eras.items if x.kind == 'str'})
                default_loc = '/'.join(locs)
    if kind == 'kit':
        default_loc = 'village (interlude)'
    SURF.begin_file(name, file_locs, default_loc)
    em.const_types = {}
    em.depth = 0
    em.scope = None
    em.func = FuncCtx(set())
    body = []
    # consts
    const_lines = []
    for c in consts:
        em.scope = Scope(None)
        em.depth = 0
        v = em.ex(c.val, P_ASSIGN)
        em.const_types[c.name] = em.type_of(c.val)
        exp = 'export ' if c.name in ('INFO', 'META') else ''
        const_lines.append('%sconst %s = %s;' % (exp, c.name, pretty_literal(v, force=c.name == 'INFO')))
    em.scope = None
    # class
    cls = []
    cls.append('export default class %s extends %s {' % (cname, base))
    for f in fields:
        em.scope = Scope(None)
        em.depth = 1
        t = TYPE_MAP.get((f.typ or '').split('[')[0]) if f.typ else None
        if f.val is not None:
            v = em.ex(f.val, P_ASSIGN)
        else:
            v = {'int': '0', 'float': '0', 'bool': 'false', 'str': "''", 'arr': '[]', 'dict': '{}'}.get(t, 'null')
        if f.typ and f.typ.startswith('Transform3D'):
            v = 'null'
        cls.append('  %s = %s;%s' % (f.name, v, em.tail(f)))
    first = True
    pending = []
    for f in funcs:
        if f.kind == 'comment':
            pending.append(f)
            continue
        if not (first and not fields):
            cls.append('')
        first = False
        SURF.loc = SURF.default_loc
        for c in pending:
            txt = comment_text(c.text)
            cls.append('  // ' + txt if txt else '  //')
        pending = []
        em.method(f, 1, cls)
    cls.append('}')
    # imports
    imports = []
    if base == 'Kit':
        names = sorted(n for n in em.uses if n in ('V', 'C', 'Game'))
        if names:
            imports.append("import { %s } from '../leela.js';" % ', '.join(names))
        imports.append("import Kit from './_kit.js';")
    else:
        names = ['Leela'] + sorted(n for n in em.uses if n in ('V', 'C', 'Game'))
        imports.append("import { %s } from '%s';" % (', '.join(names), '../leela.js' if kind != 'ending' else './leela.js'))
    if em.uses_gd:
        imports.append("import * as gd from '%s';" % ('../gd.js' if kind != 'ending' else './gd.js'))
    out = []
    path = {'chapter': 'src/story/chapters/%s.js', 'vignette': 'src/story/vignettes/%s.js', 'kit': 'src/story/vignettes/%s.js',
            'ending': 'src/story/%s.js'}[kind] % name
    out.append('// %s - generated from the Godot story script by tools/gd2js.py, then checked by hand.' % path)
    for h in header:
        txt = comment_text(h)
        out.append('// ' + txt if txt else '//')
    out.extend(imports)
    out.append('')
    if const_lines:
        out.extend(const_lines)
        out.append('')
    out.extend(cls)
    return '\n'.join(out) + '\n'


def pretty_literal(v, force=False):
    """Break long top-level object literals { a: 1, b: 2 } one key per line."""
    if (len(v) < 100 and not force) or not v.startswith('{ '):
        return v
    # split top-level commas
    inner = v[2:-2]
    parts = []
    depth = 0
    cur = []
    s = None
    i = 0
    while i < len(inner):
        ch = inner[i]
        if s:
            cur.append(ch)
            if ch == '\\':
                cur.append(inner[i + 1])
                i += 2
                continue
            if ch == s:
                s = None
        elif ch in '\'"`':
            s = ch
            cur.append(ch)
        elif ch in '([{':
            depth += 1
            cur.append(ch)
        elif ch in ')]}':
            depth -= 1
            cur.append(ch)
        elif ch == ',' and depth == 0:
            parts.append(''.join(cur).strip())
            cur = []
        else:
            cur.append(ch)
        i += 1
    if cur and ''.join(cur).strip():
        parts.append(''.join(cur).strip())
    return '{\n' + ''.join('  %s,\n' % p for p in parts) + '}'


# ----------------------------------------------------------------------------
# Source patches: constructs with no direct equivalent, and typo fixes.
# Each entry: file name -> list of (old, new) applied to the GDScript source.
# ----------------------------------------------------------------------------

PATCHES = {
    # Govardhana: the Godot hill was a transform-tweened card. Here the hill is
    # `stage.get_meta('hill')`, a node with position / scale (THREE.Vector3) and
    # `bottom` (local y of its underside, metres); tween position and scale.
    'ch25': [
        ("var _hill_home := Transform3D.IDENTITY", "var _hill_home: Array = []"),
        ("_hill_home = hill.transform", "_hill_home = [hill.position.clone(), hill.scale.clone()]"),
        ("""	var to := _hill_home
	if not down:
		# The hill is the illustrated Govardhana card (or, without art, a mesh).
		# Rest the bottom of its earthy underside on Kṛṣṇa's raised hand.
		var mi := hill as MeshInstance3D
		var aabb: AABB = mi.get_aabb() if mi else AABB(Vector3(-30, -5.6, 0), Vector3(60, 33.75, 0))
		var hand_y := k.global_position.y + k.height_m() * 1.3
		var pos := Vector3(k.global_position.x, hand_y - 0.65 - aabb.position.y * LIFT_SCALE, k.global_position.z - 0.25)
		to = Transform3D(Basis().scaled(Vector3.ONE * LIFT_SCALE), pos)
	if Game.fast():
		hill.transform = to
		return
	var tw := create_tween().set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	tw.tween_property(hill, "transform", to, dur)
	await tw.finished""", """	var pos: Vector3 = _hill_home[0]
	var scl: Vector3 = _hill_home[1]
	if not down:
		# Rest the bottom of the hill's earthy underside on Kṛṣṇa's raised hand.
		scl = scl * LIFT_SCALE
		var hand_y := k.global_position.y + k.height_m() * 1.3
		pos = Vector3(k.global_position.x, hand_y - 0.65 - HILL_BOTTOM * scl.y, k.global_position.z - 0.25)
	if Game.fast():
		hill.position = pos
		hill.scale = scl
		return
	var tw := create_tween().set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	tw.tween_property(hill, "position", pos, dur)
	tw.parallel().tween_property(hill, "scale", scl, dur)
	await tw.finished"""),
        ("func _lift(hill: Node3D,", "func _lift(hill,"),
    ],
}

# Fixes applied to the generated JavaScript (after transpiling).
PATCHES_JS = {
    # Story text: the name is spelled Śrīdāmā everywhere else.
    'ch67': [
        ("'Sridama remembers", "'Śrīdāmā remembers"),
        ("'Sridama and Subala told me", "'Śrīdāmā and Subala told me"),
    ],
    'ch82': [("Does Sridama still lose", "Does Śrīdāmā still lose")],
    # Dictionaries keyed by Figures become a Map / a Set.
    '_kit': [
        ('''//     extends "res://src/leela/vignettes/_kit.gd"
//     const META := {...}
//     func play() -> void:
//         var k: Figure = krsna
//         await begin(k)          # remember the village, walk over to Him
//         ...
//         await leave()           # everyone back in place, extras removed''', '''//     import Kit from './_kit.js';
//     export const META = { ... };
//     export default class VName extends Kit {
//       async play() {
//         const k = this.krsna;
//         await this.begin(k);    // remember the village, walk over to Him
//         ...
//         await this.leave();     // everyone back in place, extras removed
//       }
//     }'''),
        ('index.gd', 'index.js'),
        ('_home = {};', '_home = new Map();'),
        ('this._home[c] = [c.global_position, c.state, c.facing, c.display_name];', 'this._home.set(c, [c.global_position, c.state, c.facing, c.display_name]);'),
        ('''    for (const f of gd.iter(this._home)) {
      if (!gd.is_instance_valid(f)) {
        continue;
      }
      const h = this._home[f];''', '''    for (const [f, h] of this._home) {
      if (!gd.is_instance_valid(f)) {
        continue;
      }'''),
        ('const before = {};', 'const before = new Set();'),
        ('before[c] = true;', 'before.add(c);'),
        ('!(c in before)', '!before.has(c)'),
    ],
    'ch25': [
        ("HILL_BOTTOM", "(hill.bottom ?? 0)"),
        # THREE.Object3D.position / .scale are read-only properties: copy into them
        ("hill.position = pos;", "hill.position.copy(pos);"),
        ("hill.scale = scl;", "hill.scale.copy(scl);"),
    ],
}


PATCH_NAMES = {'HILL_BOTTOM'}


def load_patches():
    pass


def apply_patches(name, src, warnings, table=None):
    for old, new in (PATCHES if table is None else table).get(name, []):
        if old not in src:
            warnings.append('%s: patch not applied: %r' % (name, old[:60]))
            continue
        src = src.replace(old, new)
    return src


# ----------------------------------------------------------------------------
# Data modules: catalog, vignette index
# ----------------------------------------------------------------------------


def gd_literal_to_js(src_expr, depth=0):
    toks = tokenize('const X := ' + src_expr + '\n')
    ast = Parser(toks).parse_file()
    em = Emitter('data', 'data', '', '', set(), set(), set(), {}, lambda m: None)
    em.depth = depth
    em.scope = Scope(None)
    em.func = FuncCtx(set())
    em.props_types = {}
    em.const_types = {}
    return ast[0].val, em


def js_value(node, em, d=0):
    I = '  ' * d
    if node.kind == 'dict':
        parts = []
        for k, v in node.items:
            parts.append('%s  %s: %s,' % (I, em.dict_key(k), js_value(v, em, d + 1)))
        return '{\n' + '\n'.join(parts) + '\n' + I + '}'
    if node.kind == 'array':
        return '[' + ', '.join(js_value(x, em, d + 1) for x in node.items) + ']'
    return em.ex(node, P_ASSIGN)


def build_catalog(srcdir):
    s = open(os.path.join(srcdir, 'src/leela/catalog.gd'), encoding='utf8').read()
    m = re.search(r'const CHAPTERS := (\{.*?\n\})', s, re.S)
    node, em = gd_literal_to_js(m.group(1))
    out = ['// src/story/catalog_data.js - the ninety chapters of Śrīmad-Bhāgavatam Canto 10 as this',
           "// game's story spine (generated by tools/gd2js.py from the Godot catalog.gd and game.gd).",
           '// `title` is the chapter heading used at vedabase.io so a reader can match each entry with its',
           '// source; every `summary` is written for this project in plain words.',
           '//',
           '// mode: "lived" - you are there as a Vrajavāsī; "told" - you hear it in Vraja from someone who was there.',
           '',
           'export const CHAPTER_COUNT = 90;',
           '',
           'export const CHAPTERS = {']
    for k, v in node.items:
        fields = []
        for kk, vv in v.items:
            fields.append('    %s: %s,' % (em.dict_key(kk), em.ex(vv, P_ASSIGN)))
        out.append('  %s: {\n%s\n  },' % (k.val, '\n'.join(fields)))
    out.append('};')
    out.append('')
    out.append('/** The chapter heading (vedabase.io title), or "Chapter N". */')
    out.append('export function title(n) {')
    out.append("  return CHAPTERS[n]?.title ?? `Chapter ${n}`;")
    out.append('}')
    out.append('')
    out.append('/** Static info about a chapter: title, place, mode, summary, n, url (INFO from the chapter module is merged by the director). */')
    out.append('export function chapter_info(n, extra = null) {')
    out.append("  return { ...(CHAPTERS[n] ?? {}), n, url: `https://vedabase.io/en/library/sb/10/${n}/`, ...(extra ?? {}) };")
    out.append('}')
    out.append('')
    out.append('/** Which part of the story a chapter belongs to; drives interludes (Game.era in the Godot version). */')
    out.append('export function era(n) {')
    out.append("  if (n <= 4) return 'prelude';")
    out.append("  if (n <= 10) return 'gokula';")
    out.append("  if (n <= 39) return 'vrindavan';")
    out.append("  if (n <= 45) return 'mathura';")
    out.append("  if (n <= 47) return 'uddhava';")
    out.append("  if (n <= 81) return 'viraha';")
    out.append("  if (n <= 84) return 'kurukshetra';")
    out.append("  return 'remembrance';")
    out.append('}')
    out.append('')
    out.append('export const ERAS = {')
    out.append("  prelude: { from: 1, to: 4, name: 'Before the birth' },")
    out.append("  gokula: { from: 5, to: 10, name: 'Gokula' },")
    out.append("  vrindavan: { from: 11, to: 39, name: 'Vṛndāvana' },")
    out.append("  mathura: { from: 40, to: 45, name: 'Mathurā' },")
    out.append("  uddhava: { from: 46, to: 47, name: 'Uddhava in Vraja' },")
    out.append("  viraha: { from: 48, to: 81, name: 'Separation' },")
    out.append("  kurukshetra: { from: 82, to: 84, name: 'Kurukṣetra' },")
    out.append("  remembrance: { from: 85, to: 90, name: 'Remembrance' },")
    out.append('};')
    return '\n'.join(out) + '\n'


def build_vignette_index(srcdir, metas):
    s = open(os.path.join(srcdir, 'src/leela/vignettes/index.gd'), encoding='utf8').read()
    names = re.findall(r'^\s*"(\w+)",', s, re.M)
    out = ['// src/story/vignettes/index.js - every interlude vignette (generated by tools/gd2js.py from',
           '// the Godot vignettes/index.gd and vignettes.gd).',
           '// Prefixes: g_ Gokula (ch 6-10) · v_ Vṛndāvana (11-39) · m_ Mathurā camp (40-45)',
           '// r_ Vraja in remembrance of Him (46-81, some to 90) · k_ Kurukṣetra (82-84) · rm_ the last years (85-90).',
           '// Shared helpers live in _kit.js (not a vignette).',
           '//',
           '// META: { title, spot: krsna|yasoda|sakhas|gopis|elders|cows|forest, era: [..], from, to, repeat }',
           "// Load a vignette's class with `await load(name)` (a dynamic import, so Vite splits them).",
           '']
    out.append('export const LIST = [')
    for n in names:
        out.append("  '%s'," % n)
    out.append('];')
    out.append('')
    out.append('/** The META of every vignette, by name (copied from each module so eligibility needs no import). */')
    out.append('export const METAS = {')
    for n in names:
        out.append('  %s: %s,' % (n, metas.get(n, '{}')))
    out.append('};')
    out.append('')
    out.append('const MODULES = import.meta.glob ? null : null;')
    out.append('')
    out.append('/** Import a vignette module: { META, default: class }. */')
    out.append('export function load(name) {')
    out.append('  return import(`./${name}.js`);')
    out.append('}')
    out.append('')
    out.append('export function meta(name) {')
    out.append('  return METAS[name] ?? {};')
    out.append('}')
    out.append('')
    out.append('function shuffled(a) {')
    out.append('  const r = a.slice();')
    out.append('  for (let i = r.length - 1; i > 0; i--) {')
    out.append('    const j = Math.floor(Math.random() * (i + 1));')
    out.append('    [r[i], r[j]] = [r[j], r[i]];')
    out.append('  }')
    out.append('  return r;')
    out.append('}')
    out.append('')
    out.append('/**')
    out.append(' * Vignettes that fit this point in the story; unseen ones first (each group shuffled).')
    out.append(' * `seen` is the list of vignette names already played (Game.seen_vignettes).')
    out.append(' */')
    out.append('export function eligible(chapter, era, seen = []) {')
    out.append('  const fresh = [];')
    out.append('  const again = [];')
    out.append('  for (const name of LIST) {')
    out.append('    const m = METAS[name];')
    out.append('    if (!m) continue;')
    out.append('    const eras = m.era ?? [];')
    out.append('    if (eras.length && !eras.includes(era)) continue;')
    out.append('    if (chapter < (m.from ?? 0) || chapter > (m.to ?? 999)) continue;')
    out.append('    if (seen.includes(name)) {')
    out.append('      if (m.repeat) again.push(name);')
    out.append('    } else {')
    out.append('      fresh.push(name);')
    out.append('    }')
    out.append('  }')
    out.append('  return [...shuffled(fresh), ...shuffled(again)];')
    out.append('}')
    text = '\n'.join(out) + '\n'
    text = text.replace('const MODULES = import.meta.glob ? null : null;\n\n', '')
    return text, names


# ----------------------------------------------------------------------------
# Main
# ----------------------------------------------------------------------------


def checkout_old(repo):
    d = tempfile.mkdtemp(prefix='godot_old_')
    subprocess.check_call('git -C %s archive f0fe851 src docs | tar -x -C %s' % (repo, d), shell=True)
    return d


def main(argv):
    here = os.path.dirname(os.path.abspath(__file__))
    repo = os.path.dirname(here)
    srcdir = None
    want_surface = False
    outdir = os.path.join(repo, 'src/story')
    only = []
    i = 0
    while i < len(argv):
        a = argv[i]
        if a == '--src':
            srcdir = argv[i + 1]
            i += 2
            continue
        if a == '--surface':
            want_surface = True
            i += 1
            continue
        if a == '--out':
            outdir = argv[i + 1]
            i += 2
            continue
        only.append(a)
        i += 1
    tmp = None
    if srcdir is None:
        srcdir = tmp = checkout_old(repo)
    load_patches()
    warnings = []
    jobs = []
    for n in range(1, 91):
        jobs.append(('chapter', 'ch%02d' % n, 'src/chapters/ch%02d.gd' % n, 'chapters/ch%02d.js' % n))
    vdir = os.path.join(srcdir, 'src/leela/vignettes')
    for f in sorted(os.listdir(vdir)):
        if f.endswith('.gd') and f != 'index.gd':
            n = f[:-3]
            jobs.append(('kit' if n == '_kit' else 'vignette', n, 'src/leela/vignettes/' + f, 'vignettes/%s.js' % n))
    jobs.append(('ending', 'ending', 'src/leela/ending.gd', 'ending.js'))
    metas = {}
    failed = 0
    SURF.reset()
    SURF.on = True
    nfiles = 0
    for kind, name, src, dst in jobs:
        if only and name not in only:
            continue
        p = os.path.join(srcdir, src)
        if not os.path.exists(p):
            continue
        s = open(p, encoding='utf8').read()
        s = apply_patches(name, s, warnings)
        nfiles += 1
        try:
            js = transpile(s, kind, name, warnings)
            js = apply_patches(name, js, warnings, PATCHES_JS)
            if '*' in PATCHES_JS:
                js = apply_patches('*', js, [], PATCHES_JS)
        except (TokError, ParseError, EmitError) as ex:
            print('FAIL %s: %s' % (name, ex))
            failed += 1
            continue
        if kind == 'vignette':
            m = re.search(r'export const META = (\{.*?\});\n', js, re.S)
            if m:
                metas[name] = ' '.join(m.group(1).split()).replace('{ ', '{ ').replace(',}', ' }')
        out = os.path.join(outdir, dst)
        os.makedirs(os.path.dirname(out), exist_ok=True)
        with open(out, 'w', encoding='utf8') as fh:
            fh.write(js)
    if not only:
        with open(os.path.join(outdir, 'catalog_data.js'), 'w', encoding='utf8') as fh:
            fh.write(build_catalog(srcdir))
        text, names = build_vignette_index(srcdir, metas)
        with open(os.path.join(outdir, 'vignettes/index.js'), 'w', encoding='utf8') as fh:
            fh.write(text)
    SURF.on = False
    if want_surface and not only:
        write_surface(os.path.join(repo, 'docs/API_SURFACE.md'), nfiles, srcdir)
    for w in warnings:
        print('warn', w)
    if tmp:
        import shutil
        shutil.rmtree(tmp, ignore_errors=True)
    print('done, %d failed' % failed)
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
