import type { PersonalInfo } from "@/types/interface";
import { FloatField, FloatTextarea } from "./components";
import { G2, Span2 } from "./components";
import { z } from "zod";
import CustomErrorMessage from "./CustomErrorMessage";

export const personalInfoSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required"),

  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Invalid email address"),

  phone: z.string().trim().min(1, "Phone number is required"),

  address: z.string().trim(),

  linkedin: z.string().trim(),

  website: z.string().trim(),

  summary: z.string().trim().min(12, "Summary is Required of 120 Character"),
});

export function PersonalStep({
  data,
  onChange,
  errors,
}: {
  data: PersonalInfo;
  onChange: (d: PersonalInfo) => void;
  errors: Record<string, string> | undefined;
}) {
  const s = (k: keyof PersonalInfo) => (v: string) =>
    onChange({ ...data, [k]: v });
  return (
    <G2>
      <div className="space-y-1">
        <FloatField
          id="fullName"
          name="fullName"
          label="Full Name"
          value={data.fullName}
          onChange={s("fullName")}
        />

        {errors && errors.fullName && (
          <CustomErrorMessage message={errors.fullName} />
        )}
      </div>
      <div className="space-y-1">
        <FloatField
          id="email"
          name="email"
          label="Email Address"
          value={data.email}
          onChange={s("email")}
          // type="email"
        />
        {errors && errors.email && (
          <CustomErrorMessage message={errors.email} />
        )}
      </div>

      <div className="space-y-1">
        <FloatField
          name="phone"
          id="phone"
          label="Phone Number"
          value={data.phone}
          onChange={s("phone")}
        />
        {errors && errors.phone && (
          <CustomErrorMessage message={errors.phone} />
        )}
      </div>
      <div className="space-y-1">
        <FloatField
          name="address"
          id="address"
          label="City / Location"
          value={data.address}
          onChange={s("address")}
        />

        {errors && errors.address && (
          <CustomErrorMessage message={errors.address} />
        )}
      </div>

      <div className="space-y-1">
        <FloatField
          name="linkedin"
          id="linkedin"
          label="LinkedIn URL"
          value={data.linkedin}
          onChange={s("linkedin")}
        />
        {errors && errors.linkedin && (
          <CustomErrorMessage message={errors.linkedin} />
        )}
      </div>

      <div className="space-y-1">
        <FloatField
          name="website"
          id="website"
          label="Portfolio / Website"
          value={data.website}
          onChange={s("website")}
        />

        {errors && errors.website && (
          <CustomErrorMessage message={errors.website} />
        )}
      </div>

      <Span2>
        <div className="space-y-1 w-full">
          <FloatTextarea
            id="summary"
            name="summary"
            label="Professional Summary"
            value={data.summary}
            onChange={s("summary")}
            rows={4}
          />
          {errors && errors.summary && (
            <CustomErrorMessage message={errors.summary} />
          )}
        </div>
      </Span2>
    </G2>
  );
}
