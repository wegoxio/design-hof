import { NavigationPage, type SectionQuery } from '@/screens/catalog/navigation-page';
export const dynamic='force-dynamic';
export default async function Page({params,searchParams}:{params:Promise<{section:string}>;searchParams:Promise<SectionQuery>}) {
 return <NavigationPage section={(await params).section} query={await searchParams}/>;
}
