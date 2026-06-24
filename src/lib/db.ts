import { getCloudflareContext } from '@opennextjs/cloudflare';

type ParksEnv = {
  PARKS_DB: D1Database;
};

function getCloudflareEnv(): ParksEnv {
  return getCloudflareContext().env as ParksEnv;
}

export function getParksDB(): D1Database {
  return getCloudflareEnv().PARKS_DB;
}
