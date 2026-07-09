import { readFileSync } from 'node:fs';

function duquJson(mingcheng) {
  const lujing = new URL(`../data/${mingcheng}.json`, import.meta.url);
  return JSON.parse(readFileSync(lujing, 'utf8'));
}

function anIdYingshe(xiangmu) {
  return new Map(xiangmu.map((xiang) => [xiang._id, xiang]));
}

function quchong(zhis) {
  return [...new Set(zhis.filter(Boolean))];
}

export function chuangjianShujuCunchu() {
  const dongzuos = duquJson('action');
  const chufas = duquJson('trigger');
  const xiangyings = duquJson('response');
  const ziyuanMobans = duquJson('resourceTemplate');
  const jiedians = duquJson('node');

  const jiedianAnId = anIdYingshe(jiedians);
  const jiedianAnZuheId = new Map(
    jiedians
      .filter((jiedian) => jiedian.compositeId)
      .map((jiedian) => [jiedian.compositeId, jiedian])
  );

  const shujuCunchu = {
    dongzuoAnId: anIdYingshe(dongzuos),
    chufaAnId: anIdYingshe(chufas),
    xiangyingAnId: anIdYingshe(xiangyings),
    ziyuanMobanAnId: anIdYingshe(ziyuanMobans),
    genJiedian: jiedians.find((jiedian) => jiedian.root === true) ?? null,
    chazhaoJiedian(jiedianId) {
      if (!jiedianId) {
        return this.genJiedian;
      }
      return jiedianAnId.get(jiedianId) ?? jiedianAnZuheId.get(jiedianId) ?? null;
    },
    quDongzuoIds(jiedian) {
      return quchong([...(jiedian.actions ?? []), ...(jiedian.postActions ?? [])]);
    }
  };

  return shujuCunchu;
}
