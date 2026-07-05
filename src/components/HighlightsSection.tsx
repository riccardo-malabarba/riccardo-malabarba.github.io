import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Carousel, CarouselApi, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { ExternalLink, Linkedin, Mic, Sparkles, Trophy, type LucideIcon } from "lucide-react";

const RADIO24_EPISODE =
  "eyJpIjoiaHR0cHM6Ly9pMi5yZXMuMjRvLml0L3JhZGlvMjQvYXNzZXRzL2ltZy9SYWRpbzI0L19JbW1hZ2luaS8yMDI1LzA3LzAzMDcyNS1hbmFsaXNpLWRhdGktYWxnb3JpdG1pLmpwZz9yPTU3NngzNjAmZmlsdGVyPWFwcCIsInMiOiJodHRwczovL3BvZGNhc3QtcmFkaW8yNC5pbHNvbGUyNG9yZS5jb20vcmFkaW8yNF9hdWRpby8yMDI1LzI1MDcwNC1yYWRpby1uZXh0Lm1wMz9hd0NvbGxlY3Rpb25JZD1yYWRpby1uZXh0JmF3RXBpc29kZUlkPTI1MDcwNC1yYWRpby1uZXh0IiwidCI6IkRhdGksIGFsZ29yaXRtaSBlIG9zcGVkYWxpOiBs4oCZZWZmaWNpZW56YSBwcmVkaXR0aXZhIHNlY29uZG8gU2lyYW0gVmVvbGlhIiwicCI6IlJhZGlvIE5leHQiLCJkIjoiQWwgTmV0IFplcm8gTWlsYW4gRXhwbyBTdW1taXQgaSBtaWNyb2ZvbmkgZGkgUmFkaW8gTmV4dCBvc3BpdGFubyBSaWNjYXJkbyBNYWxhYmFyYmEgSGVhZCBvZiBEYXRhIGRpIFNpcmFtIFZlb2xpYS7CoEZpbiBkYWwgMjAxNyBs4oCZdXRpbGl0eSBoYSBhdnZpYXRvIHVuIHBlcmNvcnNvIGRpIHRyYXNmb3JtYXppb25lIGRpZ2l0YWxlIGNoZSBpbnRlZ3JhIGFsZ29yaXRtaSBkaSBtYWNoaW5lIGxlYXJuaW5nIG5laSBzaXN0ZW1pIGRpIGNvbnRyb2xsbyBkZWdsaSBpbXBpYW50aSBlbmVyZ2V0aWNpIGEgc2Vydml6aW8gZGkgb3NwZWRhbGkgZSBncmFuZGkgY29tcGxlc3NpLCBjb24gbOKAmW9iaWV0dGl2byBkaSBvdHRpbWl6emFyZSBpbiB0ZW1wbyByZWFsZSBzZXQtcG9pbnQgZSBmbHVzc2kgbXVsdGktZW5lcmdpYS5JbCBjdW9yZSBkZWxsYSBzb2x1emlvbmUgw6ggdW4gbWlkZGxld2FyZSBjaGUgYXJtb25penphIGkgZGF0aSBwcm92ZW5pZW50aSBkYSBhc3NldCBldGVyb2dlbmVpIGUgc3Blc3NvIHZldHVzdGksIGxpIGFycmljY2hpc2NlIGNvbiBwcmV2aXNpb25pIG1ldGVvIGUgbGkgY29uc2VnbmEgYSBtb2RlbGxpIHByZWRpdHRpdmkgY2FwYWNpIGRpIGFudGljaXBhcmUgbGEgZG9tYW5kYSBkZWxs4oCZZWRpZmljaW8uIExhIHJvYnVzdGV6emEgZGVnbGkgYWxnb3JpdG1pIHZpZW5lIHNhbHZhZ3VhcmRhdGEgZGEgdW4gbW9uaXRvcmFnZ2lvIGNvbnRpbnVvOiBhbGVydCBhdXRvbWF0aWNpIHNlZ25hbGFubyBkZXZpYXppb25pIGNyaXRpY2hlIGUgaW5uZXNjYW5vIGxhIHJpLXRhcmF0dXJhLCByZW5kZW5kbyBzdXBlcmZsdWUgbGUgY2hpYW1hdGUg4oCcbm9uIGZ1bnppb25hIeKAnSB0aXBpY2hlIGRlbGxlIGZhc2kgZGkgY29sbGF1ZG8uSWwgYmVuZWZpY2lvPyBJbiBtZWRpYSB1biByaXNwYXJtaW8gZW5lcmdldGljbyBkZWwgMTIgJSBzdWdsaSBpbXBpYW50aSBnacOgIGFiaWxpdGF0aSwgY29uIHB1bnRlIHBpw7kgYWx0ZSBxdWFuZG8gaWwgcGVyaW1ldHJvIGRpIGNvbnRyb2xsbyBpbmNsdWRlIGdlbmVyYXRvcmksIHJldGkgZGkgdGVsZXJpc2NhbGRhbWVudG8gZSBhcHBhcmVjY2hpYXR1cmUgZnJpZ29yaWZlcmUuUmVzdGEgcGVyw7IgaWwgbm9kbyBkZWxsYSBkYXRhIHF1YWxpdHkgaW4gY29udGVzdGkgZG92ZSBsYSBzZW5zb3Jpc3RpY2Egw6ggZnJhbW1lbnRhdGEgZGEgZGVjZW5uaSBkaSByZXRyb2ZpdDog4oCcb3NwZWRhbGkgY29uIHBpw7kgZGkgY2lucXVhbnTigJlhbm5pIGUgc2lzdGVtaSBkaXBhcnRlbWVudGFsaSBjaGUgbm9uIHNpIHBhcmxhbm/igJ0gcmljaGllZG9ubyB2ZXJpZmljaGUgZGkgY2FtcG8gZSBmb3JtYXppb25lIGRlZ2xpIG9wZXJhdG9yaSwgYWx0cmltZW50aSBpbCBjbGFzc2ljbyBnYXJiYWdlIGluIGdhcmJhZ2Ugb3V0IG1pbmEgbOKAmWVmZmljYWNpYSBkaSBxdWFsc2lhc2kgbW9kZWxsby5RdWFudG8gcHXDsiBwZXNhcmUgbGEgcXVhbGl0w6AgZGVsIGRhdG8gcXVhbmRvIGzigJllZmZpY2llbnphIHNpIGdpb2NhIHN1IHF1YWxjaGUgcHVudG8gcGVyY2VudHVhbGU/IEUsIGd1YXJkYW5kbyBhZ2xpIGVkZ2UtZGF0YS1jZW50ZXIgY2l0YXRpIG5lbGzigJlpbnRlcnZpc3RhLCBub24gw6ggZm9yc2UgYXJyaXZhdG8gaWwgbW9tZW50byBkaSBlc3RlbmRlcmUgbGEgc3Rlc3NhIGxvZ2ljYSBkaSBjb250cm9sbG8gcHJlZGl0dGl2byBhbGzigJlpbnRlcmEgZmlsaWVyYSBlbmVyZ2V0aWNhLCBkYWwgcHJvc3VtZXIgYWxsYSBnZW5lcmF6aW9uZSByaW5ub3ZhYmlsZT8iLCJsIjoiaHR0cHM6Ly93d3cucmFkaW8yNC5pbHNvbGUyNG9yZS5jb20vcHJvZ3JhbW1pL3JhZGlvLW5leHQvcHVudGF0YS90cmFzbWlzc2lvbmUtNC1sdWdsaW8tMjAyNS02NTAwLTIzNTIxNjI3NDgyNDAzNjEifQ==";

