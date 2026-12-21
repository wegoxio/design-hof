import Image from "next/image";
import Link from "next/link";
import content from "./content.json";
import { ScrollReveal } from "./scroll-reveal";
import styles from "./smart-modull.module.css";

type Paragraph = { text: string; bold: boolean; link?: string };

function Paragraphs({ paragraphs }: { paragraphs: Paragraph[] }) {
  return paragraphs.map((paragraph, index) => (
    <p key={index}>
      {paragraph.link ? (
        <a href={paragraph.link} target="_blank" rel="noopener noreferrer">{paragraph.text}</a>
      ) : paragraph.bold ? <strong>{paragraph.text}</strong> : paragraph.text}
    </p>
  ));
}

function Banner({ title, subtitle, first = false, children }: {
  title: string; subtitle?: string; first?: boolean; children?: React.ReactNode;
}) {
  const Heading = first ? "h1" : "h2";
  return (
    <header className={styles.banner} data-reveal="">
      <Image src="/smart-modull/smart-modull-logo.png" alt="Smart Modull Group" width={1000} height={1000} className={styles.groupLogo} preload={first} sizes="180px" />
      <div>
        <Heading>{title}</Heading>
        {subtitle && <p><strong>{subtitle}</strong></p>}
        {children}
      </div>
    </header>
  );
}

function Photo({ src, alt, intro = false }: { src: string; alt: string; intro?: boolean }) {
  return <Image src={src} alt={alt} width={800} height={intro ? 400 : 500} sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1380px) calc((100vw - 120px) / 2), 630px" className={intro ? styles.introPhoto : styles.photo} />;
}

export function SmartModullScreen({ language }: { language: "en" | "es" }) {
  const data = content[language];
  return (
    <article lang={language} className={styles.page} aria-label="Smart Modull Group">
      <ScrollReveal className={styles.container}>
        <Banner title={data.title} first>
          <Link className={styles.languageLink} href={data.switchHref} hrefLang={language === "en" ? "es" : "en"}>
            {data.switchLabel}<span aria-hidden="true"> ›</span>
          </Link>
        </Banner>

        <section className={styles.split} data-reveal="" aria-labelledby="smart-who">
          <div className={styles.copy}><h2 id="smart-who">{data.who.title}</h2><Paragraphs paragraphs={data.who.paragraphs} /></div>
          <Photo src={data.who.image} alt={language === "en" ? "Maho sofa in a light-filled living room" : "Sofá Maho en un salón luminoso"} intro />
        </section>
        <section className={styles.split} data-reveal="" aria-labelledby="smart-how">
          <Photo src={data.how.image} alt={language === "en" ? "Oak dining table and chairs beneath geometric pendant lights" : "Comedor de madera con lámparas geométricas"} intro />
          <div className={styles.copy}><h2 id="smart-how">{data.how.title}</h2><Paragraphs paragraphs={data.how.paragraphs} /></div>
        </section>

        <section className={styles.culture} aria-labelledby="smart-culture">
          <h2 id="smart-culture" data-reveal="">{data.cultureTitle}</h2>
          <div className={styles.values}>
            {data.culture.map(value => <div key={value.title} data-reveal=""><h3>{value.title}</h3><p>{value.description}</p></div>)}
          </div>
        </section>

        <section aria-label={data.brandsTitle}>
          <Banner title={data.brandsTitle} subtitle={data.brandsDescription} />
          <div className={styles.brands}>
            {data.brands.map(brand => (
              <section key={brand.name} className={styles.brand} aria-label={brand.name} data-reveal="">
                <Photo src={brand.image} alt={`${brand.name} — ${language === "en" ? "interior design" : "diseño de interiores"}`} />
                <h3><Image src={brand.logo} alt={brand.name} width={180} height={180} sizes="120px" className={styles.brandLogo} /></h3>
                <Paragraphs paragraphs={brand.paragraphs} />
              </section>
            ))}
          </div>
        </section>

        <section aria-label={data.projects.title}>
          <Banner title={data.projects.title} subtitle={data.projects.subtitle} />
          <div className={`${styles.split} ${styles.project}`} data-reveal="">
            <Photo src={data.projects.image} alt={language === "en" ? "Design HOF residential project with sofa, shelving and artwork" : "Proyecto residencial de Design HOF con sofá, estantería y obras de arte"} intro />
            <div className={styles.copy}>
              <Paragraphs paragraphs={data.projects.paragraphs} />
              <Link href="/proyectos" className={styles.projectLink}>{data.projects.button}</Link>
            </div>
          </div>
        </section>

        <section aria-label={data.storesTitle}>
          <Banner title={data.storesTitle} />
          <div className={styles.stores}>
            {data.stores.map(store => (
              <section key={store.name} data-reveal="" aria-label={store.name}>
                <div className={styles.storeLogo}><Image src={store.logo} alt="" width={store.name === "Design HOF" ? 180 : 360} height={store.name === "Design HOF" ? 180 : 100} sizes="120px" /></div>
                <h3>{store.name}</h3>
                <Paragraphs paragraphs={store.paragraphs} />
              </section>
            ))}
          </div>
        </section>
      </ScrollReveal>
    </article>
  );
}
