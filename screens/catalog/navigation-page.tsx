import { notFound } from 'next/navigation';
import { CatalogScreen } from '@/screens/catalog/catalog-screen';
import { getStoreNavigation, CatalogRequestError } from '@/services/catalog/bridge';
import { getCatalogCategories, getCatalogProductPage } from '@/services/cataloguer/catalog';
import { catalogCopy, catalogCopyForCollection } from '@/screens/catalog/content/catalog-copy';
import type { CatalogSort, CatalogVariant } from '@/screens/catalog/types/catalog';
export type SectionQuery = Record<string,string|string[]|undefined>;
export async function NavigationPage({section,query}:{section:string;query:SectionQuery}) {
 const variant:CatalogVariant=section==='mobiliario-h1'?'h1':section==='mobiliario'?'general':section==='coleccion'?'collection':'merchandising';
 const sort:CatalogSort=query.orden==='price-asc'||query.orden==='price-desc'?query.orden:'featured';
 let categories:Awaited<ReturnType<typeof getCatalogCategories>>=[];
 let result:Awaited<ReturnType<typeof getCatalogProductPage>>={items:[],total:0,page:1,totalPages:0};
 let unavailable=false,categoryId='todas',title='Catálogo',missing=false;
 try {
  const entry=(await getStoreNavigation()).find(e=>e.slug===section);
  if(!entry) missing=true;
  else {
   title=entry.name;
   categories=await getCatalogCategories(variant==='merchandising'?'collection':variant,section);
   // Older category links used a friendly group key without the imported suffix.
   const requested=typeof query.categoria==='string'?query.categoria:'';
   categoryId=categories.find(c=>c.id===requested||c.id.replace(/-[a-f0-9]{8}$/,'')===requested)?.id??'todas';
   result=await getCatalogProductPage(variant,{page:1,limit:16,group:categoryId==='todas'?undefined:categoryId,categorySlug:section,sort});
  }
 } catch(error) {
  if(error instanceof CatalogRequestError && error.status===404) missing=true;
  else {unavailable=true;console.error('No se pudo cargar la sección de catálogo',error instanceof Error?error.message:'Error');}
 }
 if(missing) notFound();
 const copy=section==='mobiliario-h1'?catalogCopy.h1:catalogCopyForCollection(section==='coleccion'?'collection':section==='special-prices'?'mobiliario-special-prices':section);
 return <CatalogScreen copy={{...copy,title}} categories={categories} products={result.items} state={{categoryId,categorySlug:section,filter:'all',sort,page:result.page,total:result.total,totalPages:result.totalPages}} variant={variant} unavailable={unavailable}/>;
}
