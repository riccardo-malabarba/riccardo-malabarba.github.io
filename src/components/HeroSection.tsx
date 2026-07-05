import { ArrowDown, Github, Mail, Linkedin, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import riccardoPhoto from "@/assets/riccardo.jpeg";
import { motion } from "framer-motion";
import ParticleNetwork from "./ParticleNetwork";

const HeroSection = () => {
  const scrollToHighlights = () => {
    document.getElementById("highlights")?.scrollIntoView({
      behavior: "smooth"
    });
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Theme-aware Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-muted/20" />

      {/* Particle Network Background */}
      <ParticleNetwork />

      {/* Content */}
      <div className="relative z-10 container mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="animate-fade-in"
        >
          <Avatar className="h-28 w-28 md:h-36 md:w-36 mx-auto mb-8 ring-4 ring-primary/20 shadow-xl">
            <AvatarImage src={riccardoPhoto} alt="Riccardo Malabarba" className="object-cover object-[center_20%]" />
            <AvatarFallback>RM</AvatarFallback>
          </Avatar>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-foreground mb-6 tracking-tight">
            Riccardo<span className="block text-primary">Malabarba</span>
          </h1>
          <p className="text-lg md:text-xl text-foreground/80 max-w-2xl mx-auto mb-8 leading-relaxed font-semibold">
            Technology leader building innovative data and cloud solutions in energy, industrial, and sustainability sectors.
          </p>

          {/* Social Links */}
          <div className="flex justify-center gap-4 mb-12">
            <Button asChild variant="outline" size="icon" className="border-border hover:bg-primary hover:text-primary-foreground transition-all">
              <a href="https://www.linkedin.com/in/rmalabarba" target="_blank" rel="noopener noreferrer">
                <Linkedin className="h-5 w-5" />
              </a>
            </Button>
            <Button asChild variant="outline" size="icon" className="border-border hover:bg-primary hover:text-primary-foreground transition-all">
              <a href="https://github.com/riccardo-malabarba" target="_blank" rel="noopener noreferrer">
                <Github className="h-5 w-5" />
              </a>
            </Button>
            <Button asChild variant="outline" size="icon" className="border-border hover:bg-primary hover:text-primary-foreground transition-all">
              <a href="mailto:riccardo.malabarba7@gmail.com">
                <Mail className="h-5 w-5" />
              </a>
            </Button>
            <Button asChild variant="outline" size="icon" className="border-border hover:bg-primary hover:text-primary-foreground transition-all">
              <a href="https://medium.com/@riccardo-malabarba" target="_blank" rel="noopener noreferrer">
                <BookOpen className="h-5 w-5" />
              </a>
            </Button>
          </div>

          <Button onClick={scrollToHighlights} variant="ghost" className="animate-bounce text-muted-foreground hover:text-primary">
            <ArrowDown className="h-6 w-6" />
          </Button>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
