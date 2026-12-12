export function BrandMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <rect width="32" height="32" rx="7" className="fill-indigo-600 dark:fill-indigo-500" />
      <path
        d="M10 9.5C10 8.67157 10.6716 8 11.5 8H18.2929C18.6907 8 19.0722 8.15804 19.3536 8.43934L22.5607 11.6464C22.842 11.9278 23 12.3093 23 12.7071V21.5C23 22.3284 22.3284 23 21.5 23H11.5C10.6716 23 10 22.3284 10 21.5V9.5Z"
        className="fill-white"
      />
      <path
        d="M18.5 8.2V12C18.5 12.5523 18.9477 13 19.5 13H22.8"
        className="stroke-indigo-600 dark:stroke-indigo-500"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13 15.5H20M13 18.5H17.5"
        className="stroke-indigo-600 dark:stroke-indigo-500"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M8.5 12V22.5C8.5 23.6046 9.39543 24.5 10.5 24.5H19.5"
        className="stroke-indigo-200 dark:stroke-indigo-200"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
