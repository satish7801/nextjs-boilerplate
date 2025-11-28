
"use client"

export function AnimatedMailIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="64"
            height="64"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <style>
                {`
                    .mail-path {
                        stroke-dasharray: 120;
                        stroke-dashoffset: 120;
                        animation: draw 2s ease-in-out forwards infinite;
                    }
                    @keyframes draw {
                        to {
                            stroke-dashoffset: 0;
                        }
                    }
                `}
            </style>
            <rect className="mail-path" width="20" height="16" x="2" y="4" rx="2" />
            <path className="mail-path" style={{animationDelay: '0.5s'}} d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
    );
}

export function LoadingSpinner({ message = "Loading..." }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-4">
        <AnimatedMailIcon className="h-16 w-16 text-primary" />
        <p className="text-muted-foreground">{message}</p>
    </div>
  )
}
