import * as React from "react";
import { Img, Section, Text } from "@react-email/components";

/** Header logo for transactional emails; falls back to the wordmark when no absolute URL is available. */
export const EmailLogo = ({ logoUrl }: { logoUrl?: string }) => (
  <Section className="mt-8">
    {logoUrl ? (
      <Img
        src={logoUrl}
        width="40"
        height="40"
        alt="Melwatch"
        className="mx-auto my-0 h-[40px] w-[40px]"
      />
    ) : (
      <Text className="my-0 text-center text-lg font-bold text-black">
        Melwatch
      </Text>
    )}
  </Section>
);
