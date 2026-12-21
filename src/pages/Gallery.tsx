import { useState } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Heart, PlayCircle } from "lucide-react";
import aidDistribution from "@/assets/gallery/aid-distribution.jpg";
import reliefTruck from "@/assets/gallery/relief-truck.jpg";
import waterStation from "@/assets/gallery/water-station.jpg";
import rebuilding from "@/assets/gallery/rebuilding.jpg";
import fieldClinic from "@/assets/gallery/field-clinic.jpg";
import aidVideo from "@/assets/videos/aid-distribution.mp4.asset.json";

const videos = [
  { src: aidVideo.url, poster: aidDistribution, title: "Bread & water for families", caption: "Volunteers hand out daily essentials.", label: "Aid in action" },
  { embed: "https://player.vimeo.com/video/1255321749?title=0&byline=0&portrait=0&autopause=0", title: "Humanitarian relief", caption: "A humanitarian video shared by Aid-reach.", label: "Humanitarian story" },
  { embed: "https://player.vimeo.com/video/1255324187?title=0&byline=0&portrait=0&autopause=0", title: "Gaza Needs Help", caption: "A message highlighting the urgent humanitarian needs in Gaza.", label: "Urgent appeal" },
];

const photos = [
  { src: aidDistribution, title: "Bread & water distribution", caption: "Volunteers hand out bread and clean water to families beside destroyed homes.", tag: "Food & Water" },
  { src: reliefTruck, title: "Aid deliveries", caption: "Food parcels unloaded from a relief truck and carried to waiting families.", tag: "Deliveries" },
  { src: waterStation, title: "Clean water stations", caption: "Children fill jerry cans at a safe water point near a shelter camp.", tag: "Water" },
  { src: rebuilding, title: "Rebuilding homes", caption: "Neighbours and volunteers lay new walls, block by block.", tag: "Rebuilding" },
  { src: fieldClinic, title: "Field clinics", caption: "Volunteer medics check on children at a mobile health tent.", tag: "Health" },
];

const Gallery = () => {
  const [open, setOpen] = useState<number | null>(null);
  const active = open !== null ? photos[open] : null;

  return (
    <div className="min-h-screen bg-background mesh-bg">
      <Header />
      <main className="container mx-auto px-4 pt-32 pb-20">
        <header className="max-w-2xl mx-auto text-center mb-12">
          <p className="text-sm font-medium tracking-widest uppercase text-accent mb-3">Gallery</p>
          <h1 className="font-display text-4xl md:text-5xl text-foreground mb-4">
            Relief in <span className="gold-text">action</span>
          </h1>
          <p className="text-muted-foreground">
            Aid deliveries, volunteers, water stations and rebuilding — the kind of work your gifts make possible.
          </p>
        </header>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((p, i) => (
            <button
              key={p.title}
              onClick={() => setOpen(i)}
              className={`group text-left glass-card rounded-2xl overflow-hidden border transition-all duration-500 hover:-translate-y-1 hover:shadow-compassion ${i === 0 ? "sm:col-span-2" : ""}`}
            >
              <div className="relative overflow-hidden">
                <img
                  src={p.src}
                  alt={p.title}
                  loading={i === 0 ? undefined : "lazy"}
                  width={1280}
                  height={864}
                  className="w-full h-full object-cover aspect-[3/2] group-hover:scale-105 transition-transform duration-700"
                />
                <span className="absolute top-3 left-3 text-xs font-medium px-3 py-1 rounded-full bg-background/85 text-foreground">
                  {p.tag}
                </span>
              </div>
              <div className="p-5">
                <h2 className="font-display text-xl text-foreground mb-1">{p.title}</h2>
                <p className="text-sm text-muted-foreground">{p.caption}</p>
              </div>
            </button>
          ))}
        </div>

        <section className="mt-20">
          <div className="max-w-2xl mx-auto text-center mb-10">
            <p className="text-sm font-medium tracking-widest uppercase text-accent mb-3">Watch & share</p>
            <h2 className="font-display text-3xl md:text-4xl text-foreground mb-3">Stories that need to be seen</h2>
            <p className="text-muted-foreground">Watch the latest updates and learn why every act of support matters.</p>
          </div>

          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto items-start">
            {videos.map((v) => (
              <figure key={v.title} className="group glass-card rounded-3xl overflow-hidden border border-border/70 shadow-depth transition-all duration-300 hover:-translate-y-1 hover:shadow-compassion">
                <div className="relative p-2 bg-gradient-to-br from-primary/10 via-background to-accent/10">
                  <div className="relative mx-auto w-full max-w-[360px] aspect-[9/16] overflow-hidden rounded-2xl bg-black ring-1 ring-border/60">
                    <span className="absolute z-10 top-3 left-3 rounded-full bg-black/65 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white backdrop-blur">
                      {v.label}
                    </span>
                    {v.embed ? (
                      <iframe
                        src={v.embed}
                        title={v.title}
                        loading="lazy"
                        allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                        className="absolute inset-0 h-full w-full border-0"
                      />
                    ) : (
                      <video src={v.src} poster={v.poster} controls muted loop playsInline preload="metadata" className="absolute inset-0 h-full w-full object-cover" />
                    )}
                  </div>
                </div>
                <figcaption className="p-5">
                  <div className="min-h-[76px]">
                    <h3 className="font-display text-xl text-foreground mb-2">{v.title}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">{v.caption}</p>
                  </div>
                  <Link to="/donation" className="mt-5 block">
                    <Button variant="donate" size="lg" className="w-full shadow-hope">
                      <Heart className="mr-2 h-4 w-4" /> Donate to help
                    </Button>
                  </Link>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="mt-16 mx-auto max-w-5xl rounded-3xl border border-primary/20 bg-gradient-to-r from-primary/10 via-background to-accent/10 p-8 md:p-10 text-center shadow-depth">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Heart className="h-6 w-6" />
          </div>
          <h2 className="font-display text-2xl md:text-3xl text-foreground mb-3">Your kindness can make a difference</h2>
          <p className="mx-auto max-w-2xl text-muted-foreground mb-6">
            Help support humanitarian assistance, including food, clean water and essential relief for families facing crisis.
          </p>
          <Link to="/donation">
            <Button variant="donate" size="lg" className="shadow-hope">
              <Heart className="mr-2 h-4 w-4" /> Donate Now
            </Button>
          </Link>
        </section>

        <div className="text-center mt-12">
          <Link to="/donation">
            <Button variant="outline" size="lg">Explore donation campaigns</Button>
          </Link>
        </div>
      </main>
      <Footer />

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-4xl p-0 overflow-hidden">
          {active && (
            <>
              <img src={active.src} alt={active.title} className="w-full h-auto" />
              <div className="p-5">
                <DialogTitle className="font-display text-2xl">{active.title}</DialogTitle>
                <p className="text-sm text-muted-foreground mt-1">{active.caption}</p>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Gallery;
