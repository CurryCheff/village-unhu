import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import ContactSection from '../components/ContactSection';
import ThisWeek from '../components/ThisWeek';
import Team from '../components/Team';
import Testimonials from '../components/Testimonials';
import PastResidents from '../components/PastResidents';
import NewsletterForm from '../components/NewsletterForm';
import WhatsAppChooser from '../components/WhatsAppChooser';
import WhatsAppFab from '../components/WhatsAppFab';
import useInView from '../hooks/useInView';
import ImageWithSkeleton from '../components/skeleton/ImageWithSkeleton';
import { site } from '../content/site';
import { stripPhoneForTel } from '../utils/validation';
import { PHONE_QUERY } from '../utils/phoneQuery';
import { buildWhatsAppLink } from '../utils/whatsapp';

function formatDate(dateValue) {
  return new Date(dateValue).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function GalleryItem({ item, onOpen }) {
  const hasImage = Boolean(item.image && item.image.trim());

  return (
    <li className="gallery__item">
      <figure>
        <button className="artwork" type="button" onClick={(event) => onOpen(item, event.currentTarget)} aria-label={`Open ${item.title} by ${item.artist}`}>
          {hasImage ? (
            <ImageWithSkeleton
              src={item.image}
              alt={`${item.title} by ${item.artist}`}
              aspectRatio="4 / 5"
              className="gallery-item-media"
              imgClassName="gallery-item-media__image"
            />
          ) : (
            <span className="gallery-placeholder" aria-hidden="true">
              <span>{item.title}</span>
            </span>
          )}
          <span className="artwork__zoom" aria-hidden="true">View work ↗</span>
        </button>
        <figcaption>
          <strong>{item.title}</strong>
          <span>{item.artist}</span>
        </figcaption>
      </figure>
    </li>
  );
}

export default function HomePage() {
  const location = useLocation();
  const [activeArt, setActiveArt] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const headerRef = useRef(null);
  const galleryRef = useRef(null);
  const triggerRef = useRef(null);
  const contactSectionRef = useRef(null);
  const contactVisible = useInView(contactSectionRef, { threshold: 0.35 });
  const whatsappHref = buildWhatsAppLink(site.contact.whatsapp);
  const whatsappTopicHref = (id) =>
    buildWhatsAppLink(site.contact.whatsapp, site.whatsappMessages.find((item) => item.id === id).message);
  const showWhatsAppFab = Boolean(whatsappHref) && !contactVisible;

  // On phones the header slides away when scrolling down and returns when scrolling up.
  useEffect(() => {
    let frame = 0;
    let thresholdY = window.scrollY;

    const updateHeader = () => {
      frame = 0;
      const currentY = window.scrollY;
      const keepVisible = !window.matchMedia(PHONE_QUERY).matches
        || menuOpen
        || headerRef.current?.contains(document.activeElement)
        || currentY <= 80;

      if (keepVisible) {
        setHeaderHidden(false);
        thresholdY = currentY;
        return;
      }

      if (Math.abs(currentY - thresholdY) >= 8) {
        setHeaderHidden(currentY > thresholdY);
        thresholdY = currentY;
      }
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(updateHeader);
    };
    const onResize = () => {
      thresholdY = window.scrollY;
      updateHeader();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    updateHeader();

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (location.hash === '#contact') {
      const timer = window.setTimeout(() => {
        const contactNode = document.getElementById('contact');
        if (contactNode) contactNode.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 10);
      return () => window.clearTimeout(timer);
    }
  }, [location.hash]);

  const scrollGallery = (direction) => {
    if (!galleryRef.current) return;
    galleryRef.current.scrollBy({
      left: direction * galleryRef.current.clientWidth * 0.82,
      behavior: 'smooth',
    });
  };

  const handleGalleryKey = (event) => {
    if (!galleryRef.current) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      scrollGallery(1);
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      scrollGallery(-1);
    }
  };

  const openArtwork = (item, trigger) => {
    triggerRef.current = trigger;
    setActiveArt(item);
  };

  const closeArtwork = () => {
    setActiveArt(null);
    requestAnimationFrame(() => {
      triggerRef.current?.focus();
    });
  };

  useEffect(() => {
    const onKeyDown = (event) => {
      if (!activeArt) return;
      if (event.key === 'Escape') closeArtwork();
      if (event.key === 'ArrowRight') {
        const nextIndex = (site.gallery.findIndex((item) => item.id === activeArt.id) + 1) % site.gallery.length;
        setActiveArt(site.gallery[nextIndex]);
      }
      if (event.key === 'ArrowLeft') {
        const nextIndex = (site.gallery.findIndex((item) => item.id === activeArt.id) - 1 + site.gallery.length) % site.gallery.length;
        setActiveArt(site.gallery[nextIndex]);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeArt]);

  useEffect(() => {
    if (activeArt) {
      const closeButton = document.querySelector('.art-dialog__close');
      closeButton?.focus();
    }
  }, [activeArt]);

  return (
    <>
      <div className="safe-area-strip" aria-hidden="true" />
      <div className="marquee" role="region" aria-label="Announcements">
        <div className="marquee__viewport">
          <ul className="marquee__track">
            {[...site.announcements, ...site.announcements].map((item, index) => (
              <li key={`${item}-${index}`}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      <header ref={headerRef} className={`site-header${headerHidden && !menuOpen ? ' is-hidden' : ''}`}>
        <Link className="brand brand--wordmark" to="/" aria-label="Village Unhu — home">
          <img src="/assets/village-unhu-wordmark.png" alt="Village Unhu" width="999" height="230" />
        </Link>
        <button className="nav-toggle" type="button" aria-expanded={menuOpen} aria-controls="site-nav" onClick={() => setMenuOpen((value) => !value)}>
          Menu
        </button>
        <nav id="site-nav" className={`site-nav${menuOpen ? ' is-open' : ''}`} aria-label="Primary navigation">
          <ul>
            {site.nav.map((item) => (
              <li key={item.label}>
                {item.cta ? (
                  <Link className="site-nav__cta" to={item.href.startsWith('#') ? `/${item.href}` : item.href} onClick={() => setMenuOpen(false)}>{item.label}</Link>
                ) : (
                  <Link to={item.href.startsWith('#') ? `/${item.href}` : item.href} onClick={() => setMenuOpen(false)}>{item.label}</Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main id="main">
        <section id="top" className="hero" aria-labelledby="hero-title">
          <div className="hero__blob hero__blob--green" />
          <div className="hero__blob hero__blob--purple" />
          <p className="label">{site.hero.eyebrow}</p>
          <h1 id="hero-title" className="display hero__title">{site.hero.title}</h1>
          <p className="hero__sub">{site.hero.subtitle}</p>
          <div className="hero__actions">
            <a className="btn btn--primary" href="#apply-or-book">{site.hero.primaryCta}</a>
            <a className="btn btn--ghost" href="#exhibitions">{site.hero.secondaryCta}</a>
          </div>
          <a className="hero__scroll" href="#studios"><span>Explore the village</span><span aria-hidden="true">↓</span></a>
        </section>

        <section id="apply-or-book" className="section" aria-labelledby="apply-or-book-title">
          <header className="section__head">
            <h2 id="apply-or-book-title" className="display">{site.applyOrBook.title}</h2>
          </header>
          <ul className="cards cards--3">
            {site.applyOrBook.choices.map((choice) => {
              const choiceLink = buildWhatsAppLink(site.contact.whatsapp, choice.message);
              const formHref = `/?topic=${encodeURIComponent(choice.topic)}#contact`;

              return (
                <li className="card" key={choice.id}>
                  <h3 className="card__title">{choice.label}</h3>
                  <div className="card__links">
                    {choiceLink && (
                      <a className="card__link" href={choiceLink} target="_blank" rel="noopener noreferrer" aria-label={`Message us on WhatsApp about ${choice.label.toLowerCase()}, opens in a new tab`}>
                        Ask on WhatsApp
                      </a>
                    )}
                    <Link className="card__link card__link--secondary" to={formHref}>
                      Use the contact form
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <ThisWeek />

        <div className="pull-quote-band">
          <p>{site.pullQuote}</p>
        </div>

        <section id="studios" className="section" aria-labelledby="studios-title">
          <header className="section__head">
            <p className="label">01 — Studios</p>
            <h2 id="studios-title" className="display">{site.studios.title}</h2>
            <p className="section__lede">{site.studios.intro}</p>
          </header>
          <ul className="cards cards--3">
            {site.studios.cards.map((studio) => {
              const studioLink = whatsappTopicHref(studio.whatsappMessageId);

              return (
                <li key={studio.id} className="card">
                  <h3 className="card__title">{studio.title}</h3>
                  <div className="card__links">
                    <Link className="card__link" to={`/?topic=${encodeURIComponent(studio.topic)}#contact`}>
                      {studio.cta} <span aria-hidden="true">→</span>
                    </Link>
                    {studioLink && (
                      <a className="card__link card__link--secondary" href={studioLink} target="_blank" rel="noopener noreferrer" aria-label={`Message us on WhatsApp about ${studio.title}, opens in a new tab`}>
                        Ask on WhatsApp
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section id="residency" className="section section--tint" aria-labelledby="residency-title">
          <div className="split">
            <header className="section__head">
              <p className="label">02 — Residency</p>
              <h2 id="residency-title" className="display">{site.residency.title}</h2>
              <p className="section__lede">{site.residency.description}</p>
              <div className="card__links">
                <Link className="btn btn--primary" to="/apply">Explore the residency</Link>
                {whatsappTopicHref('residency') && (
                  <a
                    className="btn btn--ghost btn--small"
                    href={whatsappTopicHref('residency')}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Message us on WhatsApp about residency, opens in a new tab"
                  >
                    Ask on WhatsApp
                  </a>
                )}
              </div>
            </header>
            <dl className="facts">
              {site.residency.details.map((detail) => (
                <div key={detail.label}>
                  <dt>{detail.label}</dt>
                  <dd>{detail.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="exhibitions" className="section" aria-labelledby="exhibitions-title">
          <header className="section__head">
            <p className="label">03 — Exhibitions</p>
            <h2 id="exhibitions-title" className="display">{site.exhibitions.title}</h2>
            <p className="section__lede">{site.exhibitions.openingLine}</p>
          </header>
          {site.exhibitions.items.length > 0 && (
            <ol className="shows">
              {site.exhibitions.items.map((show) => (
                <li key={show.id} className="show">
                  <time className="show__date" dateTime={show.date}>{formatDate(show.date)}</time>
                  <div>
                    <h3 className="show__title">{show.title}</h3>
                    <p>{show.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>

        {site.gallery.length > 0 && <section id="gallery" className="section" aria-labelledby="gallery-title">
          <header className="section__head">
            <p className="label">Gallery</p>
            <h2 id="gallery-title" className="display">Gallery</h2>
          </header>
          <div className="gallery-carousel" aria-label="Artwork carousel">
            <div className="gallery-carousel__controls">
              <p>Drag to browse, or use the arrows.</p>
              <div>
                <button className="gallery-carousel__button" type="button" onClick={() => scrollGallery(-1)} aria-label="Previous artworks">←</button>
                <button className="gallery-carousel__button" type="button" onClick={() => scrollGallery(1)} aria-label="Next artworks">→</button>
              </div>
            </div>
            <ul ref={galleryRef} className="gallery" onKeyDown={handleGalleryKey} tabIndex={0}>
              {site.gallery.map((item) => (
                <GalleryItem key={item.id} item={item} onOpen={openArtwork} />
              ))}
            </ul>
          </div>
        </section>}

        <section id="about" className="section section--tint" aria-labelledby="about-title">
          <div className="split split--about">
            <header className="section__head">
              <p className="label">04 — About</p>
              <h2 id="about-title" className="display">{site.about.title}</h2>
            </header>
            <div className="prose">
              <h3>About the space</h3>
              {site.about.facts.map((fact) => <p key={fact}>{fact}</p>)}
              <h3>Artist exchanges</h3>
              <p>Exchanges with artists from {site.about.exchanges.join(', ')}.</p>
              <h3>Art fairs</h3>
              <ul>
                {site.about.artFairs.map((fair) => <li key={fair}>{fair}</li>)}
              </ul>
              <h3>School programmes</h3>
              <p>{site.about.schoolProgrammes}</p>
            </div>
          </div>
          {site.faq.length > 0 && <div className="faq">
            <p className="label">Good to know</p>
            {site.faq.map((faq) => (
              <details key={faq.question} className="faq__item">
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>}
        </section>

        <section className="section">
          <div className="long-table-callout">
            <div>
              <p className="label">The long table</p>
              <h3>{site.longTable.title}</h3>
            </div>
            <p>{site.longTable.description}</p>
            <div className="long-table-meta">
              <Link to={`/?topic=${encodeURIComponent(site.longTable.topic)}#contact`} className="btn btn--primary">{site.longTable.cta}</Link>
            </div>
          </div>
        </section>

        <section id="visit" className="section section--tint" aria-labelledby="visit-title">
          <header className="section__head">
            <p className="label">Visit</p>
            <h2 id="visit-title" className="display">Plan your visit.</h2>
          </header>
          <div className="visit-grid">
            {site.locations.map((place) => (
              <div className="visit-card" key={place.name}>
                <h3>{place.name}</h3>
                <address>{place.address}</address>
                <h4>Opening hours</h4>
                {site.hours.map((entry) => (
                  <p key={entry.days}><strong>{entry.days}:</strong> {entry.hours}</p>
                ))}
              </div>
            ))}
            <div className="visit-card">
              <h3>Contact</h3>
              {site.contact.phones.map((number) => <p key={number}><a href={`tel:${stripPhoneForTel(number)}`}>{number}</a></p>)}
              <p><a href={`mailto:${site.contact.email}`}>{site.contact.email}</a></p>
            </div>
          </div>
        </section>

        <section className="section">
          <Team />
          <Testimonials />
          <PastResidents />
        </section>

        <section id="contact" ref={contactSectionRef} className="section contact" aria-labelledby="contact-title">
          <header className="section__head">
            <p className="label">05 — Contact</p>
            <h2 id="contact-title" className="display">Come say hello.</h2>
            <p className="section__lede">Studio enquiries, residency questions, press or a plain old hello.</p>
          </header>
          <div className="contact-meta-block">
            {site.contact.phones.map((number) => <p key={number}><a href={`tel:${stripPhoneForTel(number)}`}>{number}</a></p>)}
            <p><a href={`mailto:${site.contact.email}`}>{site.contact.email}</a></p>
          </div>
          <WhatsAppChooser number={site.contact.whatsapp} messages={site.whatsappMessages} />
          <ContactSection />
        </section>
      </main>

      <footer className="site-footer">
        <div className="site-footer__top">
          <Link className="brand brand--wordmark brand--footer" to="/" aria-label="Village Unhu — home">
            <img src="/assets/village-unhu-wordmark.png" alt="Village Unhu" width="999" height="230" loading="lazy" decoding="async" />
          </Link>
          <address>
            {site.locations.map((place) => (
              <React.Fragment key={place.name}>
                <strong>{place.name}:</strong> {place.address}<br />
              </React.Fragment>
            ))}
            {site.contact.phones.map((number) => (
              <React.Fragment key={number}><a href={`tel:${stripPhoneForTel(number)}`}>{number}</a><br /></React.Fragment>
            ))}
            <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
          </address>
          <div className="footer-newsletter">
            <NewsletterForm />
          </div>
          <ul className="social" aria-label="Social links">
            {site.contact.socials.map((social) => (
              <li key={social.label}><a href={social.href} target="_blank" rel="noopener noreferrer">{social.label}</a></li>
            ))}
            {whatsappHref ? <li><a href={whatsappHref} target="_blank" rel="noopener noreferrer">WhatsApp</a></li> : null}
          </ul>
        </div>
        <p className="site-footer__small">© {new Date().getFullYear()} Village Unhu. All rights reserved.</p>
      </footer>

      {showWhatsAppFab && <WhatsAppFab number={site.contact.whatsapp} messages={site.whatsappMessages} />}

      {activeArt && (
        <div className="art-dialog" role="dialog" aria-modal="true" aria-label={`${activeArt.title} by ${activeArt.artist}`}>
          <button className="art-dialog__close" type="button" aria-label="Close artwork viewer" onClick={closeArtwork}>×</button>
          {activeArt.image ? (
            <ImageWithSkeleton
              src={activeArt.image}
              alt={`${activeArt.title} by ${activeArt.artist}`}
              aspectRatio="4 / 5"
              className="art-dialog__media"
              imgClassName="art-dialog__image"
            />
          ) : (
            <div className="gallery-placeholder gallery-placeholder--large" aria-label={`${activeArt.title} placeholder`}>
              <span>{activeArt.title}</span>
            </div>
          )}
          <p className="art-dialog__caption">{activeArt.title} — {activeArt.artist}</p>
        </div>
      )}
    </>
  );
}
