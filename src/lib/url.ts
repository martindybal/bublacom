/** Keep absolute paths working on GitHub project Pages and on a root domain. */
export function url(path: string) {
  return import.meta.env.BASE_URL + path.replace(/^\//, '');
}
