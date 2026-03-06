import type * as React from "react";

interface NvidiaLogoProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
  className?: string;
}

const IconNvidia = ({
  size = 24,
  className = "",
  ...props
}: NvidiaLogoProps) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="NVIDIA Logo"
      {...props}
    >
      <title>NVIDIA</title>
      <path
        fill="currentColor"
        d="M12 7.6c-2.4 0-4.2.9-5.6 2.3l1.2 1.2c1.1-1.1 2.6-1.7 4.4-1.7 1.8 0 3.3.6 4.4 1.7l1.2-1.2C16.2 8.5 14.4 7.6 12 7.6zm0 3.2c-1.4 0-2.5.5-3.3 1.3l1.2 1.2c.5-.5 1.2-.8 2.1-.8s1.6.3 2.1.8l1.2-1.2c-.8-.8-1.9-1.3-3.3-1.3zm0 3.2c-.6 0-1.1.2-1.5.6L12 16l1.5-1.4c-.4-.4-.9-.6-1.5-.6zM5.5 8.8L4 7.3C6.1 5.2 8.8 4 12 4s5.9 1.2 8 3.3l-1.5 1.5C16.7 7 14.5 6 12 6S7.3 7 5.5 8.8zM3 5.3L1.5 3.8C4.3 1.1 7.9-.3 12-.3s7.7 1.4 10.5 4.1L21 5.3C18.6 2.9 15.5 1.7 12 1.7S5.4 2.9 3 5.3zM9 19v-5h1.5v3.5H13V19H9zm5-5h1.5v5H14v-5zm-7 0h1.5v5H7v-5z"
      />
    </svg>
  );
};

export default IconNvidia;
