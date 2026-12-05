import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth';
import BrandMark from '@/components/BrandMark/BrandMark';
import Button from '@/components/Button/Button';
import './LandingPage.css';

const NAV_LINKS = [
    { href: '#servicios', label: 'Servicios' },
    { href: '#como-funciona', label: 'Cómo funciona' },
    { href: '#roles', label: 'Roles' },
];

const MARQUEE_ITEMS = [
    'Turnos online',
    'Historial clínico',
    'Tratamientos',
    'Pagos y balance',
    'Recordatorios',
    'Atención por rol',
];

const SERVICES = [
    {
        icon: 'calendar',
        title: 'Turnos online',
        text: 'Pedí, confirmá o reprogramá turnos desde cualquier dispositivo, sin llamados.',
    },
    {
        icon: 'history',
        title: 'Historial clínico',
        text: 'Toda la historia de cada mascota, ordenada y disponible cuando la necesitás.',
    },
    {
        icon: 'pulse',
        title: 'Tratamientos',
        text: 'Seguimiento de sesiones y progreso de cada tratamiento, con detalle por mascota.',
    },
    {
        icon: 'card',
        title: 'Pagos y balance',
        text: 'Consultá lo que pagaste y lo que adeudás, con el detalle de cada turno.',
    },
];

const STEPS = [
    {
        title: 'Iniciás sesión',
        text: 'Ingresá con tu cuenta de cliente, veterinario, recepción o administrador.',
    },
    {
        title: 'Elegís tu mascota',
        text: 'Consultá sus turnos, tratamientos e historial en un panel claro y ordenado.',
    },
    {
        title: 'Seguís todo desde el panel',
        text: 'Pedí turnos, revisá pagos y no pierdas el hilo de ningún tratamiento.',
    },
];

const ROLES = [
    {
        key: 'client',
        name: 'Clientes',
        text: 'Gestioná tus mascotas, turnos, tratamientos y pagos desde un solo lugar.',
    },
    {
        key: 'veterinarian',
        name: 'Veterinarios',
        text: 'Agenda, historial clínico y seguimiento de las sesiones de tratamiento.',
    },
    {
        key: 'receptionist',
        name: 'Recepción',
        text: 'Turnos, clientes, pagos y agenda diaria de la clínica.',
    },
    {
        key: 'admin',
        name: 'Administración',
        text: 'Usuarios, balance general y control integral de la clínica.',
    },
];

function Icon({ name, size = 24 }) {
    const paths = {
        calendar: (
            <>
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
            </>
        ),
        history: (
            <>
                <rect x="8" y="2" width="8" height="4" rx="1" />
                <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                <path d="M9 12h6M9 16h6" />
            </>
        ),
        pulse: <path d="M22 12h-4l-3 9L9 3l-3 9H2" />,
        card: (
            <>
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <path d="M2 10h20" />
            </>
        ),
        check: <path d="m20 6-11 11-5-5" />,
    };

    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
        >
            {paths[name]}
        </svg>
    );
}

function useReveal() {
    useEffect(() => {
        const elements = document.querySelectorAll('.landing-reveal');
        if (elements.length === 0) return;

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            elements.forEach((element) => element.classList.add('is-visible'));
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
        );

        elements.forEach((element) => observer.observe(element));

        return () => observer.disconnect();
    }, []);
}

