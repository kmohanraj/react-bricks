import "./phone-link.scss";

const formatPhone = (value?: string) => {
  const phone = value?.trim();
  if (!phone) return "—";

  const compact = phone.replace(/[\s().-]/g, "");
  const parts = /^(\+?91|0)?(\d{5})(\d{5})$/.exec(compact);
  if (!parts) return phone;

  const [, prefix, first, second] = parts;
  return [prefix === "91" ? "+91" : prefix, first, second].filter(Boolean).join(" ");
};

export const PhoneLink = ({ value }: { value?: string }) => {
  const display = formatPhone(value);
  const dialNumber = value?.trim().replace(/[\s().-]/g, "") ?? "";
  if (!/^\+?\d{7,15}$/.test(dialNumber)) return display;

  const phone = /^91\d{10}$/.test(dialNumber) ? `+${dialNumber}` : dialNumber;
  return <a className="phone-link" href={`tel:${phone}`}>{display}</a>;
};

