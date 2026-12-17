import assert from 'node:assert/strict';
import { test } from 'node:test';

import { credentialHeaders, decodeStored, parseList, validateCredentials } from './credentials.ts';

test('parseList aceita vírgula, espaço e uma linha por item, sem repetir', () => {
  assert.deepEqual(parseList(' a, b\nc  a\n\n'), ['a', 'b', 'c']);
  assert.deepEqual(parseList(''), []);
});

test('validateCredentials exige client ID, secret e Item IDs; finais com 4 dígitos', () => {
  const ok = validateCredentials({
    clientId: ' id ',
    clientSecret: ' s ',
    itemIds: 'i1\ni2',
    ownCards: '5623, 6071',
  });
  assert.deepEqual(ok, {
    ok: true,
    value: { clientId: 'id', clientSecret: 's', itemIds: ['i1', 'i2'], ownCards: ['5623', '6071'] },
  });
  assert.deepEqual(validateCredentials({ clientId: '', clientSecret: 's', itemIds: 'i', ownCards: '' }), {
    ok: false,
    error: 'Informe o client ID.',
  });
  assert.deepEqual(validateCredentials({ clientId: 'id', clientSecret: '', itemIds: 'i', ownCards: '' }), {
    ok: false,
    error: 'Informe o client secret.',
  });
  assert.deepEqual(validateCredentials({ clientId: 'id', clientSecret: 's', itemIds: ' ', ownCards: '' }), {
    ok: false,
    error: 'Informe pelo menos um Item ID.',
  });
  assert.deepEqual(validateCredentials({ clientId: 'id', clientSecret: 's', itemIds: 'i', ownCards: '12' }), {
    ok: false,
    error: 'Os finais dos cartões têm 4 dígitos (ex.: 5623, 6071).',
  });
});

test('decodeStored lê o JSON salvo e recusa o que estiver incompleto', () => {
  const c = { clientId: 'id', clientSecret: 's', itemIds: ['i'], ownCards: [] };
  assert.deepEqual(decodeStored(JSON.stringify(c)), c);
  assert.deepEqual(decodeStored(JSON.stringify({ ...c, ownCards: undefined })), c);
  assert.equal(decodeStored(JSON.stringify({ clientId: 'id' })), null);
  assert.equal(decodeStored('lixo'), null);
  assert.equal(decodeStored(null), null);
});

test('credentialHeaders monta os cabeçalhos (finais só quando houver)', () => {
  assert.deepEqual(
    credentialHeaders({ clientId: 'id', clientSecret: 's', itemIds: ['a', 'b'], ownCards: [] }),
    {
      'X-Pluggy-Client-Id': 'id',
      'X-Pluggy-Client-Secret': 's',
      'X-Pluggy-Item-Ids': 'a,b',
    },
  );
  assert.equal(
    credentialHeaders({ clientId: 'id', clientSecret: 's', itemIds: ['a'], ownCards: ['5623'] })[
      'X-Own-Card-Numbers'
    ],
    '5623',
  );
});
