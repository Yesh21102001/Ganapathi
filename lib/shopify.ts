import "server-only";
import type {
  ShopifyCollection,
  ShopifyPage,
  ShopifyProduct,
} from "@/types/shopify";
import { categoryTree, uniforms, type CategoryNode } from "@/lib/site";

const API_VERSION = "2026-01";

async function shopifyFetch<T>(
  query: string,
  variables: Record<string, unknown> = {}
): Promise<T> {
  // Read at call time so a changed .env.local is picked up without surprises.
  const domain = process.env.SHOPIFY_STORE_DOMAIN;
  const token = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;
  if (!domain || !token) {
    throw new Error(
      "Shopify credentials are missing: set SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_ACCESS_TOKEN in .env.local"
    );
  }

  const response = await fetch(`https://${domain}/api/${API_VERSION}/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": token,
    },
    body: JSON.stringify({ query, variables }),
    next: { revalidate: 60 },
  });

  if (!response.ok) {
    throw new Error(`Shopify request failed with HTTP ${response.status}`);
  }

  const result = (await response.json()) as {
    data?: T;
    errors?: { message: string }[];
  };
  if (result.errors?.length) {
    throw new Error(result.errors.map((e) => e.message).join(", "));
  }
  if (!result.data) throw new Error("Shopify returned no data");
  return result.data;
}

/** Run a Shopify call; on failure log it and return the fallback so one bad call doesn't take the page down. */
export async function safe<T>(promise: Promise<T>, fallback: T): Promise<T> {
  try {
    return await promise;
  } catch (error) {
    console.error("[shopify]", error instanceof Error ? error.message : error);
    return fallback;
  }
}

const productFields = `
  id
  handle
  title
  description
  productType
  vendor
  tags
  availableForSale
  options { name values }
  featuredImage { url altText }
  images(first: 10) { nodes { url altText } }
  priceRange { minVariantPrice { amount currencyCode } }
  compareAtPriceRange { minVariantPrice { amount currencyCode } }
`;

const collectionFields = `
  id
  handle
  title
  description
  image { url altText }
`;

// ---------------------------------------------------------------------------
// Store scope: this site sells only Women, Uniforms and Home Essentials.
// Products outside those departments (Men, Kids...) are hidden everywhere, and so are their pages.
// ---------------------------------------------------------------------------

const WOMEN = "women";
const HOME = "home-essentials";

const descendants = (node: CategoryNode | undefined): string[] =>
  node ? [node.handle, ...(node.children ?? []).flatMap((c) => descendants(c))] : [];

/** Every collection handle found anywhere under the given Shopify menu items. */
function menuHandles(items: ShopifyMenuItem[]): string[] {
  return items.flatMap((i) => {
    const h = i.url.match(/\/collections\/([^/?#]+)/)?.[1];
    return [...(h ? [h] : []), ...menuHandles(i.items)];
  });
}

type Scope = { productIds: Set<string>; handles: Set<string> };

/**
 * Which products and collections belong on the site. Collections added under Uniforms, Women or
 * Home Essentials in the Shopify main menu are included automatically.
 */
async function getScope(): Promise<Scope> {
  const menu = await safe(getMenu(), []);
  const under = (pattern: RegExp) => menuHandles(menu.filter((m) => pattern.test(m.title)));

  // A product is shown if it is in any of these collections.
  const roots = [...new Set([WOMEN, HOME, ...uniforms.map((u) => u.handle), ...under(/uniform/i)])];

  // Every collection that counts as inside the site (decides whether a collection page exists).
  const handles = new Set([
    ...roots,
    ...descendants(categoryTree.find((n) => n.handle === WOMEN)),
    ...descendants(categoryTree.find((n) => n.handle === HOME)),
    ...under(/^women/i),
    ...under(/home\s*essentials/i),
  ]);

  const query = `{ ${roots
    .map((h, i) => `c${i}: collection(handle: ${JSON.stringify(h)}) { products(first: 250) { nodes { id } } }`)
    .join(" ")} }`;
  const data = await shopifyFetch<Record<string, { products: { nodes: { id: string }[] } } | null>>(query);
  const productIds = new Set(Object.values(data).flatMap((c) => c?.products.nodes.map((p) => p.id) ?? []));
  return { productIds, handles };
}

export type ProductSort = "CREATED_AT" | "BEST_SELLING" | "TITLE" | "PRICE";

export async function getProducts(
  first = 24,
  sortKey: ProductSort = "CREATED_AT",
  reverse = sortKey === "CREATED_AT"
) {
  // Fetch a full page, then keep only products inside the site's departments.
  const [data, scope] = await Promise.all([
    shopifyFetch<{ products: { nodes: ShopifyProduct[] } }>(
      `query Products($first: Int!, $sortKey: ProductSortKeys!, $reverse: Boolean!) {
        products(first: $first, sortKey: $sortKey, reverse: $reverse) {
          nodes { ${productFields} }
        }
      }`,
      { first: 250, sortKey, reverse }
    ),
    getScope(),
  ]);
  return data.products.nodes.filter((p) => scope.productIds.has(p.id)).slice(0, first);
}

export async function getCollections() {
  const data = await shopifyFetch<{ collections: { nodes: ShopifyCollection[] } }>(
    `query Collections { collections(first: 250) { nodes { ${collectionFields} } } }`
  );
  return data.collections.nodes;
}

export type ShopifyMenuItem = { title: string; url: string; items: ShopifyMenuItem[] };

/** A navigation menu from Shopify admin (Online Store > Navigation), up to three levels deep. */
export async function getMenu(handle = "main-menu"): Promise<ShopifyMenuItem[]> {
  const leaf = "title url";
  const data = await shopifyFetch<{ menu: { items: ShopifyMenuItem[] } | null }>(
    `query Menu($handle: String!) { menu(handle: $handle) { items { ${leaf} items { ${leaf} items { ${leaf} } } } } }`,
    { handle }
  );
  const fill = (items: Partial<ShopifyMenuItem>[] | undefined): ShopifyMenuItem[] =>
    (items ?? []).map((i) => ({ title: i.title ?? "", url: i.url ?? "", items: fill(i.items) }));
  return fill(data.menu?.items);
}

/** Collections plus the first product's image, so category cards can show a picture even when the collection has none. */
export async function getCollectionPreviews() {
  const data = await shopifyFetch<{
    collections: {
      nodes: (ShopifyCollection & { products: { nodes: { featuredImage: { url: string } | null }[] } })[];
    };
  }>(
    `query CollectionPreviews { collections(first: 250) { nodes { ${collectionFields} products(first: 1) { nodes { featuredImage { url } } } } } }`
  );
  return data.collections.nodes;
}

export async function getProductByHandle(handle: string) {
  const data = await shopifyFetch<{ product: ShopifyProduct | null }>(
    `query Product($handle: String!) {
      product(handle: $handle) {
        ${productFields}
        descriptionHtml
        variants(first: 100) {
          nodes {
            id
            title
            availableForSale
            price { amount currencyCode }
            compareAtPrice { amount currencyCode }
          }
        }
      }
    }`,
    { handle }
  );
  if (!data.product) return null;
  const scope = await getScope();
  return scope.productIds.has(data.product.id) ? data.product : null;
}

export async function getCollectionByHandle(handle: string) {
  const data = await shopifyFetch<{
    collection: (ShopifyCollection & { products: { nodes: ShopifyProduct[] } }) | null;
  }>(
    `query Collection($handle: String!) {
      collection(handle: $handle) {
        ${collectionFields}
        products(first: 100) { nodes { ${productFields} } }
      }
    }`,
    { handle }
  );
  if (!data.collection) return null;
  const scope = await getScope();
  const products = { nodes: data.collection.products.nodes.filter((p) => scope.productIds.has(p.id)) };
  // Collections outside the site's departments (Men, Kids...) do not exist here. Cross-cutting ones
  // like New Arrivals stay, showing only in-scope products.
  if (products.nodes.length === 0 && !scope.handles.has(handle)) return null;
  return { ...data.collection, products };
}

export async function getPage(handle: string) {
  const data = await shopifyFetch<{ page: ShopifyPage | null }>(
    `query Page($handle: String!) { page(handle: $handle) { handle title body } }`,
    { handle }
  );
  return data.page;
}

export async function getPolicies() {
  const data = await shopifyFetch<{
    shop: Record<"privacyPolicy" | "shippingPolicy" | "refundPolicy" | "termsOfService", ShopifyPage | null>;
  }>(`query Policies {
    shop {
      privacyPolicy { handle title body }
      shippingPolicy { handle title body }
      refundPolicy { handle title body }
      termsOfService { handle title body }
    }
  }`);
  return Object.values(data.shop).filter((p): p is ShopifyPage => Boolean(p));
}
