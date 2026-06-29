import type { PersonalInfo, validatonState } from "@/types/interface";
import { FloatField, FloatTextarea } from "./components";
import { G2, Span2 } from "./components";

export function PersonalStep({
  data,
  onChange,
  errors,
}: {
  data: PersonalInfo;
  onChange: (d: PersonalInfo) => void;
  errors: validatonState | undefined;
}) {
  const s = (k: keyof PersonalInfo) => (v: string) =>
    onChange({ ...data, [k]: v });
  return (
    <G2>
      <div className="space-y-1">
        <FloatField
          id="fullName"
          label="Full Name"
          value={data.fullName}
          onChange={s("fullName")}
        />
        <p className="text-red-400 text-xs px-3">
          {errors?.fullName && errors.fullName}
        </p>
      </div>
      <div className="space-y-1">
        <FloatField
          id="email"
          label="Email Address"
          value={data.email}
          onChange={s("email")}
          type="email"
        />

        <p className="text-red-400 text-xs px-3">
          {errors?.email && errors.email}
        </p>
      </div>

      <div className="space-y-1">
        <FloatField
          id="phone"
          label="Phone Number"
          value={data.phone}
          onChange={s("phone")}
        />

        <p className="text-red-400 text-xs px-3">
          {errors?.phone && errors.phone}
        </p>
      </div>
      <div className="space-y-1">
        <FloatField
          id="address"
          label="City / Location"
          value={data.address}
          onChange={s("address")}
        />

        <p className="text-red-400 text-xs px-3">
          {errors?.address && errors.address}
        </p>
      </div>

      <div className="space-y-1">
        <FloatField
          id="linkedin"
          label="LinkedIn URL"
          value={data.linkedin}
          onChange={s("linkedin")}
        />

        <p className="text-red-400 text-xs px-3">
          {errors?.linkedin && errors.linkedin}
        </p>
      </div>

      <div className="space-y-1">
        <FloatField
          id="website"
          label="Portfolio / Website"
          value={data.website}
          onChange={s("website")}
        />

        <p className="text-red-400 text-xs px-3">
          {errors?.website && errors.website}
        </p>
      </div>

      <Span2>
        <div className="space-y-1 w-full">
          <FloatTextarea
            id="summary"
            label="Professional Summary"
            value={data.summary}
            onChange={s("summary")}
            rows={4}
          />
          <p className="text-red-400 text-xs px-3">
            {errors?.summary && errors.summary}
          </p>
        </div>
      </Span2>
    </G2>
  );
}
