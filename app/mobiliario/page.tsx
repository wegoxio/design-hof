import { redirect } from 'next/navigation';
import { NavigationPage, type SectionQuery } from '@/screens/catalog/navigation-page';
export const dynamic='force-dynamic';
export default async function Page({searchParams}:{searchParams:Promise<SectionQuery>}) {
 const query=await searchParams;
 const aliases:Record<string,string>={collection:'coleccion','new-in':'new-in','coming-soon':'new-in','mobiliario-special-prices':'special-prices'};
 const target=typeof query.coleccion==='string'?aliases[query.coleccion]:undefined;
 if(target){const params=new URLSearchParams();for(const key of ['categoria','orden'])if(typeof query[key]==='string')params.set(key,query[key]);redirect('/'+target+(params.size?'?'+params:''));}
 return <NavigationPage section="mobiliario" query={query}/>;
}
