import { noUrlCheck, StringNoHTMLNonEmpty } from "@langfuse/shared";
import type { TFunction } from "i18next";
import * as z from "zod";

/**
 * English-default password schema for server-side use (credentials router);
 * client forms use {@link getPasswordSchema} to render localized messages.
 */
export const passwordSchema = z
  .string()
  .min(8, { message: "Password must be at least 8 characters long" })
  .regex(/[A-Za-z]/, {
    message:
      "Please choose a secure password by combining letters, numbers, and special characters.",
  })
  .regex(/[0-9]/, {
    message:
      "Please choose a secure password by combining letters, numbers, and special characters.",
  })
  .regex(/[^A-Za-z0-9]/, {
    message:
      "Please choose a secure password by combining letters, numbers, and special characters.",
  });

export const getPasswordSchema = (t: TFunction<"auth">) =>
  z
    .string()
    .min(8, {
      message: t("passwordMinLength", {
        defaultValue: "Password must be at least 8 characters long",
      }),
    })
    .regex(/[A-Za-z]/, {
      message: t("passwordSecureHint", {
        defaultValue:
          "Please choose a secure password by combining letters, numbers, and special characters.",
      }),
    })
    .regex(/[0-9]/, {
      message: t("passwordSecureHint", {
        defaultValue:
          "Please choose a secure password by combining letters, numbers, and special characters.",
      }),
    })
    .regex(/[^A-Za-z0-9]/, {
      message: t("passwordSecureHint", {
        defaultValue:
          "Please choose a secure password by combining letters, numbers, and special characters.",
      }),
    });

const getNameSchema = (t: TFunction<"auth">) =>
  StringNoHTMLNonEmpty.max(
    100,
    t("nameMaxLength", { defaultValue: "Name must be at most 100 characters" }),
  )
    .transform((value) => value.normalize("NFC").replace(/[‘’]/g, "'"))
    .refine((value) => noUrlCheck(value), {
      message: t("noUrlInName", {
        defaultValue: "Input should not contain a URL",
      }),
    })
    .refine((value) => /^\p{L}[\p{L}\p{M}\p{N}\s.'\-]*$/u.test(value), {
      message: t("nameStartsWithLetter", {
        defaultValue:
          "Name must start with a letter and can only contain letters, numbers, spaces, hyphens, apostrophes, and periods",
      }),
    });

export const getSignupSchema = (t: TFunction<"auth">) =>
  z.object({
    name: getNameSchema(t),
    email: z.email(),
    password: getPasswordSchema(t),
    referralSource: z.string().optional(),
  });

/**
 * English-default signup schema for server-side use (signup API handler and
 * server tests); client forms use {@link getSignupSchema} for localized
 * messages.
 */
export const signupSchema = z.object({
  name: StringNoHTMLNonEmpty.max(100, "Name must be at most 100 characters")
    .transform((value) => value.normalize("NFC").replace(/[‘’]/g, "'"))
    .refine((value) => noUrlCheck(value), {
      message: "Input should not contain a URL",
    })
    .refine((value) => /^\p{L}[\p{L}\p{M}\p{N}\s.'\-]*$/u.test(value), {
      message:
        "Name must start with a letter and can only contain letters, numbers, spaces, hyphens, apostrophes, and periods",
    }),
  email: z.email(),
  password: passwordSchema,
  referralSource: z.string().optional(),
});