function getRadio24EmbedUrl(theme: "white" | "standard") {
  return `https://player-radio24.ilsole24ore.com/?theme=${theme}&episode=${RADIO24_EPISODE}`;
}

type HighlightLink = {
  label: string;
  href?: string;
  icon: LucideIcon;
};

type Highlight = {
  title: string;
  description: string;
  category: string;
  icon: LucideIcon;
  podcastEmbed?: boolean;
  image?: {
    src: string;
    alt: string;
  };
  imagePlaceholder?: string;
  links?: HighlightLink[];
};

const highlights: Highlight[] = [
  {
    title: "My Interview at Radio24",
    description: "Listen to my interview during the NetZero Summit 2025, where I've talked about data & AI applied in the energy efficiency sector.",
    category: "Podcast",
    icon: Mic,
    podcastEmbed: true,
    links: [
      {
        label: "LinkedIn",
        href: "https://www.linkedin.com/posts/rmalabarba_dati-algoritmi-e-ospedali-lefficienza-activity-7347917224113799168-TBWy?utm_source=share&utm_medium=member_desktop&rcm=ACoAACTn3DkBpDWJu5OONzB_p75SmFEEAMudAFo",
        icon: Linkedin,
      },
      {
        label: "Podcast Episode",
        href: "https://www.radio24.ilsole24ore.com/programmi/radio-next/puntata/trasmissione-4-luglio-2025-6500-2352162748240361",
        icon: ExternalLink,
      },
    ],
  },
  {
    title: "Awarded AI Leader Under 35",
    description: "Recognized as an AI leader under 35 by IKN, during the CAIO (Chief AI Officer) conference in Milan.",
    category: "Award",
    icon: Sparkles,
    image: {
      src: "/images/ikn-award.png",
      alt: "IKN Awards ceremony",
    },
    links: [
      {
        label: "LinkedIn",
        href: "https://www.linkedin.com/posts/caio-award-2025-ugcPost-7376279226531856386-4S0C?utm_source=share&utm_medium=member_desktop&rcm=ACoAACTn3DkBpDWJu5OONzB_p75SmFEEAMudAFo",
        icon: Linkedin,
      }
    ],
  },
  {
    title: "Awarded by Leonardo Committee",
    description: "Attributed the G.S.E. Award for Energy Efficiency Master Thesis at the presence of the President of Italy, Sergio Mattarella.",
    category: "Honor",
    icon: Trophy,
    image: {
      src: "/images/premio-leonardo.jfif",
      alt: "Leonardo Awards ceremony photo",
    },
    links: [
      {
        label: "LinkedIn",
        href: "https://www.linkedin.com/posts/rmalabarba_energy-sustainability-innovation-activity-6848312229385789440-MfzB?utm_source=share&utm_medium=member_desktop&rcm=ACoAACTn3DkBpDWJu5OONzB_p75SmFEEAMudAFo",
        icon: Linkedin,
      },
      {
        label: "Awards Cerimony",
        href: "https://www.comitatoleonardo.it/it/attivita/giornata-qualita-italia-consegna-dei-premi-leonardo-2/",
        icon: ExternalLink,
      },
    ],
  },
];

