import { GraphQLError } from 'graphql';
import { jsonBiaoliang, longBiaoliang } from './scalars.js';

function yaoqiuJianquan(shangxiawen) {
  if (!shangxiawen?.yiJianquan) {
    throw new GraphQLError('Bearer token is required', {
      extensions: { code: 'UNAUTHENTICATED' }
    });
  }
}

function ziyuanMoban(shangji, _canshu, shangxiawen) {
  return shangxiawen.shujuCunchu.ziyuanMobanAnId.get(shangji.resourceTemplateId) ?? null;
}

export function chuangjianJiexiqi(shujuCunchu) {
  return {
    JSON: jsonBiaoliang,
    Long: longBiaoliang,
    Query: {
      node(_shangji, { nodeId }, shangxiawen) {
        yaoqiuJianquan(shangxiawen);
        return shujuCunchu.chazhaoJiedian(nodeId);
      }
    },
    Action: {
      createdAt(dongzuo) {
        return dongzuo.createdAt ?? 0;
      },
      resourceTemplate: ziyuanMoban
    },
    Trigger: {
      resourceTemplate: ziyuanMoban
    },
    ResponsePlatform: {
      build(pingtai) {
        return pingtai.build === undefined ? null : Number(pingtai.build);
      }
    },
    ResponseLocaleGroup: {
      localeGroupId(fenzu) {
        return fenzu.localeGroup ?? fenzu.localeGroupId ?? null;
      }
    },
    ResourceTemplate: {
      createdAt(moban) {
        return moban.createdAt ?? 0;
      }
    },
    NodeObject: {
      parents(jiedian) {
        return (jiedian.parents ?? [])
          .map((shangjiId) => shujuCunchu.chazhaoJiedian(shangjiId))
          .filter(Boolean);
      },
      parentIds(jiedian) {
        return jiedian.parents ?? [];
      },
      trigger(jiedian) {
        return shujuCunchu.chufaAnId.get(jiedian.trigger) ?? null;
      },
      triggerId(jiedian) {
        return jiedian.trigger ?? null;
      },
      responses(jiedian) {
        return (jiedian.responses ?? [])
          .map((xiangyingId) => shujuCunchu.xiangyingAnId.get(xiangyingId))
          .filter(Boolean);
      },
      responseIds(jiedian) {
        return jiedian.responses ?? [];
      },
      actions(jiedian) {
        return shujuCunchu.quDongzuoIds(jiedian)
          .map((dongzuoId) => shujuCunchu.dongzuoAnId.get(dongzuoId))
          .filter(Boolean);
      },
      actionIds(jiedian) {
        return shujuCunchu.quDongzuoIds(jiedian);
      }
    }
  };
}
