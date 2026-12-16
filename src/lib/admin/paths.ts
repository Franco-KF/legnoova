export const ADMIN_BASE_PATH = "/ops/legnoova/7f3a9c2e";
export const ADMIN_LOGIN_PATH = `${ADMIN_BASE_PATH}/login`;

export function adminPath(path = ""): string {
  if (!path) return ADMIN_BASE_PATH;
  return `${ADMIN_BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;
}
