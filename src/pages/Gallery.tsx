import { useState } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import aidDistribution from "@/assets/gallery/aid-distribution.jpg";
import reliefTruck from "@/assets/gallery/relief-truck.jpg";
import waterStation from "@/assets/gallery/water-station.jpg";
import rebuilding from "@/assets/gallery/rebuilding.jpg";
import fieldClinic from "@/assets/gallery/field-clinic.jpg";
import aidVideo from "@/assets/videos/aid-distribution.mp4.asset.json";

const videos = [
  { src: aidVideo.url, poster: aidDistribution, title: "Bread & water for families", caption: "Volunteers hand out daily essentials." },
  { embed: "https://player.vimeo.com/video/1255321749?title=0&byline=0&portrait=0&autopause=0", title: "Humanitarian relief", caption: "A humanitarian video shared by Aid-reach." },
  { embed: "https://player.vimeo.com/video/1255324187?title=0&byline=0&portrait=0&autopause=0", title: "Gaza Needs Help", caption: "A message highlighting the urgent humanitarian needs in Gaza." },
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
              className={`group text-left glass-card rounded-2xl overflow-hidden border transition-all duration-500 ${i === 0 ? "sm:col-span-2" : ""}`}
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
          <h2 className="font-display text-3xl md:text-4xl text-foreground text-center mb-8">Videos</h2>
          <div className="grid gap-6 md:grid-cols-2 max-w-5xl mx-auto">
            {videos.map((v) => (
              <figure key={v.title} className="glass-card rounded-2xl overflow-hidden border">
                {v.embed ? (
                  <div className="relative w-full aspect-[9/16] bg-muted">
                    <iframe
                      src={v.embed}
                      title={v.title}
                      loading="lazy"
                      allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                      className="absolute inset-0 h-full w-full border-0"
                    />
                  </div>
                ) : (
                  <video src={v.src} poster={v.poster} controls muted loop playsInline preload="metadata" className="w-full aspect-video object-cover bg-muted" />
                )}
                <figcaption className="p-5">
                  <h3 className="font-display text-xl text-foreground mb-1">{v.title}</h3>
                  <p className="text-sm text-muted-foreground">{v.caption}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <div className="text-center mt-16">
          <Link to="/donation">
            <Button variant="donate" size="lg" className="shadow-hope">Support this work</Button>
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
