import { GraphQLError, Kind } from 'graphql';

function jiexiJsonZimianliang(yufaShu) {
  switch (yufaShu.kind) {
    case Kind.STRING:
    case Kind.BOOLEAN:
      return yufaShu.value;
    case Kind.INT:
      return Number.parseInt(yufaShu.value, 10);
    case Kind.FLOAT:
      return Number.parseFloat(yufaShu.value);
    case Kind.NULL:
      return null;
    case Kind.LIST:
      return yufaShu.values.map(jiexiJsonZimianliang);
    case Kind.OBJECT:
      return Object.fromEntries(
        yufaShu.fields.map((ziduan) => [ziduan.name.value, jiexiJsonZimianliang(ziduan.value)])
      );
    default:
      return undefined;
  }
}

export const jsonBiaoliang = {
  serialize(zhi) {
    return zhi;
  },
  parseValue(zhi) {
    return zhi;
  },
  parseLiteral: jiexiJsonZimianliang
};

export const longBiaoliang = {
  serialize(zhi) {
    if (zhi === null || zhi === undefined) {
      return null;
    }

    const shuzi = Number(zhi);
    if (!Number.isFinite(shuzi)) {
      throw new GraphQLError('Long cannot represent a non-numeric value');
    }
    return shuzi;
  },
  parseValue(zhi) {
    const shuzi = Number(zhi);
    if (!Number.isInteger(shuzi)) {
      throw new GraphQLError('Long cannot represent a non-integer value');
    }
    return shuzi;
  },
  parseLiteral(yufaShu) {
    if (yufaShu.kind !== Kind.INT) {
      throw new GraphQLError('Long can only parse integer literals');
    }
    return Number.parseInt(yufaShu.value, 10);
  }
};
