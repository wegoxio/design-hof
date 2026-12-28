import { NavigationPage, type SectionQuery } from '@/screens/catalog/navigation-page';
export const dynamic='force-dynamic';
export default async function Page({searchParams}:{searchParams:Promise<SectionQuery>}) {
 return <NavigationPage section="special-prices" query={await searchParams}/>;
}