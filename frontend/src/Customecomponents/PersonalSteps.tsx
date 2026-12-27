import type { PersonalInfo } from "@/types/interface";
import { FloatField, FloatTextarea } from "./components";
import { G2, Span2 } from "./components";
import CustomErrorMessage from "./CustomErrorMessage";

export { personalInfoSchema } from "@/lib/resumeValidation";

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
  const err = (k: keyof PersonalInfo) => errors?.[k];
  return (
    <G2>
      <div className="space-y-1">
        <FloatField
          id="fullName"
          name="fullName"
          label="Full Name"
          value={data.fullName}
          onChange={s("fullName")}
          error={Boolean(err("fullName"))}
          maxLength={120}
        />

        {err("fullName") && <CustomErrorMessage message={err("fullName")!} />}
      </div>
      <div className="space-y-1">
        <FloatField
          id="email"
          name="email"
          label="Email Address"
          value={data.email}
          onChange={s("email")}
          error={Boolean(err("email"))}
          maxLength={254}
        />
        {err("email") && <CustomErrorMessage message={err("email")!} />}
      </div>

      <div className="space-y-1">
        <FloatField
          name="phone"
          id="phone"
          label="Phone Number"
          value={data.phone}
          onChange={s("phone")}
          error={Boolean(err("phone"))}
          maxLength={30}
        />
        {err("phone") && <CustomErrorMessage message={err("phone")!} />}
      </div>
      <div className="space-y-1">
        <FloatField
          name="address"
          id="address"
          label="City / Location (optional)"
          value={data.address}
          onChange={s("address")}
          error={Boolean(err("address"))}
          maxLength={200}
        />

        {err("address") && <CustomErrorMessage message={err("address")!} />}
      </div>

      <div className="space-y-1">
        <FloatField
          name="linkedin"
          id="linkedin"
          label="LinkedIn URL (optional)"
          value={data.linkedin}
          onChange={s("linkedin")}
          error={Boolean(err("linkedin"))}
          maxLength={200}
        />
        {err("linkedin") && <CustomErrorMessage message={err("linkedin")!} />}
      </div>

      <div className="space-y-1">
        <FloatField
          name="website"
          id="website"
          label="Portfolio / Website (optional)"
          value={data.website}
          onChange={s("website")}
          error={Boolean(err("website"))}
          maxLength={200}
        />

        {err("website") && <CustomErrorMessage message={err("website")!} />}
      </div>

      <Span2>
        <div className="w-full space-y-1">
          <FloatTextarea
            id="summary"
            name="summary"
            label="Professional Summary"
            value={data.summary}
            onChange={s("summary")}
            rows={4}
            error={Boolean(err("summary"))}
            maxLength={3000}
          />
          {err("summary") ? (
            <CustomErrorMessage message={err("summary")!} />
          ) : (
            <p className="pt-0.5 text-[10.5px] text-faint">
              {data.summary.trim().length}/40 characters minimum
            </p>
          )}
        </div>
      </Span2>
    </G2>
  );
}
