import { qidongFuwuqi } from './server.js';

const duankou = Number(process.env.PORT ?? 4000);
const dizhi = await qidongFuwuqi({ duankou });

console.log(`GraphQL API ready at ${dizhi}`);
