import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import "./App.css";


// ----------------------------------------------------
// CONFIG
// ----------------------------------------------------
const eventoISO = "2026-05-15T17:00:00-03:00";
const whatsappPhone = "5492216259447";


const SPACE_AFTER_PORTADA = 40;
const SPACE_AFTER_FECHA = 30;
const SPACE_AFTER_AGENDAR = 40;
const SPACE_AFTER_PERFIL = 30;



const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 1 } },
};
const fadeSoft = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 1.3 } },
};


const scrollReveal = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 1.6,   // ⏳ más lento
      ease: "easeOut"
    }
  },
};


export default function App() {
  const [loading, setLoading] = useState(true);

  const audioRef = useRef(null);
  const clickSoundRef = useRef(null);

  const [soundOn, setSoundOn] = useState(false);

  const [countdown, setCountdown] = useState({
    dias: 0,
    horas: 0,
    minutos: 0,
    segundos: 0,
  });

// ---------------- LOADER ----------------
useEffect(() => {
  const startTime = Date.now();
  const MIN_TIME = 5000;

  const timer = setTimeout(() => {
    const elapsed = Date.now() - startTime;
    const remaining = Math.max(MIN_TIME - elapsed, 0);

    setTimeout(() => {
      setLoading(false);
    }, remaining);
  }, 0);

  return () => clearTimeout(timer);
}, []);

/* ----------------------------------------------------
   SECCIÓN 7 — LÓGICA DE LA GALERÍA
---------------------------------------------------- */

// Lista de imágenes
const galeriaImgs = [
  "/imagenes/galeria1.jpg",
  "/imagenes/galeria2.jpg",
  "/imagenes/galeria3.jpg",
  "/imagenes/galeria4.jpg",
  "/imagenes/galeria5.jpg",
];

// Estado del slide actual (preview)
const [currentSlide, setCurrentSlide] = useState(0);

// Visor fullscreen
const [visorOpen, setVisorOpen] = useState(false);
const [fotoActual, setFotoActual] = useState(0);

// Para swipe táctil (preview)
const touchStartX = useRef(0);

// Avanzar preview automáticamente
useEffect(() => {
  const interval = setInterval(() => {
    setCurrentSlide((prev) => (prev + 1) % galeriaImgs.length);
  }, 3000);

  return () => clearInterval(interval);
}, []);

// Swipe en preview
const handleTouchStart = (e) => {
  touchStartX.current = e.touches[0].clientX;
};

const handleTouchEnd = (e) => {
  const deltaX = e.changedTouches[0].clientX - touchStartX.current;

  if (deltaX > 40) {
    // swipe derecha
    setCurrentSlide((prev) =>
      prev === 0 ? galeriaImgs.length - 1 : prev - 1
    );
  } else if (deltaX < -40) {
    // swipe izquierda
    setCurrentSlide((prev) => (prev + 1) % galeriaImgs.length);
  }
};

// Abrir visor
const openVisor = (index) => {
  setFotoActual(index);
  setVisorOpen(true);
};

// Cerrar visor
const cerrarVisor = () => setVisorOpen(false);

// Navegación dentro del visor
const nextFoto = () =>
  setFotoActual((prev) => (prev + 1) % galeriaImgs.length);

const prevFoto = () =>
  setFotoActual((prev) =>
    prev === 0 ? galeriaImgs.length - 1 : prev - 1
  );

const toggleSound = () => {
  if (!soundOn) {
    audioRef.current.play().catch(() => {
      // autoplay bloqueado, el usuario tendrá que tocar el botón
    });
  } else {
    audioRef.current.pause();
  }
  setSoundOn(!soundOn);
};


const playClick = () => {
  if (clickSoundRef.current) {
    try {
      clickSoundRef.current.currentTime = 0;
      clickSoundRef.current.play();
    } catch (e) {
      // protección por si algo bloquea el audio — no rompe la app
    }
  }
};


const handleLinkClick = (e, url) => {
  e.preventDefault(); // ⛔ frena la navegación instantánea
  playClick();        // 🔊 sonido


  setTimeout(() => {
    window.open(url, "_blank", "noopener,noreferrer");
  }, 120); // ⏳ mini delay para que el sonido se escuche
};


  useEffect(() => {
    const update = () => {
      const now = Date.now();
      const evento = new Date(eventoISO).getTime();
      const distancia = evento - now;


      if (distancia <= 0) {
        setCountdown({ dias: 0, horas: 0, minutos: 0, segundos: 0 });
        return false;
      }

      setCountdown({
        dias: Math.floor(distancia / (1000 * 60 * 60 * 24)),
        horas: Math.floor((distancia / (1000 * 60 * 60)) % 24),
        minutos: Math.floor((distancia / 1000 / 60) % 60),
        segundos: Math.floor((distancia / 1000) % 60),
      });

      return true;
    };

    update();
    const timer = setInterval(() => {
      const running = update();
      if (!running) clearInterval(timer);
    }, 1000);


    return () => clearInterval(timer);
  }, []);

if (loading) {
  return (
    <div className="loader-container">
      <img
        src="/imagenes/logo.png"
        alt="Cargando invitación..."
        className="loader-img"
      />
      <p className="loader-text">Cargando invitación...</p>
    </div>
  );
}

  return (
    <div className="page-wrapper" aria-label="Invitación">


      {/* BOTÓN MÚSICA */}
      <button
        className="music-btn"
        onClick={toggleSound}
        aria-pressed={soundOn}
        aria-label={soundOn ? "Pausar música" : "Reproducir música"}
      >
        <img
          src={soundOn ? "/imagenes/sonido-on.png" : "/imagenes/sonido-off.png"}
          alt={soundOn ? "Sonido activado" : "Sonido desactivado"}
        />
      </button>
      <audio ref={audioRef} src="/musica/musica.mp3" loop preload="auto" />
      <audio ref={clickSoundRef} src="/musica/click.mp3" preload="auto" />


      {/* ----------------------
         1. PORTADA (STACK)
         ---------------------- */}
      <section className="section portada" aria-label="Portada">
        {/* contenedor que fija la caja donde todas las imágenes se alinean */}
        <div className="img-stack">
          <motion.img
            src="/imagenes/portada.png"
            className="img-base"
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            alt="Portada principal"
            onLoad={() => {
              /* nada, la altura de la base definirá la caja */
            }}
          />


<motion.img
  src="/imagenes/portada-2.png"
   className="img-overlay"
  initial="hidden"
  whileInView="visible"
viewport={{ once: false, amount: 0.20 }}
  variants={scrollReveal}
  alt=""
  aria-hidden="true"
/>

<motion.img
  src="/imagenes/portada-3.png"
  className="img-overlay"
  initial="hidden"
  animate="visible"
  variants={fadeSoft}
  alt=""
  aria-hidden="true"
/>

        </div>
      </section>

      <div style={{ height: SPACE_AFTER_PORTADA }} />


{/* ----------------------
    CONTADOR (ESTILO EJEMPLO)
---------------------- */}
<motion.section
  variants={fadeSoft}
  initial="hidden"
  animate="visible"
  style={{
    textAlign: "center",
    padding: "20px 0",
    fontFamily: "riffic",
    color: "#89C0E9",
  }}
>
  {/* TÍTULO */}
  <h2
    style={{
      fontSize: "35px",
      margin: "0 0 15px 0",
      letterSpacing: "2px",
      fontWeight: "normal",
    }}
  >
    FALTAN
  </h2>

  {/* FILA DE NÚMEROS + ETIQUETAS */}
  <div
    style={{
      display: "flex",
      justifyContent: "center",
      gap: "30px",
    }}
  >
    {[
      ["DÍAS", countdown.dias],
      ["HS", countdown.horas],
      ["MIN", countdown.minutos],
      ["SEG", countdown.segundos],
    ].map(([label, value]) => (
      <div key={label} style={{ textAlign: "center" }}>
       
        {/* NÚMERO */}
        <div
          style={{
            fontSize: "35px",
            lineHeight: "40px",
            marginBottom: "0px",
            letterSpacing: "2px",
          }}
        >
          {value}
        </div>

        {/* ETIQUETA */}
        <div
          style={{
            fontSize: "20px",
            opacity: 0.85,
            letterSpacing: "1.5px",
          }}
        >
          {label}
        </div>

      </div>
    ))}
  </div>
</motion.section>

<div style={{ height: SPACE_AFTER_PORTADA }} />

{/* ----------------------
   2. FECHA + AGENDAR
---------------------- */}

<section className="section fecha-section" aria-label="Fecha">

  {/* FECHA SUPERPUESTA */}
  <div className="img-stack">
    <motion.img
      src="/imagenes/fecha.png"
      className="img-base"
      initial="hidden"
      animate="visible"
      variants={fadeSoft}
      alt="Fecha"
    />

<motion.img
  src="/imagenes/fecha-2.png"
  className="img-overlay"
  initial="hidden"
  whileInView="visible"
viewport={{ once: false, amount: 0.35 }}
  variants={scrollReveal}
  alt=""
  aria-hidden="true"
/>

  </div>

  {/* BOTÓN CENTRADO */}

<a
  className="btn"
  href="https://www.google.com/calendar/render?action=TEMPLATE&text=Cumple%20de%20Thiago%20%F0%9F%8E%82%F0%9F%90%B6%F0%9F%8E%89&dates=20250516T200000Z/20250516T230000Z&details=Te%20esperamos%20para%20celebrar%20el%20cumple%20de%20Thiago%20con%20diversi%C3%B3n%20de%20Paw%20Patrol%20%F0%9F%90%BE&location=Salon%20de%20fiestas%20Dogma%20Kids%20Buenos%20Aires"
  onClick={(e) =>
    handleLinkClick(e, "https://www.google.com/calendar/render?action=TEMPLATE&text=Cumple%20de%20Thiago%20%F0%9F%8E%82%F0%9F%90%B6%F0%9F%8E%89&dates=20250516T200000Z/20250516T230000Z&details=Te%20esperamos%20para%20celebrar%20el%20cumple%20de%20Thiago%20con%20diversi%C3%B3n%20de%20Paw%20Patrol%20%F0%9F%90%BE&location=Salon%20de%20fiestas%20Dogma%20Kids%20Buenos%20Aires")
  }
  style={{
    display: "inline-block",
    marginTop: "20px",
  }}
>
  Agendar
</a>

  <div style={{ height: SPACE_AFTER_FECHA }} />

</section>



      {/* ----------------------
         3. PERFIL (ejemplo usando stack)
         ---------------------- */}
      <section className="section foto1" aria-label="Foto perfil">
        <div className="img-stack">
          <motion.img src="/imagenes/perfil.png" className="img-base" variants={fadeInUp} initial="hidden" animate="visible" alt="Perfil" />
<motion.img
  src="/imagenes/perfil-2.png"
  className="img-overlay"
  initial="hidden"
  whileInView="visible"
viewport={{ once: false, amount: 0.35 }}
  variants={scrollReveal}
  alt=""
  aria-hidden="true"
/>

        </div>
      </section>

      <div style={{ height: SPACE_AFTER_PERFIL }} />


      {/* ----------------------
         4. INFO + MAPA
         ---------------------- */}
      <section className="section info" aria-label="Información del evento">
        <div className="img-stack">
          <motion.img src="/imagenes/info.png" className="img-base" variants={fadeInUp} initial="hidden" animate="visible" alt="Info" />
<motion.img
  src="/imagenes/info-2.png"
  className="img-overlay"
  initial="hidden"
  whileInView="visible"
viewport={{ once: false, amount: 0.35 }}
  variants={scrollReveal}
  alt=""
  aria-hidden="true"
/>
        </div>

<a
  className="btn btn-mapa"
  href="https://maps.app.goo.gl/ymTtZTb5bShH7HeL8"
  onClick={(e) =>
    handleLinkClick(e, "https://maps.app.goo.gl/ymTtZTb5bShH7HeL8")
  }
>
  Ver mapa
</a>

      </section>

      {/* ----------------------
         5. FOTO 2
         ---------------------- */}

<section className="section foto2" aria-label="Galería">
  <div className="img-stack">
    <motion.img
      src="/imagenes/fotos-3.png"
      className="img-base"
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      alt="Fotos"
    />
  </div>
</section>

      {/* ----------------------
         6. CONFIRMAR + WHATSAPP
         ---------------------- */}
      <section className="section confirmar" aria-label="Confirmar asistencia">
        <div className="img-stack">
          <motion.img src="/imagenes/confirmar.png" className="img-base" variants={fadeInUp} initial="hidden" animate="visible" alt="Confirmar" />
<motion.img
  src="/imagenes/confirmar-2.png"
  className="img-overlay"
  initial="hidden"
  whileInView="visible"
viewport={{ once: false, amount: 0.35 }}
  variants={scrollReveal}
  alt=""
  aria-hidden="true"
/>
        </div>

<a
  className="btn btn-whatsapp"
  href={`https://wa.me/${whatsappPhone}?text=${encodeURIComponent(
    "Hola! 💕 Quiero confirmar mi asistencia al cumple. Muchas gracias por invitarme! 🎉✨"
  )}`}
  onClick={(e) =>
    handleLinkClick(
      e,
      `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(
        "Hola! 💕 Quiero confirmar mi asistencia al cumple. Muchas gracias por invitarme! 🎉✨"
      )}`
    )
  }
>
  Whatsapp
</a>
      </section>

{/* ----------------------------------------------------
   SECCIÓN 7 — GALERÍA (PREVIEW + VISOR FULLSCREEN)
   ---------------------------------------------------- */}

<section id="galeria" className="galeria-wrapper">

  {/* --- PREVIEW DEL CARRUSEL --- */}
  <div className="galeria-preview-container">

    {/* Onda PNG superpuesta arriba */}
    <img
      src="/imagenes/onda-galeria.png"
      className="onda-galeria"
      alt="Decoración superior"
    />

    {/* Carrusel */}
    <div className="galeria-carousel"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {galeriaImgs.map((img, index) => (
        <motion.img
          key={index}
          src={img}
          className={`galeria-slide ${index === currentSlide ? "active" : ""}`}
          alt={`Foto ${index + 1}`}
          onClick={() => openVisor(index)}
          initial={{ opacity: 0 }}
          animate={{ opacity: index === currentSlide ? 1 : 0 }}
          transition={{ duration: 0.7 }}
        />
      ))}
    </div>

    {/* Indicador de puntitos */}
    <div className="galeria-dots">
      {galeriaImgs.map((_, index) => (
        <div
          key={index}
          className={`dot ${index === currentSlide ? "active" : ""}`}
          onClick={() => setCurrentSlide(index)}
        />
      ))}
    </div>
  </div>

{/* --- VISOR FULLSCREEN --- */}
<AnimatePresence>
  {visorOpen && (
    <motion.div
      className="visor-overlay"
      onClick={cerrarVisor}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      <motion.div
        className="visor-content"
        onClick={(e) => e.stopPropagation()}
        initial={{ scale: 0.96 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.96 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        {/* Botón cerrar */}
        <button className="visor-close" onClick={cerrarVisor}>
          ×
        </button>

        {/* Flecha izquierda */}
        <button className="visor-arrow left" onClick={prevFoto}>
          ‹
        </button>

        {/* Imagen grande */}
        <motion.img
          src={galeriaImgs[fotoActual]}
          className="visor-img"
          alt="Foto ampliada"
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.92, opacity: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        />
        {/* Flecha derecha */}
        <button className="visor-arrow right" onClick={nextFoto}>
          ›
        </button>
      </motion.div>
    </motion.div>
  )}
</AnimatePresence>


</section>



      {/* ----------------------
         8. FOOTER
         ---------------------- */}
      <section className="section footer-sec" aria-label="Footer">
        <div className="img-stack">
          <motion.img src="/imagenes/footer.png" className="img-base" variants={fadeSoft} initial="hidden" animate="visible" alt="Footer" />
<motion.img
  src="/imagenes/footer-2.png"
  className="img-overlay"
  initial="hidden"
  whileInView="visible"
viewport={{ once: false, amount: 0.35 }}
  variants={scrollReveal}
  alt=""
  aria-hidden="true"
/>
        </div>
      </section>
    </div>
  );
}
