import { ScrollytellingHome } from "@/components/scrollytelling/ScrollytellingHome";
import { getStorySections } from "@/content/get-story-sections";

export default async function HomePage() {
  const storySections = await getStorySections();

  return <ScrollytellingHome storySections={storySections} />;
}
