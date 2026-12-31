/** Repository (public or private) that holds the law PDFs and their catalog. */
export const LAWS_REPO = 'dlugyi/lawpdf';
export const CATALOG_PATH = 'content/catalog.json';
// HEAD follows whatever the repository's default branch is.
export const CATALOG_URL = `https://raw.githubusercontent.com/${LAWS_REPO}/HEAD/${CATALOG_PATH}`;
/** Used when a token is saved, which a private repository requires. */
export const CATALOG_API_URL = `https://api.github.com/repos/${LAWS_REPO}/contents/${CATALOG_PATH}`;
