import "server-only";
import { cache } from "react";
import type { CataloguerCategory, CataloguerGroup, CataloguerImage, CataloguerProduct } from "@/services/cataloguer/types";
type Query = Record<string, string | number | boolean | undefined>;
type Page<T> = { items: T[]; meta: { total: number; page: number; limit: number; totalPages: number; hasNextPage: boolean } };
type Category = { id: string; name: string; slug: string; description?: string; imageUrl: string | null; sortOrder: number; productCount?: number; metadata?: Record<string, string> | null };
type Collection = { id:string;name:string;slug:string;channel:string;purpose:string;placements:string[];categoryIds:string[];imageUrl:string|null;sortOrder:number;productCount:number };
type Product = { id: string; name: string; slug: string; sku: string | null; description?: string; price: number; compareAtPrice: number | null; trackInventory: boolean; stockQuantity: number | null; metadata?: Record<string, string> | null; images: { imageUrl: string; altText?: string; isPrimary: boolean; sortOrder: number }[]; categories: (Pick<Category,"id"|"name"|"slug"> & {isPrimary:boolean})[] };
export class CatalogRequestError extends Error { constructor(readonly status: number) { super("Catalog respondió " + status); } }
export const catalogEnabled = () => Boolean(process.env.CATALOG_API_URL && process.env.CATALOG_API_KEY);
const absolute = (value: string | null | undefined) => value ? new URL(value, process.env.CATALOG_API_URL).toString() : null;
// These aliases belong to this storefront's existing URLs; Catalog keeps the original categories.
const categoryAlias: Record<string,string> = { "mobiliario-special-prices": "special-prices", "new-in": "new-in" };
const canonical = (slug: string) => categoryAlias[slug] ?? slug;
const normalized = (name:string) => name.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
async function request<T>(path: string, query: Query = {}): Promise<T> {
  const base = process.env.CATALOG_INTERNAL_URL ?? process.env.CATALOG_API_URL, key = process.env.CATALOG_API_KEY;
  if (!base || !key) throw new Error("Falta configurar Catalog.");
  const url = new URL(base.replace(/\/$/,"") + "/public/catalog/" + path);
  for (const [name,value] of Object.entries(query)) if (value !== undefined) url.searchParams.set(name,String(value));
  const headers: Record<string,string> = { "X-Api-Key": key, Accept: "application/json" };
  if (process.env.CATALOG_TENANT_HOST) headers["X-Catalog-Host"] = process.env.CATALOG_TENANT_HOST;
  const response = await fetch(url,{headers,cache:"no-store",signal:AbortSignal.timeout(10000)});
  if (!response.ok) throw new CatalogRequestError(response.status);
  return ((await response.json()) as {data:T}).data;
}
const allCategories = cache(async () => {
  const items:Category[]=[]; let page=1;
  for (;;) {
    const response=await request<Page<Category>>("categories",{page,limit:100});
    items.push(...response.items);
    if(!response.meta.hasNextPage) return items;
    if(++page>100) throw new Error("Demasiadas categorías para la navegación.");
  }
});
const allCollections = cache(async () => {
  const items:Collection[]=[];let page=1;
  for(;;){const result=await request<Page<Collection>>("collections",{page,limit:100});items.push(...result.items);if(!result.meta.hasNextPage)return items;if(++page>100)throw new Error("Demasiadas colecciones.");}
});
const groupKey=(item:Collection)=>item.slug.startsWith(item.channel+"-")?item.slug.slice(item.channel.length+1):item.slug;
function category(item: Pick<Category,"id"|"name"|"slug"> & Partial<Category>): CataloguerCategory {
  return {id:item.id,name:item.name,slug:Object.entries(categoryAlias).find(([,slug])=>slug===normalized(item.name))?.[0]??item.slug,description:item.description,
    publicLabel:item.name,imageUrl:absolute(item.imageUrl),sortOrder:item.sortOrder??0,showInNavigation:true,kind:null,ancestors:[],locale:"es",productCount:item.productCount??0};
}
function product(item:Product):CataloguerProduct {
  const images:CataloguerImage[]=item.images.map(image=>({url:absolute(image.imageUrl)!,altText:image.altText,isPrimary:image.isPrimary,sortOrder:image.sortOrder,displayMode:"CONTAIN"}));
  const regular=item.compareAtPrice??item.price;
  return {id:item.id,name:item.name,slug:item.slug,manufacturerCode:"",description:item.description,
    price:regular,salePrice:item.compareAtPrice!==null?item.price:null,trackInventory:item.trackInventory,stockQuantity:item.stockQuantity??0,availableQuantity:item.stockQuantity??0,
    category:item.categories.find(value=>value.isPrimary)?category(item.categories.find(value=>value.isPrimary)!):null,
    categories:item.categories.map(category),optionLabel:null,parentId:null,purchasable:item.price>0,primaryImage:images.find(image=>image.isPrimary)??images[0]??null,
    images,relatedProducts:[],children:[],fields:Object.entries(item.metadata??{}).map(([key,value])=>({key,label:key,group:null,type:"TEXT",unit:null,value,inherited:false})),locale:"es"};
}
async function productQuery(query:Query):Promise<Query> {
  const [categories,collections]=await Promise.all([allCategories(),allCollections()]);
  const ids:string[]=[],anyIds:string[]=[];
  const channelKey=query.channel==="merchandising"?undefined:query.channel;
  if(channelKey){const channel=collections.find(c=>c.purpose==="channel"&&c.channel===channelKey);if(!channel)throw new CatalogRequestError(404);ids.push(channel.id);}
  if(query.group){const matches=collections.filter(c=>c.purpose!=="channel"&&(!channelKey||c.channel===channelKey)&&(groupKey(c)===query.group||c.slug===query.group));if(!matches.length)throw new CatalogRequestError(404);anyIds.push(...matches.map(c=>c.id));}
  const slug=query.categorySlug?canonical(String(query.categorySlug)):undefined;
  const categorySlug=slug?(categories.find(c=>c.slug===slug)?.slug??categories.find(c=>normalized(c.name)===slug)?.slug??slug):undefined;
  return {page:query.page??1,limit:query.limit??20,search:query.search,collectionIds:ids.join(",")||undefined,anyCollectionIds:anyIds.join(",")||undefined,categorySlugs:categorySlug,
    hasStock:query.hasStock,inStock:query.inStock,sortBy:query.sortBy==="catalogue"?"name":query.sortBy??"createdAt",
    sortOrder:query.sortDirection==="asc"?"ASC":"DESC"};
}
export async function catalogBridge<T>(path:string,query:Query={}):Promise<T> {
  if(path==="products") {
    const response=await request<Page<Product>>("products",await productQuery(query));
    return {items:response.items.map(product),...response.meta} as T;
  }
  if(path.startsWith("products/")) {
    const slug=decodeURIComponent(path.slice("products/".length));
    const response=await request<Page<Product>>("products",{slug,page:1,limit:1});
    if(!response.items[0]) throw new CatalogRequestError(404);
    return {data:product(response.items[0])} as T;
  }
  if(path==="categories") {
    const categories=await allCategories();
    const page=Number(query.page??1),limit=Number(query.limit??100);
    return {items:categories.slice((page-1)*limit,page*limit).map(category),total:categories.length,page,limit,totalPages:Math.ceil(categories.length/limit)} as T;
  }
  if(path==="groups") {
    const [categories,collections]=await Promise.all([allCategories(),allCollections()]);
    const purpose=query.purpose==="FILTER"?"filter":"navigation";
    const items:CataloguerGroup[]=collections.filter(item=>item.purpose===purpose&&(!query.channel||item.channel===query.channel)&&(!query.placement||item.placements.includes(String(query.placement).toLowerCase()))).map(item=>({
      id:item.id,key:groupKey(item),name:item.name,description:null,purpose:purpose.toUpperCase() as "FILTER"|"NAVIGATION",placements:item.placements.map(p=>p.toUpperCase()),
      sortOrder:item.sortOrder,channelKey:item.channel,imageUrl:absolute(item.imageUrl),categoryIds:item.categoryIds,categorySlugs:categories.filter(c=>item.categoryIds.includes(c.id)).map(c=>c.slug),productCount:item.productCount,
    }));
    return {items} as T;
  }
  throw new CatalogRequestError(404);
}

export type NavigationEntry = { id:string; name:string; slug:string; stockOnly:boolean; productCount:number; filters:{id:string;name:string;slug:string;productCount:number;imageUrl:string|null}[] };
export const getStoreNavigation = cache(async ():Promise<NavigationEntry[]> => (await request<{items:NavigationEntry[]}>("navigation")).items);
export const sectionPath = (slug:string) => ["coleccion","mobiliario","mobiliario-h1","new-in","special-prices"].includes(slug) ? "/"+slug : "/catalogo/"+encodeURIComponent(slug);
export async function getSectionProducts(section:string, query:Query) {
 const response=await request<Page<Product>>("navigation/"+encodeURIComponent(section)+"/products",query);
 return {items:response.items.map(product),...response.meta};
}
