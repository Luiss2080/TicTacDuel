import { generarSal, hashClave, sha256 } from '../hash';

describe('sha256', () => {
  it('coincide con los vectores de prueba oficiales', () => {
    expect(sha256('')).toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
    expect(sha256('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    expect(sha256('abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq')).toBe(
      '248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1',
    );
  });

  it('maneja caracteres con tilde', () => {
    expect(sha256('contraseña')).toHaveLength(64);
  });
});

describe('hashClave', () => {
  it('es estable con la misma sal y cambia con otra', () => {
    expect(hashClave('1234', 'sal1')).toBe(hashClave('1234', 'sal1'));
    expect(hashClave('1234', 'sal1')).not.toBe(hashClave('1234', 'sal2'));
    expect(hashClave('1234', 'sal1')).not.toBe(hashClave('12345', 'sal1'));
  });

  it('genera sales distintas de 32 caracteres', () => {
    expect(generarSal()).toHaveLength(32);
    expect(generarSal()).not.toBe(generarSal());
  });
});
