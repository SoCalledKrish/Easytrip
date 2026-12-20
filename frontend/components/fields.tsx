export function SelectField({
  label,
  name,
  value,
  options,
  empty,
}: {
  label: string;
  name: string;
  value: string;
  options: { name: string; slug: string }[];
  /** Label for the blank choice. Leave out when a choice is required. */
  empty?: string;
}) {
  return (
    <label className="field">
      {label}
      <select name={name} defaultValue={value}>
        {empty && <option value="">{empty}</option>}
        {options.map((option) => (
          <option key={option.slug} value={option.slug}>
            {option.name}
          </option>
        ))}
      </select>
    </label>
  );
}
