import type { PersonalInfo } from "@/types/interface";
import { FloatField, FloatTextarea } from "./components";
import { G2, Span2 } from "./components";

export function PersonalStep({ data, onChange }: { data: PersonalInfo; onChange: (d: PersonalInfo) => void }) {
  const s = (k: keyof PersonalInfo) => (v: string) => onChange({ ...data, [k]: v });
  return (
    <G2>
      <FloatField id="fullName"  label="Full Name"           value={data.fullName}  onChange={s("fullName")} />
      <FloatField id="email"     label="Email Address"       value={data.email}     onChange={s("email")} type="email" />
      <FloatField id="phone"     label="Phone Number"        value={data.phone}     onChange={s("phone")} />
      <FloatField id="address"   label="City / Location"     value={data.address}   onChange={s("address")} />
      <FloatField id="linkedin"  label="LinkedIn URL"        value={data.linkedin}  onChange={s("linkedin")} />
      <FloatField id="website"   label="Portfolio / Website" value={data.website}   onChange={s("website")} />
      <Span2>
        <FloatTextarea id="summary" label="Professional Summary" value={data.summary} onChange={s("summary")} rows={4} />
      </Span2>
    </G2>
  );
}
