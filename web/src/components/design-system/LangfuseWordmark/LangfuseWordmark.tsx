import { clsx } from "clsx";
import { cva, type VariantProps } from "class-variance-authority";
import { env } from "@/src/env.mjs";

const wordmarkVariants = cva("w-auto max-w-none", {
  variants: {
    size: {
      sm: "h-6",
      md: "h-7",
      lg: "h-10",
    },
  },
  defaultVariants: {
    size: "lg",
  },
});

/** Full Melwatch wordmark that follows the light/dark theme. */
export const LangfuseWordmark = ({
  size,
}: VariantProps<typeof wordmarkVariants>) => {
  const basePath = env.NEXT_PUBLIC_BASE_PATH ?? "";
  return (
    <>
      <img
        src={`${basePath}/melwatch-wordmark.svg`}
        alt="Melwatch"
        className={clsx(wordmarkVariants({ size }), "block dark:hidden")}
      />
      <img
        src={`${basePath}/melwatch-wordmark-white.svg`}
        alt="Melwatch"
        className={clsx(wordmarkVariants({ size }), "hidden dark:block")}
      />
    </>
  );
};