function HeroArt() {
    return (
        <div className="landing-hero__art" aria-hidden="true">
            <span className="landing-hero__glow" />

            <div className="landing-hero__frame">
                <svg viewBox="0 0 440 360" focusable="false">
                    <circle cx="120" cy="120" r="96" fill="#fff" opacity="0.55" />
                    <circle cx="318" cy="250" r="110" fill="#fff" opacity="0.5" />

                    <g fill="#e8913a" opacity="0.2">
                        <circle cx="52" cy="70" r="5" />
                        <circle cx="66" cy="58" r="5" />
                        <circle cx="82" cy="66" r="5" />
                        <ellipse cx="66" cy="88" rx="12" ry="10" />
                    </g>
                    <g fill="#3e5568" opacity="0.14">
                        <circle cx="382" cy="66" r="5" />
                        <circle cx="396" cy="54" r="5" />
                        <circle cx="412" cy="62" r="5" />
                        <ellipse cx="396" cy="84" rx="12" ry="10" />
                    </g>

                    {/* Gato */}
                    <g>
                        <path d="M96 128 L82 58 L146 98 Z" fill="#e8913a" />
                        <path d="M204 128 L218 58 L154 98 Z" fill="#e8913a" />
                        <path d="M105 116 L98 80 L134 98 Z" fill="#f6b98a" />
                        <path d="M195 116 L202 80 L166 98 Z" fill="#f6b98a" />
                        <circle cx="150" cy="170" r="68" fill="#e8913a" />
                        <path
                            d="M124 118 L130 102 M150 112 L150 94 M176 118 L170 102"
                            stroke="#c9742a"
                            strokeWidth="7"
                            strokeLinecap="round"
                        />
                        <circle cx="126" cy="162" r="7" fill="#222f3a" />
                        <circle cx="174" cy="162" r="7" fill="#222f3a" />
                        <circle cx="128" cy="160" r="2.5" fill="#fff" />
                        <circle cx="176" cy="160" r="2.5" fill="#fff" />
                        <path d="M143 182 h14 l-7 8 Z" fill="#8a4a12" />
                        <path
                            d="M150 190 v6"
                            stroke="#8a4a12"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                        />
                        <path
                            d="M150 196 c-5 5 -12 2 -13 -3 M150 196 c5 5 12 2 13 -3"
                            fill="none"
                            stroke="#8a4a12"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                        />
                        <path
                            d="M86 172 l-28 -6 M86 184 l-30 3 M214 172 l28 -6 M214 184 l30 3"
                            stroke="#8a4a12"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            opacity="0.8"
                        />
                    </g>

                    {/* Perro */}
                    <g>
                        <ellipse
                            cx="232"
                            cy="168"
                            rx="22"
                            ry="44"
                            fill="#2f4252"
                            transform="rotate(10 232 168)"
                        />
                        <ellipse
                            cx="362"
                            cy="168"
                            rx="22"
                            ry="44"
                            fill="#2f4252"
                            transform="rotate(-10 362 168)"
                        />
                        <circle cx="297" cy="178" r="68" fill="#546e82" />
                        <ellipse cx="297" cy="206" rx="38" ry="32" fill="#f5efe6" />
                        <circle cx="272" cy="166" r="7" fill="#18222a" />
                        <circle cx="322" cy="166" r="7" fill="#18222a" />
                        <circle cx="274" cy="164" r="2.5" fill="#fff" />
                        <circle cx="324" cy="164" r="2.5" fill="#fff" />
                        <path
                            d="M260 150 c7 -6 16 -6 23 0 M311 150 c7 -6 16 -6 23 0"
                            fill="none"
                            stroke="#2f4252"
                            strokeWidth="5"
                            strokeLinecap="round"
                        />
                        <ellipse cx="297" cy="196" rx="12" ry="8.5" fill="#222f3a" />
                        <path
                            d="M297 205 v7"
                            stroke="#222f3a"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                        />
                        <path
                            d="M297 212 c-5 6 -13 3 -14 -3 M297 212 c5 6 13 3 14 -3"
                            fill="none"
                            stroke="#222f3a"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                        />
                        <path d="M290 218 c2 9 12 9 14 0 Z" fill="#f08a9b" />
                    </g>

                    {/* Corazón */}
                    <path
                        d="M214 76 c-6 -12 -24 -8 -24 6 c0 12 14 20 24 28 c10 -8 24 -16 24 -28 c0 -14 -18 -18 -24 -6 Z"
                        fill="#e8913a"
                        opacity="0.9"
                    />
                </svg>
            </div>

            <span className="landing-hero__float landing-hero__float--one">
                <Icon name="check" size={14} /> Vacuna al día
            </span>
            <span className="landing-hero__float landing-hero__float--two">
                Turno confirmado · 10:30
            </span>
        </div>
    );
}

function LandingPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    useReveal();

    const panelPath = user?.role === 'admin' ? '/dashboard' : '/home';
    const ctaLabel = user ? 'Ir al panel' : 'Iniciar sesión';
    const ctaPath = user ? panelPath : '/login';

    return (
        <div className="landing">
            <header className="landing-header">
                <div className="landing__container landing-header__inner">
                    <Link to="/" className="landing-header__brand" aria-label="PataSana — inicio">
                        <BrandMark />
                    </Link>

                    <nav className="landing-nav" aria-label="Secciones de la página">
                        {NAV_LINKS.map((link) => (
                            <a key={link.href} href={link.href}>
                                {link.label}
                            </a>
                        ))}
                    </nav>

                    <div className="landing-header__actions">
                        {!user && (
                            <Link to="/register" className="landing-header__register">
                                Crear cuenta
                            </Link>
                        )}
                        <Button size="sm" onClick={() => navigate(ctaPath)}>
                            {ctaLabel}
                        </Button>
                    </div>
                </div>
            </header>

            <main>
                <section className="landing-hero" aria-labelledby="hero-title">
                    <div className="landing__container landing-hero__inner">
                        <div className="landing-hero__content">
                            <span className="landing-hero__eyebrow">
                                Clínica veterinaria PataSana
                            </span>

                            <h1 id="hero-title">
                                Tu mascota{' '}
                                <span className="landing-hero__highlight">sana</span>,
                                <br />
                                vos tranquilo.
                            </h1>

                            <p className="landing-hero__lead">
                                Turnos, historial clínico, tratamientos y pagos en un solo lugar.
                                Simple para vos, claro para todo el equipo de la clínica.
                            </p>

                            <div className="landing-hero__actions">
                                {user ? (
                                    <Button size="lg" onClick={() => navigate(panelPath)}>
                                        Ir al panel
                                    </Button>
                                ) : (
                                    <>
                                        <Button size="lg" onClick={() => navigate('/register')}>
                                            Crear mi cuenta
                                        </Button>
                                        <Button
                                            size="lg"
                                            variant="ghost"
                                            onClick={() => navigate('/login')}
                                        >
                                            Ya tengo cuenta
                                        </Button>
                                    </>
                                )}
                            </div>

                            <ul className="landing-hero__trust">
                                <li>
                                    <Icon name="check" size={16} /> Turnos online
                                </li>
                                <li>
                                    <Icon name="check" size={16} /> Historial siempre disponible
                                </li>
                                <li>
                                    <Icon name="check" size={16} /> Pagos claros
                                </li>
                            </ul>
                        </div>

                        <HeroArt />
                    </div>
                </section>

                <div className="landing-marquee" aria-hidden="true">
                    <div className="landing-marquee__track">
                        {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, index) => (
                            <span className="landing-marquee__item" key={`${item}-${index}`}>
                                <span className="landing-marquee__dot" />
                                {item}
                            </span>
                        ))}
                    </div>
                </div>

                <section
                    id="servicios"
                    className="landing-section landing-section--muted"
                    aria-labelledby="servicios-title"
                >
                    <div className="landing__container">
                        <header className="landing-section__head landing-reveal">
                            <span className="landing-eyebrow">Servicios</span>
                            <h2 id="servicios-title">
                                Todo lo que la clínica necesita, en una sola app
                            </h2>
                            <p className="landing-section__lead">
                                Desde el primer turno hasta el último pago: cada área de la
                                clínica tiene su espacio.
                            </p>
                        </header>

                        <ul className="landing-services landing-reveal">
                            {SERVICES.map((service) => (
                                <li key={service.title} className="landing-service">
                                    <span className="landing-service__icon">
                                        <Icon name={service.icon} />
                                    </span>
                                    <h3>{service.title}</h3>
                                    <p>{service.text}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                <section
                    id="como-funciona"
                    className="landing-section"
                    aria-labelledby="pasos-title"
                >
                    <div className="landing__container">
                        <header className="landing-section__head landing-reveal">
                            <span className="landing-eyebrow">Cómo funciona</span>
                            <h2 id="pasos-title">Tres pasos y listo</h2>
                            <p className="landing-section__lead">
                                Sin planillas sueltas ni llamados: todo queda registrado en la
                                app.
                            </p>
                        </header>

                        <ol className="landing-steps landing-reveal">
                            {STEPS.map((step, index) => (
                                <li key={step.title} className="landing-step">
                                    <span className="landing-step__ghost" aria-hidden="true">
                                        0{index + 1}
                                    </span>
                                    <span className="landing-step__number" aria-hidden="true">
                                        {index + 1}
                                    </span>
                                    <h3>{step.title}</h3>
                                    <p>{step.text}</p>
                                </li>
                            ))}
                        </ol>
                    </div>
                </section>

                <section
                    id="roles"
                    className="landing-section landing-section--muted"
                    aria-labelledby="roles-title"
                >
                    <div className="landing__container">
                        <header className="landing-section__head landing-reveal">
                            <span className="landing-eyebrow">Un panel por rol</span>
                            <h2 id="roles-title">Cada persona ve lo que necesita</h2>
                            <p className="landing-section__lead">
                                Cliente, veterinario, recepción y administración: vistas y
                                permisos diferenciados.
                            </p>
                        </header>

                        <ul className="landing-roles landing-reveal">
                            {ROLES.map((role) => (
                                <li
                                    key={role.key}
                                    className={`landing-role landing-role--${role.key}`}
                                >
                                    <span className="landing-role__tag">{role.name}</span>
                                    <p>{role.text}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                <section className="landing-cta" aria-labelledby="cta-title">
                    <div className="landing__container">
                        <div className="landing-cta__box landing-reveal">
                            <h2 id="cta-title">¿Listo para cuidar mejor a tu mascota?</h2>
                            <p>Creá tu cuenta en un minuto y empezá a usar PataSana.</p>

                            <div className="landing-cta__actions">
                                {user ? (
                                    <Button size="lg" onClick={() => navigate(panelPath)}>
                                        Ir al panel
                                    </Button>
                                ) : (
                                    <>
                                        <Button size="lg" onClick={() => navigate('/register')}>
                                            Crear mi cuenta
                                        </Button>
                                        <Button
                                            size="lg"
                                            variant="ghost"
                                            onClick={() => navigate('/login')}
                                        >
                                            Ya tengo cuenta
                                        </Button>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="landing-footer">
                <div className="landing__container">
                    <div className="landing-footer__inner">
                        <div className="landing-footer__brand">
                            <BrandMark />
                            <p>
                                Sistema de gestión para clínicas veterinarias: turnos,
                                historial, tratamientos y pagos.
                            </p>
                        </div>

                        <nav className="landing-footer__links" aria-label="Enlaces del pie">
                            <a href="#servicios">Servicios</a>
                            <a href="#como-funciona">Cómo funciona</a>
                            <Link to="/login">Iniciar sesión</Link>
                            {!user && <Link to="/register">Crear cuenta</Link>}
                        </nav>
                    </div>

                    <p className="landing-footer__bottom">
                        Trabajo Integrador · Di Filippo · Piñerua · Vilca — Instituto Da Vinci
                    </p>
                </div>
            </footer>
        </div>
    );
}

export default LandingPage;