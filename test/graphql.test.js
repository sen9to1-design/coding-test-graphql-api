import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { chuangjianFuwuqi, chuangjianShangxiawen } from '../src/server.js';

const lingpai = 'coding-test-token';

async function yunxingChaxun(chaxun, bianliang = {}) {
  const fuwuqi = chuangjianFuwuqi();
  return fuwuqi.executeOperation(
    { query: chaxun, variables: bianliang },
    { contextValue: chuangjianShangxiawen(`Bearer ${lingpai}`) }
  );
}

function assertJianquanCuowu(yunxing, xiaoxi) {
  let cuowu;
  assert.throws(() => {
    try {
      yunxing();
    } catch (buhuo) {
      cuowu = buhuo;
      throw buhuo;
    }
  });
  assert.match(cuowu.message, xiaoxi);
  assert.equal(cuowu.extensions?.code, 'UNAUTHENTICATED');
  assert.equal(cuowu.extensions?.http?.status, 401);
}

describe('authentication', () => {
  it('rejects requests without a bearer token', async () => {
    assertJianquanCuowu(
      () => chuangjianShangxiawen(undefined),
      /Bearer token is required/
    );
  });

  it('rejects requests with the wrong bearer token', async () => {
    assertJianquanCuowu(
      () => chuangjianShangxiawen('Bearer wrong-token'),
      /Invalid bearer token/
    );
  });
});

describe('node query', () => {
  it('returns the root node when nodeId is omitted', async () => {
    const jieguo = await yunxingChaxun(`
      query {
        node {
          _id
          name
          root
          responseIds
          responses {
            _id
            name
            platforms {
              integrationId
              build
              localeGroups {
                localeGroupId
                variations {
                  name
                  responses
                }
              }
            }
          }
        }
      }
    `);

    assert.equal(jieguo.body.kind, 'single');
    assert.deepEqual(jieguo.body.singleResult.errors, undefined);
    assert.equal(jieguo.body.singleResult.data.node._id, '6296be3470a0c1052f89cccb');
    assert.equal(jieguo.body.singleResult.data.node.name, 'Greeting Message');
    assert.equal(jieguo.body.singleResult.data.node.root, true);
    assert.deepEqual(jieguo.body.singleResult.data.node.responseIds, ['6296fcad70a0c11ddb89ccf0']);
    assert.equal(jieguo.body.singleResult.data.node.responses[0].name, 'Greeting Message');
    assert.equal(jieguo.body.singleResult.data.node.responses[0].platforms[0].build, 1);
    assert.equal(
      jieguo.body.singleResult.data.node.responses[0].platforms[0].localeGroups[0].localeGroupId,
      'default'
    );
    assert.ok(Array.isArray(jieguo.body.singleResult.data.node.responses[0].platforms[0].localeGroups[0].variations[0].responses));
  });

  it('finds a node by compositeId and resolves parents, trigger, responses, and templates', async () => {
    const jieguo = await yunxingChaxun(`
      query NodeByCompositeId($nodeId: ID) {
        node(nodeId: $nodeId) {
          _id
          name
          compositeId
          parentIds
          parents { name compositeId }
          trigger {
            name
            resourceTemplate { name key }
          }
          responses { name }
        }
      }
    `, { nodeId: 'rCMUtmL3aOULyqBL' });

    assert.equal(jieguo.body.kind, 'single');
    assert.deepEqual(jieguo.body.singleResult.errors, undefined);
    assert.equal(jieguo.body.singleResult.data.node.name, 'Sign up Webinar');
    assert.equal(jieguo.body.singleResult.data.node.compositeId, 'rCMUtmL3aOULyqBL');
    assert.deepEqual(jieguo.body.singleResult.data.node.parentIds, ['V78P4OA9maz31ORn']);
    assert.equal(jieguo.body.singleResult.data.node.parents[0].name, 'Greeting Message');
    assert.equal(jieguo.body.singleResult.data.node.trigger.name, 'Payload: WEBINAR');
    assert.equal(jieguo.body.singleResult.data.node.trigger.resourceTemplate.key, 'keyword-payload');
    assert.deepEqual(jieguo.body.singleResult.data.node.responses.map((xiangying) => xiangying.name), ['Ask for Email']);
  });

  it('exposes postActions through actions and actionIds', async () => {
    const jieguo = await yunxingChaxun(`
      query UserEmailNode($nodeId: ID) {
        node(nodeId: $nodeId) {
          name
          actionIds
          actions {
            name
            resourceTemplate { name }
          }
        }
      }
    `, { nodeId: 'L2ZrxYMqAW44L5tB' });

    assert.equal(jieguo.body.kind, 'single');
    assert.deepEqual(jieguo.body.singleResult.errors, undefined);
    assert.equal(jieguo.body.singleResult.data.node.name, "User's Email");
    assert.deepEqual(jieguo.body.singleResult.data.node.actionIds, ['6530933e6a1690d2f0c78a92']);
    assert.equal(jieguo.body.singleResult.data.node.actions[0].name, 'Send Email Action');
    assert.equal(jieguo.body.singleResult.data.node.actions[0].resourceTemplate.name, 'Send Email');
  });

  it('returns null for an unknown nodeId', async () => {
    const jieguo = await yunxingChaxun(`
      query MissingNode($nodeId: ID) {
        node(nodeId: $nodeId) { _id name }
      }
    `, { nodeId: 'missing-node' });

    assert.equal(jieguo.body.kind, 'single');
    assert.deepEqual(jieguo.body.singleResult.errors, undefined);
    assert.equal(jieguo.body.singleResult.data.node, null);
  });
});
