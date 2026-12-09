// Editorial inventories are browser-facing, not a general source-code catalogue.
// Never extract backend or explicitly server-only/authentication modules.
export function isEditorialSource(file) {
  return file.startsWith('src/') && /\.(jsx?|tsx?)$/.test(file)
    && !/(?:^|\/)(?:server|api|auth|authentication)(?:[/.]|$)/i.test(file)
    && !/\.(?:server|test|spec)\.|vite-env/.test(file);
}
