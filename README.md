# 后端 GraphQL 测试

这是照题目要求写的一个小 GraphQL 接口，服务端用 Apollo Server 起的，数据就直接读 `data/` 目录下的 JSON 文件，没再另外接数据库。

对外目前只开了题目要求的这一个 query：

```graphql
node(nodeId: ID): NodeObject
```

接口需要带 Bearer token 才能访问。

## 怎么跑起来

Node 版本需要 20 或以上。

```bash
npm install
npm start
```

默认跑在 `http://localhost:4000/`，默认 token 是 `coding-test-token`（请求头就是 `Authorization: Bearer coding-test-token`）。想换成自己的 token 的话，启动前把环境变量 `API_TOKEN` 设一下就好。

请求示例：

```bash
curl http://localhost:4000/ \
  -H "content-type: application/json" \
  -H "authorization: Bearer coding-test-token" \
  --data "{\"query\":\"query { node { _id name root responseIds responses { name } } }\"}"
```

## 测试

```bash
npm test
```

## 说明

- 不传 `nodeId` 的话，返回的是数据里的 root 节点。
- `nodeId` 既可以传节点的 `_id`，也可以传 `compositeId`，两种都认。
- 原始数据里这个字段叫 `postActions`，题目给的 schema 里只有 `actions`，所以这边把它映射成了 `actions` 和 `actionIds` 两个字段。

有什么没写清楚的地方，随时问我。
