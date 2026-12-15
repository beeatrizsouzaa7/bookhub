export default function FoxIcon({ size = 22 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Orelhas pontudas e cabeça estilizada de raposa */}
      <path
        d="M4.2 3.8L9.1 7.6C10.05 7.35 11.01 7.22 12 7.22C12.99 7.22 13.95 7.35 14.9 7.6L19.8 3.8L20.5 11.1C20.62 12.35 20.05 13.55 19.05 14.3L12 20.4L4.95 14.3C3.95 13.55 3.38 12.35 3.5 11.1L4.2 3.8Z"
        stroke="white"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      {/* Marcas faciais características da raposa (bochechas até o focinho) */}
      <path
        d="M3.7 12.1L9.2 14.2L12 20.2M20.3 12.1L14.8 14.2L12 20.2"
        stroke="white"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Detalhe interno das orelhas */}
      <path
        d="M5.6 6.4L7.9 8.2L5.5 9.8L5.6 6.4ZM18.4 6.4L16.1 8.2L18.5 9.8L18.4 6.4Z"
        fill="white"
        fillOpacity="0.45"
      />
      {/* Olhos */}
      <circle cx="9.1" cy="11.5" r="0.95" fill="white" />
      <circle cx="14.9" cy="11.5" r="0.95" fill="white" />
      {/* Focinho */}
      <path d="M10.9 16.2H13.1L12 17.7L10.9 16.2Z" fill="white" />
    </svg>
  )
}

