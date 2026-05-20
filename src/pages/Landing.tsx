import { Link } from 'react-router-dom';
import { FaQrcode, FaUserCheck, FaLayerGroup, FaUsers } from 'react-icons/fa';

const features = [
  {
    title: 'Código QR por ayudantía',
    description:
      'Cada estudiante muestra un QR único para que el ayudante registre la asistencia en segundos.',
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 7h4v4H3V7zm14 0h4v4h-4V7zM3 17h4v4H3v-4zm10-10h4v4h-4V7zm0 10h4v4h-4v-4zM7 11h4v4H7v-4z"
        />
      </svg>
    ),
  },
  {
    title: 'Panel para ayudantes',
    description:
      'Gestiona secciones, grupos, estudiantes y revisa el historial de asistencia desde un solo lugar.',
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
        />
      </svg>
    ),
  },
  {
    title: 'Seguimiento en tiempo real',
    description:
      'Consulta quién asistió a cada sesión y mantén un registro claro para tutorías y ayudantías.',
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  },
];

const stats = [
  { value: 'QR', label: 'Registro rápido' },
  { value: '24/7', label: 'Acceso en línea' },
  { value: '100%', label: 'Trazabilidad' },
];

function HeroCollage() {
  return (
    <div className="relative hidden h-105 lg:block">
      <div className="absolute right-0 top-0 h-52 w-44 overflow-hidden rounded-3xl bg-linear-to-br from-orange-400 to-orange-600 shadow-lg">
        <div className="flex flex-col h-full items-center justify-center gap-4 p-4 text-white">
          <FaQrcode className='w-32 h-32'></FaQrcode>
          <span className="text-sm font-semibold w-full text-center">Escanear QR</span>
        </div>
      </div>
      <div className="absolute left-4 top-16 h-40 w-36 overflow-hidden rounded-3xl bg-linear-to-br from-slate-200 to-slate-300 shadow-md">
        <div className="flex flex-col h-full items-center justify-center gap-4 p-3 text-slate-700">
          <FaUserCheck className='w-28 h-28'></FaUserCheck>
          <span className="text-xs font-semibold">Mis asistencias</span>
        </div>
      </div>
      <div className="absolute bottom-8 right-20 h-48 w-52 overflow-hidden rounded-3xl bg-linear-to-br from-orange-100 to-orange-200 shadow-md">
        <div className="flex flex-col h-full items-center justify-center gap-4 p-4 text-orange-800">
          <FaLayerGroup className='w-32 h-32'/>
          <span className="text-sm font-semibold">Secciones y grupos</span>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 h-36 w-40 overflow-hidden rounded-3xl bg-linear-to-br from-slate-800 to-slate-900 shadow-lg">
        <div className="flex flex-col h-full items-center justify-center gap-4 p-3 text-white">
          <FaUsers className='w-28 h-28'/>
          <span className="text-xs font-semibold">Panel ayudante</span>
        </div>
      </div>
    </div>
  );
}

export function Landing() {
  return (
    <div className="-mx-4 sm:-mx-6 lg:-mx-8">
      <section className="px-4 pb-16 pt-4 sm:px-6 lg:px-8 lg:pb-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="section-label mb-3">Sistema de asistencia —</p>
            <h1 className="text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl">
              Registra la asistencia a{' '}
              <span className="text-orange-500">ayudantías</span> de forma simple
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-500">
              Aplicación para que ayudantes registren asistencia de forma más eficiente y los
              estudiantes muestren un código QR por cada sesión de ayudantía.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link className="btn" to="/login">
                Iniciar sesión
              </Link>
              <Link className="btn secondary" to="/register">
                Crear cuenta
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-8">
              {stats.map((s) => (
                <div key={s.label}>
                  <div className="text-2xl font-bold text-slate-900">{s.value}</div>
                  <div className="muted">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
          <HeroCollage />
        </div>
      </section>

      <section className="bg-orange-50 px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <p className="section-label mb-2 text-center">Funcionalidades —</p>
          <h2 className="page-title text-center">Lo mejor para tu curso</h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-slate-500">
            Herramientas pensadas para estudiantes, ayudantes y administradores del taller.
          </p>
          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="card text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500 text-white">
                  {f.icon}
                </div>
                <h3 className="text-lg font-bold text-slate-900">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-500">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl rounded-3xl bg-orange-50 px-8 py-12 text-center">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Empieza a registrar asistencia hoy
          </h2>
          <p className="mt-3 text-slate-500">
            Crea tu cuenta como estudiante o ayudante y únete a tu sección en minutos.
          </p>
          <Link className="btn mt-6" to="/register">
            Crear cuenta gratis
          </Link>
        </div>
      </section>
    </div>
  );
}