const HighlightsSection = () => {
  const [api, setApi] = useState<CarouselApi | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const radio24EmbedUrl = getRadio24EmbedUrl(mounted && resolvedTheme === "light" ? "white" : "standard");

  useEffect(() => {
    if (!api || isPaused) {
      return;
    }

    const interval = window.setInterval(() => {
      api.scrollNext();
    }, 4500);

    return () => window.clearInterval(interval);
  }, [api, isPaused]);

  return (
    <section id="highlights" className="relative py-20 bg-background overflow-hidden">
      <div className="container relative z-10 mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
            Highlights
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            A selection of my latests achievements.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          viewport={{ once: true }}
        >
          <Carousel
            setApi={setApi}
            opts={{ align: "start", loop: true }}
            className="relative max-w-6xl mx-auto"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <CarouselContent>
              {highlights.map((highlight, index) => (
                <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/3">
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.05 }}
                    viewport={{ once: true }}
                    className="h-full"
                  >
                    <Card className="group flex h-full flex-col border-border/60 bg-card/80 backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                    <CardHeader className="space-y-4">
                      <div className="flex items-center justify-between">
                        <Badge variant="secondary" className="text-xs uppercase tracking-wide">
                          {highlight.category}
                        </Badge>
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                          <highlight.icon className="h-5 w-5" />
                        </div>
                      </div>
                      <CardTitle className="text-xl leading-tight">{highlight.title}</CardTitle>
                      <CardDescription className="text-sm text-muted-foreground">
                        {highlight.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-1 flex-col gap-4">
                      {highlight.image ? (
                        <div className="overflow-hidden rounded-lg border border-border/60 bg-background">
                          <img
                            src={highlight.image.src}
                            alt={highlight.image.alt}
                            className="h-48 w-full object-cover"
                            loading="lazy"
                          />
                        </div>
                      ) : null}
                      {highlight.imagePlaceholder ? (
                        <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-border/70 bg-muted/30 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                          {highlight.imagePlaceholder}
                        </div>
                      ) : null}
                      {highlight.podcastEmbed ? (
                        <div className="flex h-[160px] items-center justify-center overflow-hidden rounded-lg bg-transparent">
                          <iframe
                            src={radio24EmbedUrl}
                            title="Radio24 podcast episode"
                            className="w-full h-[160px] border-0"
                            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                            loading="lazy"
                          />
                        </div>
                      ) : null}
                      <div className="mt-auto flex flex-wrap gap-2">
                        {highlight.links?.map((link, linkIndex) =>
                          link.href ? (
                            <Button asChild variant="outline" size="sm" className="w-fit" key={linkIndex}>
                              <a href={link.href} target="_blank" rel="noopener noreferrer">
                                <link.icon className="h-4 w-4 mr-2" />
                                {link.label}
                              </a>
                            </Button>
                          ) : (
                            <Button variant="outline" size="sm" className="w-fit" disabled key={linkIndex}>
                              <link.icon className="h-4 w-4 mr-2" />
                              {link.label}
                            </Button>
                          ),
                        )}
                      </div>
                    </CardContent>
                  </Card>
                  </motion.div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="hidden md:flex" />
            <CarouselNext className="hidden md:flex" />
          </Carousel>
          <p className="mt-4 text-center text-xs text-muted-foreground md:hidden">
            Swipe to explore highlights
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default HighlightsSection;
