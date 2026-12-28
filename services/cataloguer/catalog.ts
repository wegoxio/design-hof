import { catalogEnabled, getStoreNavigation, getSectionProducts, sectionPath } from "@/services/catalog/bridge";
import "server-only";
import type { CatalogCategory, CatalogProduct, CatalogVariant, ProductDetail } from "@/screens/catalog/types/catalog";
import type { ProductCategory, RoomCategory } from "@/screens/home/types/category";
import { cataloguerFetch } from "./client";
import { relatedToCatalogProduct, toCatalogProduct, toProductDetail } from "./adapters";
import type { CataloguerCategory, CataloguerGroup, CataloguerGroupList, CataloguerPage, CataloguerProduct, HeaderMerchandisingLink } from "./types";

function channelFor(variant: CatalogVariant) {
  if (variant === "h1") return process.env.CATALOGUER_H1_CHANNEL || "mobiliario-h1";
  if (variant === "merchandising") return process.env.CATALOGUER_MERCHANDISING_CHANNEL || "merchandising";
  // Collection is the complete store catalogue. Omitting the channel keeps
  // both ordinary and H1 products, irrespective of their current stock.
  if (variant === "collection") return undefined;
  return process.env.CATALOGUER_GENERAL_CHANNEL || "mobiliario";
}

export type CatalogProductPageOptions = {
  page: number;
  limit: number;
  group?: string;
  categorySlug?: string;
  filter?: 'stock' | 'special';
  sort?: 'featured' | 'price-asc' | 'price-desc';
};

export async function getCatalogProductPage(variant: CatalogVariant, options: CatalogProductPageOptions) {
  const sort = options.sort ?? 'featured';
  if(catalogEnabled()) {
    const section = options.categorySlug === 'collection' ? 'coleccion' : options.categorySlug === 'mobiliario-special-prices' ? 'special-prices' : options.categorySlug ?? (variant === 'h1' ? 'mobiliario-h1' : variant === 'collection' ? 'coleccion' : 'mobiliario');
    const entry=(await getStoreNavigation()).find(e=>e.slug===section);
    if(!entry) throw new Error('Sección de catálogo no disponible.');
    const selected=options.group ? entry.filters.find(f=>f.id===options.group||f.slug===options.group) : undefined;
    if(options.group&&!selected) return {items:[],total:0,page:1,totalPages:0};
    const response=await getSectionProducts(section,{page:options.page,limit:options.limit,filterCategoryId:selected?.id,sortBy:sort==='featured'?'displayOrder':'price',sortOrder:sort==='price-desc'?'DESC':'ASC'});
    return {items:response.items.map(toCatalogProduct),total:response.total,page:response.page,totalPages:response.totalPages};
  }
  const isInventoryChannel = variant === 'general' || variant === 'h1';
  // Keep the legacy `filtro=special` URL working, but make its meaning match
  // the storefront badge: explicit membership in the merchandising category.
  // A sale price by itself must never classify a product as SPECIAL PRICE.
  const categorySlug = options.categorySlug ?? (options.filter === 'special' ? 'mobiliario-special-prices' : undefined);
  const productQuery = {
    channel: channelFor(variant),
    group: options.group,
    categorySlug,
    // Mobiliario is available inventory, not the archive. Collection is the
    // complete published catalogue and deliberately receives neither filter.
    // The two furniture storefronts mean physical stock, not merely
    // "sellable": untracked products belong in Collection but must not leak
    // into Mobiliario or Mobiliario H1.
    hasStock: isInventoryChannel ? true : undefined,
    inStock: !isInventoryChannel && options.filter === 'stock' ? true : undefined,
    // Catalogue ranking belongs to one configured channel. Collection spans
    // every channel, so its stable default is the publication chronology.
    sortBy: sort === 'featured' ? (variant === 'collection' ? 'createdAt' : 'catalogue') : 'price',
    sortDirection: sort === 'price-desc' ? 'desc' : 'asc',
  } as const;
  let response = await cataloguerFetch<CataloguerPage<CataloguerProduct>>('products', {
    page: options.page,
    limit: options.limit,
    ...productQuery,
  });
  if (response.totalPages > 0 && response.page > response.totalPages) {
    response = await cataloguerFetch<CataloguerPage<CataloguerProduct>>('products', {
      page: response.totalPages,
      limit: options.limit,
      ...productQuery,
    });
  }
  return {
    items: response.items.map(toCatalogProduct),
    total: response.total,
    page: response.page,
    totalPages: response.totalPages,
  };
}

/**
 * Header merchandising is controlled by category publication in Cataloguer.
 * Merely creating a category is not enough: it must be visible in the neutral
 * merchandising channel. That channel is a storefront placement, not product
 * ownership, so NEW IN may contain both general and H1 products. NEW IN wins
 * defensively if both seasonal categories are accidentally published at once.
 */
export async function getHeaderMerchandisingLinks(): Promise<HeaderMerchandisingLink[]> {
  if(catalogEnabled()) return (await getStoreNavigation()).filter(e=>e.slug==='new-in'||e.slug==='special-prices').map(e=>({kind:e.slug==='new-in'?'new' as const:'special' as const,label:e.name,href:sectionPath(e.slug)}));
  const response = await cataloguerFetch<CataloguerPage<CataloguerCategory>>("categories", {
    page: 1,
    limit: 100,
    channel: channelFor("merchandising"),
    sortBy: "sortOrder",
    sortDirection: "asc",
  });
  const bySlug = new Map(response.items.map((category) => [category.slug, category]));
  const seasonal = bySlug.get("new-in") ?? bySlug.get("coming-soon");
  const links: HeaderMerchandisingLink[] = [];
  if (seasonal) {
    links.push({
      kind: seasonal.slug === "new-in" ? "new" : "coming",
      label: seasonal.publicLabel || seasonal.name,
      href: `/mobiliario?coleccion=${encodeURIComponent(seasonal.slug)}`,
    });
  }
  const special = bySlug.get("mobiliario-special-prices");
  if (special) {
    links.push({
      kind: "special",
      label: special.publicLabel || special.name,
        href: "/special-prices",
    });
  }
  return links;
}

