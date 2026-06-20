import ReactCountryFlag from "react-country-flag";

interface FlagProps {
  code: string;
  className?: string;
  title?: string;
}

export function Flag({ code, className, title }: FlagProps) {
  return (
    <ReactCountryFlag
      countryCode={code}
      svg
      title={title || code}
      className={className}
      style={{ width: "1.75em", height: "1.3em", borderRadius: 2 }}
    />
  );
}
