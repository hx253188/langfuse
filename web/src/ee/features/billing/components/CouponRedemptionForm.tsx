import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import * as z from "zod";

import { Banner } from "@/src/components/design-system/Banner/Banner";
import { Form } from "@/src/components/design-system/Form/Form";

import { CouponCodeSchema } from "../utils/coupons";
import { useCouponRedemption } from "./useCouponRedemption";

const makeCouponFormSchema = (t: TFunction<"settings">) =>
  z.object({
    couponCode: CouponCodeSchema,
    firstName: z
      .string()
      .trim()
      .min(
        1,
        t("couponFirstNameRequired", { defaultValue: "Enter your first name" }),
      )
      .max(100),
    lastName: z
      .string()
      .trim()
      .min(
        1,
        t("couponLastNameRequired", { defaultValue: "Enter your last name" }),
      )
      .max(100),
  });

export type CouponRedemptionFormProps = {
  orgId: string;
  orgName: string;
  /** The organization the credit-request form receives. */
  clickhouseOrganizationId: string;
  submitterEmail: string;
  /** Prefilled from the account name. */
  initialName: { firstName: string; lastName: string };
};

export function CouponRedemptionForm({
  orgId,
  orgName,
  clickhouseOrganizationId,
  submitterEmail,
  initialName,
}: CouponRedemptionFormProps) {
  const { t } = useTranslation("settings");
  const couponFormSchema = makeCouponFormSchema(t);
  type CouponFormInput = z.input<typeof couponFormSchema>;
  type CouponFormOutput = z.output<typeof couponFormSchema>;
  const form = useForm<CouponFormInput, undefined, CouponFormOutput>({
    resolver: zodResolver(couponFormSchema),
    defaultValues: { couponCode: "", ...initialName },
  });
  const redemption = useCouponRedemption({
    orgId,
    onInvalidCode: () =>
      form.setError(
        "couponCode",
        {
          message: t("couponInvalid", {
            defaultValue: "This coupon code is not valid.",
          }),
        },
        { shouldFocus: true },
      ),
  });

  if (redemption.isSubmitted) {
    return (
      <Banner
        variant="info"
        title={t("couponSubmittedTitle", { defaultValue: "Coupon submitted" })}
      >
        <span className="ph-no-capture">
          {t("couponSubmittedDescription", {
            defaultValue:
              "We received your coupon for {{org}}. We'll email you at {{email}} once it has been reviewed.",
            org: orgName,
            email: submitterEmail,
          })}
        </span>
      </Banner>
    );
  }

  return (
    <div className="flex max-w-xl flex-col gap-6">
      {/* The org name and email are customer data, kept out of session replay. */}
      <div className="ph-no-capture flex flex-col gap-3 text-sm">
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
          <dt className="text-muted-foreground">
            {t("couponOrganizationLabel", { defaultValue: "Organization" })}
          </dt>
          <dd className="font-bold">{orgName}</dd>
          <dt className="text-muted-foreground">
            {t("couponLangfuseOrgIdLabel", {
              defaultValue: "Langfuse organization ID",
            })}
          </dt>
          <dd>{orgId}</dd>
          <dt className="text-muted-foreground">
            {t("couponClickhouseOrgIdLabel", {
              defaultValue: "ClickHouse organization ID",
            })}
          </dt>
          <dd>{clickhouseOrganizationId}</dd>
        </dl>
        <p className="text-muted-foreground">
          {t("couponCreditsNote", {
            defaultValue:
              "Credits are applied to this organization. To redeem the coupon for a different one, switch organizations in the top left corner. We'll email you at {{email}} once your coupon has been reviewed.",
            email: submitterEmail,
          })}
        </p>
      </div>
      <Form
        onSubmit={form.handleSubmit(redemption.redeem)}
        actions={[
          {
            id: "redeem",
            type: "submit",
            text: t("couponRedeem", { defaultValue: "Redeem coupon" }),
            loading: redemption.isPending,
          },
        ]}
      >
        <Form.InputField
          control={form.control}
          name="couponCode"
          label={t("couponCodeLabel", { defaultValue: "Coupon code" })}
          required
          maxLength={100}
          autoComplete="off"
        />
        <Form.InputField
          control={form.control}
          name="firstName"
          label={t("couponFirstNameLabel", { defaultValue: "First name" })}
          required
          maxLength={100}
          autoComplete="given-name"
        />
        <Form.InputField
          control={form.control}
          name="lastName"
          label={t("couponLastNameLabel", { defaultValue: "Last name" })}
          required
          maxLength={100}
          autoComplete="family-name"
        />
      </Form>
    </div>
  );
}
