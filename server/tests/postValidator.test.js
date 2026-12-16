const { validateCreatePost, parsePostId } = require('../src/validators/postValidator');
const { ValidationError } = require('../src/errors');

describe('validateCreatePost', () => {
  it('normaliza espacios', () => {
    expect(validateCreatePost({ name: ' x ', description: ' y ' })).toEqual({ name: 'x', description: 'y' });
  });

  it('ignora campos extra', () => {
    expect(validateCreatePost({ name: 'x', description: 'y', id: 9 })).toEqual({ name: 'x', description: 'y' });
  });

  it.each([undefined, null, 'texto', {}])('lanza ValidationError con body %p', (body) => {
    expect(() => validateCreatePost(body)).toThrow(ValidationError);
  });
});

describe('parsePostId', () => {
  it('acepta enteros positivos', () => expect(parsePostId('42')).toBe(42));
  it.each(['0', '-3', '1e3', 'abc', '', '99999999999999999999'])('rechaza %p', (raw) => {
    expect(() => parsePostId(raw)).toThrow(ValidationError);
  });
});
