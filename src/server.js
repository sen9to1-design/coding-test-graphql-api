import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { GraphQLError } from 'graphql';
import { chuangjianShujuCunchu } from './data.js';
import { chuangjianJiexiqi } from './resolvers.js';
import { leixingDingyi } from './schema.js';

const morenLingpai = 'coding-test-token';
const morenShujuCunchu = chuangjianShujuCunchu();

export function chuangjianShangxiawen(shouquan, shujuCunchu = morenShujuCunchu) {
  if (!shouquan?.startsWith('Bearer ')) {
    throw new GraphQLError('Bearer token is required', {
      extensions: {
        code: 'UNAUTHENTICATED',
        http: { status: 401 }
      }
    });
  }

  const lingpai = shouquan.slice('Bearer '.length).trim();
  if (lingpai !== (process.env.API_TOKEN ?? morenLingpai)) {
    throw new GraphQLError('Invalid bearer token', {
      extensions: {
        code: 'UNAUTHENTICATED',
        http: { status: 401 }
      }
    });
  }

  return {
    yiJianquan: true,
    shujuCunchu
  };
}

export function chuangjianFuwuqi(shujuCunchu = morenShujuCunchu) {
  return new ApolloServer({
    typeDefs: leixingDingyi,
    resolvers: chuangjianJiexiqi(shujuCunchu)
  });
}

export async function qidongFuwuqi({ duankou = 4000 } = {}) {
  const fuwuqi = chuangjianFuwuqi();
  const { url: dizhi } = await startStandaloneServer(fuwuqi, {
    listen: { port: duankou },
    context: async ({ req: qingqiu }) => chuangjianShangxiawen(qingqiu.headers.authorization)
  });

  return dizhi;
}

export { morenLingpai };
