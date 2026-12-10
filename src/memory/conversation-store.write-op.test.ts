/** writeOpOfPath: whether a command or code text writes the memory path it names. */
import { describe, it, expect } from 'vitest';
import { writeOpOfPath } from './conversation-store.js';

const P = '/home/u/.claude/projects/-repo/memory/project_x.md';

describe('writeOpOfPath', () => {
  it('REPL write() and writeFileSync are whole-file writes', () => {
    expect(writeOpOfPath("await write('" + P + "', body)", P)).toBe('write');
    expect(writeOpOfPath('fs.writeFileSync("' + P + '", s)', P)).toBe('write');
  });
  it('REPL edit(), appendFileSync, >>, sed -i and tee -a are edits', () => {
    expect(writeOpOfPath("await edit('" + P + "', 'a', 'b')", P)).toBe('edit');
    expect(writeOpOfPath('fs.appendFileSync("' + P + '", s)', P)).toBe('edit');
    expect(writeOpOfPath('echo x >> ' + P, P)).toBe('edit');
    expect(writeOpOfPath("sed -i 's/a/b/' " + P, P)).toBe('edit');
    expect(writeOpOfPath('echo x | tee -a ' + P, P)).toBe('edit');
  });
  it('shell > and tee are writes', () => {
    expect(writeOpOfPath('echo x > ' + P, P)).toBe('write');
    expect(writeOpOfPath('echo x | tee ' + P, P)).toBe('write');
  });
  it('reads, arrow functions, 2>&1 and a write on another line are not writes', () => {
    expect(writeOpOfPath('cat ' + P, P)).toBeUndefined();
    expect(writeOpOfPath("const f = () => '" + P + "'", P)).toBeUndefined();
    expect(writeOpOfPath('grep y ' + P + ' 2>&1', P)).toBeUndefined();
    expect(writeOpOfPath("await write('/tmp/other.md', x);\nconst t = await file('" + P + "').text()", P)).toBeUndefined();
  });
  it('a write anywhere in the text wins over an earlier read of the same path', () => {
    expect(writeOpOfPath('cat ' + P + '\necho y > ' + P, P)).toBe('write');
  });
});
