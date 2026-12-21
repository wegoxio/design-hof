import { HomeScreen } from "@/screens/home/home-screen";
import {
  getHomeCatalogueNavigation,
} from "@/services/cataloguer/catalog";
import { CataloguerRequestError } from "@/services/cataloguer/client";
import { featuredProducts } from "@/screens/home/content/featured-products";

export const dynamic = "force-dynamic";

export default async function Home() {
  let navigation = { rooms: [], categories: [] } as Awaited<
    ReturnType<typeof getHomeCatalogueNavigation>
  >;
  let catalogueUnavailable = false;
  try {
    navigation = await getHomeCatalogueNavigation();
  } catch (error) {
    if (!(error instanceof CataloguerRequestError)) throw error;
    catalogueUnavailable = true;
    console.error("Cataloguer unavailable while loading the home page", error);
  }
  return (
    <HomeScreen
      catalogueCategories={navigation.categories}
      catalogueRooms={navigation.rooms}
      catalogueFeatured={featuredProducts}
      catalogueUnavailable={catalogueUnavailable}
    />
  );
}
