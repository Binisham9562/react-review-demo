import { useField } from "formik";

export function TextField({ label, name }) {
  const [field, meta] = useField(name);
  return (
    <p>
      <label htmlFor={name}>{label}</label>
      <input id={name} {...field} />
      {meta.touched && meta.error ? <span role="alert">{meta.error}</span> : null}
    </p>
  );
}