export async function getCatalogCategories(variant: Exclude<CatalogVariant, "merchandising">, section?: string): Promise<CatalogCategory[]> {
  if(catalogEnabled()) {
    const entry=(await getStoreNavigation()).find(e=>e.slug===(section??(variant==="h1"?"mobiliario-h1":variant==="collection"?"coleccion":"mobiliario")));
    return entry?.filters.map(f=>({id:f.slug,name:f.name,productCount:f.productCount,imageUrl:f.imageUrl?new URL(f.imageUrl,process.env.CATALOG_API_URL).toString():"",href:sectionPath(entry.slug)+"?categoria="+encodeURIComponent(f.slug),roomIds:[],matchIds:[f.slug]}))??[];
  }
  const groups = await getGroups(variant, "NAVIGATION", "CATALOG");
  const uniqueGroups = variant === "collection"
    ? Array.from(groups.reduce((byKey, group) => {
        const current = byKey.get(group.key);
        byKey.set(group.key, current ? {
          ...current,
          productCount: current.productCount + group.productCount,
          categorySlugs: Array.from(new Set([...current.categorySlugs, ...group.categorySlugs])),
        } : group);
        return byKey;
      }, new Map<string, CataloguerGroup>()).values())
    : groups;
  return uniqueGroups.filter((group) => group.productCount > 0).map((group) => ({
    id: group.key,
    name: group.name,
    imageUrl: group.imageUrl || "/catalog/products/product-placeholder.svg",
    href: `/${variant === "h1" ? "mobiliario-h1" : "mobiliario"}?categoria=${group.key}`,
    roomIds: [],
    matchIds: group.categorySlugs,
  }));
}

async function getGroups(variant: CatalogVariant, purpose: CataloguerGroup["purpose"], placement: string) {
  const response = await cataloguerFetch<CataloguerGroupList>("groups", {
    channel: channelFor(variant), purpose, placement,
  });
  return response.items;
}

export async function getHomeCatalogueNavigation(): Promise<{ rooms: RoomCategory[]; categories: ProductCategory[] }> {
  if(catalogEnabled()) {
    const categories=await getCatalogCategories('general');
    return {rooms:[{id:'todas',label:'Todas'}],categories:categories.map(c=>({id:c.id,name:c.name,imageUrl:c.imageUrl,href:c.href,roomIds:[]}))};
  }
  const [navigation, filters] = await Promise.all([
    getGroups("general", "NAVIGATION", "HOME"),
    getGroups("general", "FILTER", "HOME"),
  ]);
  const rooms: RoomCategory[] = [
    { id: "todas", label: "Todas" },
    ...filters.map((group) => ({ id: group.key, label: group.name })),
  ];
  const categories = navigation.filter((group) => group.productCount > 0).map((group) => {
    const categoryIds = new Set(group.categoryIds);
    return {
      id: group.key,
      name: group.name,
      imageUrl: group.imageUrl || "/catalog/products/product-placeholder.svg",
      href: `/mobiliario?categoria=${group.key}`,
      roomIds: filters.filter((filter) => filter.categoryIds.some((id) => categoryIds.has(id))).map((filter) => filter.key),
    };
  });
  return { rooms, categories };
}

export async function getCatalogProductDetail(slug: string, variant: CatalogVariant): Promise<{ product: ProductDetail; related: CatalogProduct[] } | null> {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null;
  try {
    const response = await cataloguerFetch<{ data: CataloguerProduct }>(`products/${encodeURIComponent(slug)}`, {
      channel: channelFor(variant),
    });
    return {
      product: toProductDetail(response.data),
      // Related DTOs do not expose their catalogue/category membership yet.
      // In a cross-catalogue collection we therefore cannot build a truthful
      // detail URL for them; hiding the strip is safer than linking to a
      // channel where the related product may not be published.
      related: variant === "merchandising" || variant === "collection" ? [] : response.data.relatedProducts.slice(0, 5).map(relatedToCatalogProduct),
    };
  } catch (error) {
    if (error instanceof Error && "status" in error && (error as { status?: number }).status === 404) return null;
    throw error;
  }
}

export async function getCatalogProductDetailResolved(
  slug: string,
  preferredVariant: CatalogVariant,
): Promise<{ product: ProductDetail; related: CatalogProduct[]; variant: CatalogVariant } | null> {
  const variants = Array.from(
    new Set<CatalogVariant>([preferredVariant, "general", "h1", "merchandising", "collection"]),
  );

  for (const variant of variants) {
    const result = await getCatalogProductDetail(slug, variant);
    if (result) return { ...result, variant };
  }

  return null;
}

export async function getFeaturedProducts(limit = 5): Promise<CatalogProduct[]> {
  if(catalogEnabled()) return (await getCatalogProductPage("general",{page:1,limit})).items;
  const page = await cataloguerFetch<CataloguerPage<CataloguerProduct>>("products", {
    page: 1,
    limit,
    channel: channelFor("general"),
    sortBy: "createdAt",
    sortDirection: "desc",
  });
  return page.items.map(toCatalogProduct);
}
